const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');
const { auth } = require('../middleware/auth');

// Add play history
router.post('/add', auth, historyController.addHistory);

// Get user listening history
router.get('/', auth, historyController.getHistory);

// Get suggestions
router.get('/suggest', auth, historyController.getSuggestions);

module.exports = router;

