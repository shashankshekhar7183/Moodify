const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Favorite = require('../models/Favorite');

// Get all liked songs for a user
router.get('/', auth, async (req, res) => {
  try {
    const likedSongs = await Favorite.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: likedSongs
    });
  } catch (error) {
    console.error('Error fetching liked songs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch liked songs'
    });
  }
});

// Add a song to liked songs
router.post('/', auth, async (req, res) => {
  try {
    const { songId, name, artist, album, image, duration, previewUrl } = req.body;
    
    // Check if song is already liked
    const existingFavorite = await Favorite.findOne({
      userId: req.user.id,
      songId: songId
    });
    
    if (existingFavorite) {
      return res.status(400).json({
        success: false,
        message: 'Song already in liked songs'
      });
    }
    
    const favorite = new Favorite({
      userId: req.user.id,
      songId,
      name,
      artist,
      album,
      image,
      duration,
      previewUrl,
      likedAt: new Date()
    });
    
    await favorite.save();
    
    res.json({
      success: true,
      data: favorite,
      message: 'Song added to liked songs'
    });
  } catch (error) {
    console.error('Error adding to liked songs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add song to liked songs'
    });
  }
});

// Remove a song from liked songs
router.delete('/:id', auth, async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Liked song not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Song removed from liked songs'
    });
  } catch (error) {
    console.error('Error removing from liked songs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove song from liked songs'
    });
  }
});

// Remove a song from liked songs by Spotify ID
router.delete('/by-spotify-id/:spotifyId', auth, async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      songId: req.params.spotifyId,
      userId: req.user.id
    });
    
    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Liked song not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Song removed from liked songs'
    });
  } catch (error) {
    console.error('Error removing from liked songs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove song from liked songs'
    });
  }
});

// Check if a song is liked
router.get('/check/:songId', auth, async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      userId: req.user.id,
      songId: req.params.songId
    });
    
    res.json({
      success: true,
      isLiked: !!favorite
    });
  } catch (error) {
    console.error('Error checking liked status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check liked status'
    });
  }
});

// Add all songs from a Spotify playlist to liked songs
router.post('/add-playlist', auth, async (req, res) => {
  try {
    const { spotifyPlaylistId } = req.body;
    
    if (!spotifyPlaylistId) {
      return res.status(400).json({
        success: false,
        message: 'Spotify playlist ID is required'
      });
    }

    // Fetch playlist tracks from Spotify API
    const playlistResponse = await fetch(`http://localhost:5000/api/spotify/page/playlist/${spotifyPlaylistId}`);
    const playlistData = await playlistResponse.json();
    
    if (!playlistData || !playlistData.tracks || !playlistData.tracks.items) {
      return res.status(400).json({
        success: false,
        message: 'Could not fetch playlist tracks'
      });
    }

    let songsAdded = 0;
    const tracks = playlistData.tracks.items.filter(item => item.track && item.track.id);
    
    for (const item of tracks) {
      const track = item.track;
      
      // Check if song is already liked
      const existingFavorite = await Favorite.findOne({
        userId: req.user.id,
        songId: track.id
      });
      
      if (!existingFavorite) {
        try {
          const favorite = new Favorite({
            userId: req.user.id,
            songId: track.id,
            name: track.name,
            artist: track.artists?.map(a => a.name).join(', ') || 'Unknown Artist',
            album: track.album?.name || '',
            image: track.album?.images?.[0]?.url || '',
            duration: track.duration_ms || 0,
            previewUrl: track.preview_url || '',
            likedAt: new Date()
          });
          
          await favorite.save();
          songsAdded++;
        } catch (saveError) {
          console.warn(`Failed to save track ${track.name}:`, saveError);
        }
      }
    }
    
    res.json({
      success: true,
      message: `Added ${songsAdded} songs to liked songs`,
      songsAdded,
      totalTracks: tracks.length
    });
  } catch (error) {
    console.error('Error adding playlist to liked songs:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add playlist to liked songs'
    });
  }
});

module.exports = router;