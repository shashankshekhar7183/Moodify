const PlayHistory = require("../models/PlayHistory");
const Music = require("../models/Music");
const SpotifyWebApi = require('spotify-web-api-node');
require('dotenv').config();

const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
});

// Get Spotify access token
async function getSpotifyAccessToken() {
  if (!spotifyApi.getAccessToken()) {
    const data = await spotifyApi.clientCredentialsGrant();
    spotifyApi.setAccessToken(data.body['access_token']);
  }
}

// Add play history
exports.addHistory = async (req, res) => {
  try {
    const userId = req.user.id; // Get from authenticated user
    const { songId, songName, artist, emotion, genre } = req.body;

    console.log('Received history request:', { userId, songId, songName, artist, emotion, genre });

    // Validate required fields
    if (!songId || !songName || !artist) {
      console.log('Validation failed - missing required fields');
      return res.status(400).json({
        success: false,
        message: "songId, songName, and artist are required",
      });
    }

    // Create play history record
    const playHistory = await PlayHistory.create({
      userId,
      songId,
      songName,
      artist,
      emotion: emotion || "neutral",
      genre: genre || "",
      playedAt: new Date(),
    });

    console.log('Play history created successfully:', playHistory._id);

    return res.status(201).json({
      success: true,
      message: "Play history added successfully",
      data: playHistory,
    });
  } catch (error) {
    console.error("Add History Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Get user listening history
exports.getHistory = async (req, res) => {
  try {
    const userId = req.user.id; // Get from authenticated user
    const { range } = req.query;

    // Calculate date range
    let startDate = null;
    const now = new Date();

    if (range === "week") {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (range === "month") {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    } else if (range === "today") {
      startDate = new Date(now.setHours(0, 0, 0, 0));
    }
    // If range is "all" or not specified, startDate remains null (no filter)

    // Build query
    const query = { userId };
    if (startDate) {
      query.playedAt = { $gte: startDate };
    }

    // Fetch history sorted by date DESC
    const history = await PlayHistory.find(query)
      .sort({ playedAt: -1 })
      .select("-__v");

    return res.status(200).json({
      success: true,
      message: "History retrieved successfully",
      data: history,
      count: history.length,
    });
  } catch (error) {
    console.error("Get History Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

// Emotion to genre mapping
const emotionToGenreMap = {
  happy: { genre: "Pop", query: "happy pop hits", emoji: "😊" },
  sad: { genre: "Ballad", query: "sad songs", emoji: "😢" },
  energetic: { genre: "Rock", query: "energetic rock", emoji: "⚡" },
  calm: { genre: "Ambient", query: "calm ambient", emoji: "🧘" },
  angry: { genre: "Rock", query: "energetic rock", emoji: "😠" },
  surprised: { genre: "Party", query: "party hits", emoji: "😲" },
  fearful: { genre: "Calm", query: "calming music", emoji: "😨" },
  disgusted: { genre: "Alternative", query: "indie alternative", emoji: "🤢" },
  neutral: { genre: "Chill", query: "chill music", emoji: "😐" },
};

// Get recommendations for a specific emotion/genre
async function getRecommendationsForEmotion(emotion, limit = 10) {
  let recommendations = [];
  const genreInfo = emotionToGenreMap[emotion.toLowerCase()] || emotionToGenreMap.neutral;
  const searchQuery = genreInfo.query;

  try {
    await getSpotifyAccessToken();
    const spotifyData = await spotifyApi.searchTracks(searchQuery, { limit });
    if (spotifyData.body.tracks && spotifyData.body.tracks.items) {
      recommendations = spotifyData.body.tracks.items.map(track => ({
        id: track.id,
        name: track.name,
        title: track.name,
        artist: track.artists?.[0]?.name || 'Unknown Artist',
        genre: genreInfo.genre,
        preview_url: track.preview_url,
        external_urls: track.external_urls,
        album: track.album,
      }));
    }
  } catch (spotifyError) {
    console.error('Spotify search error:', spotifyError);
    // Fallback to Music collection if Spotify fails
    const query = { genre: genreInfo.genre };
    recommendations = await Music.find(query).limit(limit);
  }

  return recommendations;
}

// Get suggestions based on listening history
exports.getSuggestions = async (req, res) => {
  try {
    const userId = req.user.id; // Get from authenticated user
    const { emotion } = req.query; // Optional: get recommendations for specific emotion

    // If specific emotion requested, return recommendations for that emotion
    if (emotion) {
      const recommendations = await getRecommendationsForEmotion(emotion);
      const genreInfo = emotionToGenreMap[emotion.toLowerCase()] || emotionToGenreMap.neutral;
      
      return res.status(200).json({
        success: true,
        message: "Suggestions retrieved successfully",
        emotion: emotion.charAt(0).toUpperCase() + emotion.slice(1),
        genre: genreInfo.genre,
        recommendations: recommendations,
      });
    }

    // Get last 30 days of history
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentHistory = await PlayHistory.find({
      userId,
      playedAt: { $gte: thirtyDaysAgo },
    });

    if (recentHistory.length === 0) {
      // No history, return empty suggestions
      return res.status(200).json({
        success: true,
        message: "No listening history found",
        topEmotions: [],
        recommendations: [],
      });
    }

    // Count frequency of emotions
    const emotionCount = {};

    recentHistory.forEach((entry) => {
      // Count emotions
      if (entry.emotion) {
        emotionCount[entry.emotion] = (emotionCount[entry.emotion] || 0) + 1;
      }
    });

    // Get top 3 emotions sorted by frequency
    const topEmotions = Object.entries(emotionCount)
      .map(([emotion, count]) => ({ emotion, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map(({ emotion, count }) => {
        const genreInfo = emotionToGenreMap[emotion.toLowerCase()] || emotionToGenreMap.neutral;
        return {
          emotion: emotion.charAt(0).toUpperCase() + emotion.slice(1),
          emotionKey: emotion,
          genre: genreInfo.genre,
          query: genreInfo.query,
          emoji: genreInfo.emoji,
          count: count,
        };
      });

    return res.status(200).json({
      success: true,
      message: "Suggestions retrieved successfully",
      topEmotions: topEmotions,
      recommendations: [], // Recommendations will be fetched when user selects a genre
    });
  } catch (error) {
    console.error("Get Suggestions Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

