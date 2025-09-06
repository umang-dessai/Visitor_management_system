const express = require('express');
const { verifyToken } = require('../controllers/authController');
const visitorController = require('../controllers/visitorController');
const router = express.Router();

// Get all visitors
router.get('/', verifyToken, visitorController.getAllVisitors);

// Create new visitor entry
router.post('/', verifyToken, visitorController.createVisitor);

// Get visitor by ID
router.get('/:id', verifyToken, visitorController.getVisitorById);

// Update visitor (logout)
router.put('/:id/logout', verifyToken, visitorController.logoutVisitor);

// Delete visitor (admin only)
router.delete('/:id', verifyToken, visitorController.deleteVisitor);

module.exports = router; 