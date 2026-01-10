const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUsers, deleteUser } = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public Route (Login is for everyone)
router.post('/login', loginUser);

// Protected Admin Routes
// Only an Admin (with a valid token) can create new users now
router.post('/register', protect, admin, registerUser); 
router.get('/users', protect, admin, getUsers);
router.delete('/users/:id', protect, admin, deleteUser);

module.exports = router;