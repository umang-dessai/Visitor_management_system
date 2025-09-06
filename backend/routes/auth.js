const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Login route
router.post('/login', authController.login);

// Get current user
router.get('/me', authController.verifyToken, authController.getCurrentUser);

// Register (add user) route
router.post('/register', authController.verifyToken, authController.registerUser);

module.exports = router; 