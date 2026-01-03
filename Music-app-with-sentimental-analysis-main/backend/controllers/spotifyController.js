const SpotifyWebApi = require('spotify-web-api-node');
require('dotenv').config();

const spotifyApi = new SpotifyWebApi({
  clientId: process.env.SPOTIFY_CLIENT_ID,
  clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
});

// Get access token
async function getAccessToken() {
  if (!spotifyApi.getAccessToken()) {
    const data = await spotifyApi.clientCredentialsGrant();
    spotifyApi.setAccessToken(data.body['access_token']);
  }
}

exports.getTopTracks = async (req, res) => {
  try {
    await getAccessToken();
    // Example: Get top tracks for a popular artist (Arijit Singh)
    const artistId = '4YRxDV8wJFPHPTeXepOstw';
    const data = await spotifyApi.getArtistTopTracks(artistId, 'IN');
    res.json(data.body.tracks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch top tracks' });
  }
};

exports.getPopularArtists = async (req, res) => {
  try {
    await getAccessToken();
    // Example: Search for popular Indian artists
    const data = await spotifyApi.searchArtists('Bollywood', { limit: 8 });
    res.json(data.body.artists.items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch artists' });
  }
};

exports.getAlbums = async (req, res) => {
  try {
    await getAccessToken();
    // Example: Get albums for a popular artist (Arijit Singh)
    const artistId = '4YRxDV8wJFPHPTeXepOstw';
    const data = await spotifyApi.getArtistAlbums(artistId, { limit: 8 });
    res.json(data.body.items);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch albums' });
  }
};

exports.searchTracks = async (req, res) => {
  try {
    await getAccessToken();
    const { q, limit = 20, offset = 0 } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const data = await spotifyApi.searchTracks(q, { limit: parseInt(limit), offset: parseInt(offset) });
    res.json(data.body.tracks);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Failed to search tracks', details: err.message });
  }
};

exports.searchPlaylists = async (req, res) => {
  try {
    await getAccessToken();
    const { q, limit = 20, offset = 0 } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const data = await spotifyApi.searchPlaylists(q, { limit: parseInt(limit), offset: parseInt(offset) });
    res.json(data.body.playlists.items);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Failed to search playlists', details: err.message });
  }
};

exports.getTrackById = async (req, res) => {
  try {
    await getAccessToken();
    const { id } = req.params;
    
    if (!id) {
      return res.status(400).json({ error: 'Track ID is required' });
    }

    const data = await spotifyApi.getTrack(id);
    res.json(data.body);
  } catch (err) {
    console.error('Get track error:', err);
    res.status(500).json({ error: 'Failed to fetch track', details: err.message });
  }
};

exports.getAlbumTracks = async (req, res) => {
  try {
    await getAccessToken();
    const { id } = req.params;
    const { limit = 50, offset = 0 } = req.query;
    
    if (!id) {
      return res.status(400).json({ error: 'Album ID is required' });
    }

    const data = await spotifyApi.getAlbumTracks(id, { limit: parseInt(limit), offset: parseInt(offset) });
    res.json(data.body);
  } catch (err) {
    console.error('Get album tracks error:', err);
    res.status(500).json({ error: 'Failed to fetch album tracks', details: err.message });
  }
};

exports.getPlaylistTracks = async (req, res) => {
  try {
    await getAccessToken();
    const { id } = req.params;
    const { limit = 100, offset = 0 } = req.query;

    if (!id) {
      return res.status(400).json({ error: 'Playlist ID is required' });
    }

    const data = await spotifyApi.getPlaylistTracks(id, { limit: parseInt(limit), offset: parseInt(offset) });
    res.json(data.body);
  } catch (err) {
    console.error('Get playlist tracks error:', err);
    res.status(500).json({ error: 'Failed to fetch playlist tracks', details: err.message });
  }
};

exports.getAlbumPageData = async (req, res) => {
  try {
    await getAccessToken();
    const { id } = req.params;
    const data = await spotifyApi.getAlbum(id);
    res.json(data.body);
  } catch (err) {
    console.error('Get album page data error:', err);
    res.status(500).json({ error: 'Failed to fetch album page data', details: err.message });
  }
};

exports.getPlaylistPageData = async (req, res) => {
  try {
    await getAccessToken();
    const { id } = req.params;
    const data = await spotifyApi.getPlaylist(id);
    res.json(data.body);
  } catch (err) {
    console.error('Get playlist page data error:', err);
    res.status(500).json({ error: 'Failed to fetch playlist page data', details: err.message });
  }
};

exports.getArtist = async (req, res) => {
  try {
    await getAccessToken();
    const { id } = req.params;
    const data = await spotifyApi.getArtist(id);
    res.json(data.body);
  } catch (err) {
    console.error('Get artist error:', err);
    res.status(500).json({ error: 'Failed to fetch artist', details: err.message });
  }
};

exports.getArtistTopTracks = async (req, res) => {
  try {
    await getAccessToken();
    const { id } = req.params;
    const data = await spotifyApi.getArtistTopTracks(id, 'US');
    res.json(data.body.tracks);
  } catch (err) {
    console.error('Get artist top tracks error:', err);
    res.status(500).json({ error: 'Failed to fetch artist top tracks', details: err.message });
  }
};

exports.getArtistAlbums = async (req, res) => {
  try {
    await getAccessToken();
    const { id } = req.params;
    const data = await spotifyApi.getArtistAlbums(id, { limit: 20, album_type: 'album,single' });
    res.json(data.body.items);
  } catch (err) {
    console.error('Get artist albums error:', err);
    res.status(500).json({ error: 'Failed to fetch artist albums', details: err.message });
  }
};