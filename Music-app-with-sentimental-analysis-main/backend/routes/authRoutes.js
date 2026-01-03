const express = require('express');
const router = express.Router();
const { signup, login, dashboard, updateProfile, deleteAccount } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

router.post('/signup', signup);
router.post('/login', login);
router.get('/dashboard', auth, dashboard);
router.put('/update-profile', auth, updateProfile);
router.delete('/delete-account', auth, deleteAccount);

module.exports = router;
