const express = require('express');
const router = express.Router();
const spotifyController = require('../controllers/spotifyController');

router.get('/top-tracks', spotifyController.getTopTracks);
router.get('/popular-artists', spotifyController.getPopularArtists);
router.get('/albums', spotifyController.getAlbums);
router.get('/search', spotifyController.searchTracks);
router.get('/search-playlists', spotifyController.searchPlaylists);
router.get('/track/:id', spotifyController.getTrackById);
router.get('/album/:id/tracks', spotifyController.getAlbumTracks);
router.get('/playlist/:id/tracks', spotifyController.getPlaylistTracks);

router.get('/page/album/:id', spotifyController.getAlbumPageData);
router.get('/page/playlist/:id', spotifyController.getPlaylistPageData);
router.get('/artist/:id', spotifyController.getArtist);
router.get('/artist/:id/top-tracks', spotifyController.getArtistTopTracks);
router.get('/artist/:id/albums', spotifyController.getArtistAlbums);

module.exports = router;