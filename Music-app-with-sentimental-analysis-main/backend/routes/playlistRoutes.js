const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Playlist = require('../models/Playlist');

// Get all playlists for a user
router.get('/', auth, async (req, res) => {
  try {
    const playlists = await Playlist.find({ userId: req.user.id })
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: playlists
    });
  } catch (error) {
    console.error('Error fetching playlists:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch playlists'
    });
  }
});

// Get a specific playlist
router.get('/:id', auth, async (req, res) => {
  try {
    const playlist = await Playlist.findOne({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }
    
    res.json({
      success: true,
      data: playlist
    });
  } catch (error) {
    console.error('Error fetching playlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch playlist'
    });
  }
});

// Create a new playlist
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, coverImage } = req.body;
    
    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Playlist name is required'
      });
    }
    
    const playlist = new Playlist({
      userId: req.user.id,
      name: name.trim(),
      description: description?.trim() || '',
      coverImage: coverImage || null,
      songs: [],
      isPublic: false
    });
    
    await playlist.save();
    
    res.json({
      success: true,
      data: playlist,
      message: 'Playlist created successfully'
    });
  } catch (error) {
    console.error('Error creating playlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create playlist'
    });
  }
});

// Update a playlist
router.put('/:id', auth, async (req, res) => {
  try {
    const { name, description, coverImage, isPublic } = req.body;
    
    const playlist = await Playlist.findOne({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }
    
    if (name !== undefined) playlist.name = name.trim();
    if (description !== undefined) playlist.description = description.trim();
    if (coverImage !== undefined) playlist.coverImage = coverImage;
    if (isPublic !== undefined) playlist.isPublic = isPublic;
    
    await playlist.save();
    
    res.json({
      success: true,
      data: playlist,
      message: 'Playlist updated successfully'
    });
  } catch (error) {
    console.error('Error updating playlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update playlist'
    });
  }
});

// Delete a playlist
router.delete('/:id', auth, async (req, res) => {
  try {
    const playlist = await Playlist.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Playlist deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting playlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete playlist'
    });
  }
});

// Add a song to playlist
router.post('/:id/songs', auth, async (req, res) => {
  try {
    const { songId, name, artist, album, image, duration, previewUrl } = req.body;
    
    const playlist = await Playlist.findOne({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }
    
    // Check if song already exists in playlist
    const songExists = playlist.songs.some(song => song.songId === songId);
    if (songExists) {
      return res.status(400).json({
        success: false,
        message: 'Song already exists in playlist'
      });
    }
    
    const newSong = {
      songId,
      name,
      artist,
      album,
      image,
      duration,
      previewUrl,
      addedAt: new Date()
    };
    
    playlist.songs.push(newSong);
    await playlist.save();
    
    res.json({
      success: true,
      data: playlist,
      message: 'Song added to playlist'
    });
  } catch (error) {
    console.error('Error adding song to playlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add song to playlist'
    });
  }
});

// Remove a song from playlist
router.delete('/:id/songs/:songId', auth, async (req, res) => {
  try {
    const playlist = await Playlist.findOne({
      _id: req.params.id,
      userId: req.user.id
    });
    
    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }
    
    playlist.songs = playlist.songs.filter(song => song.songId !== req.params.songId);
    await playlist.save();
    
    res.json({
      success: true,
      data: playlist,
      message: 'Song removed from playlist'
    });
  } catch (error) {
    console.error('Error removing song from playlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove song from playlist'
    });
  }
});

// Save a Spotify playlist to user's library
router.post('/save-spotify', auth, async (req, res) => {
  try {
    const { spotifyPlaylistId, name, description, coverImage, emotion } = req.body;
    
    if (!spotifyPlaylistId || !name) {
      return res.status(400).json({
        success: false,
        message: 'Spotify playlist ID and name are required'
      });
    }

    // Check if playlist already exists
    const existingPlaylist = await Playlist.findOne({
      userId: req.user.id,
      name: name
    });
    
    if (existingPlaylist) {
      return res.status(400).json({
        success: false,
        message: 'Playlist with this name already exists'
      });
    }

    // Fetch playlist tracks from Spotify API
    const playlistResponse = await fetch(`http://localhost:5000/api/spotify/page/playlist/${spotifyPlaylistId}`);
    const playlistData = await playlistResponse.json();
    
    if (!playlistData || !playlistData.tracks) {
      return res.status(400).json({
        success: false,
        message: 'Could not fetch playlist data'
      });
    }

    // Convert Spotify tracks to our format
    const songs = playlistData.tracks.items
      .filter(item => item.track && item.track.id)
      .map(item => {
        const track = item.track;
        return {
          songId: track.id,
          name: track.name,
          artist: track.artists?.map(a => a.name).join(', ') || 'Unknown Artist',
          album: track.album?.name || '',
          image: track.album?.images?.[0]?.url || '',
          duration: track.duration_ms || 0,
          previewUrl: track.preview_url || '',
          addedAt: new Date()
        };
      });
    
    const playlist = new Playlist({
      userId: req.user.id,
      name: name,
      description: description || `Saved from emotion detection: ${emotion || 'unknown'}`,
      coverImage: coverImage || '',
      songs: songs,
      isPublic: false,
      tags: emotion ? [emotion] : []
    });
    
    await playlist.save();
    
    res.json({
      success: true,
      data: playlist,
      message: 'Playlist saved successfully'
    });
  } catch (error) {
    console.error('Error saving Spotify playlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save playlist'
    });
  }
});

module.exports = router;