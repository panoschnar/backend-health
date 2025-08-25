const express = require('express');
const router = express.Router();
const { createUser, loginUser, getCurrentUser,getUserById,updateUser,deleteUser } = require('../controllers/userController');
const authenticateToken = require('../middleware/auth');

// Public routes
router.post('/user', createUser);  // Register a new user
router.post('/login', loginUser);  // Login user

// Protected route
router.get('/me', authenticateToken, getCurrentUser);  
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
