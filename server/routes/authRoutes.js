const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getMe, getUsers, deleteUser, resetUserPassword } = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

// ─── Public Routes ───
router.post('/login', loginUser);

// ─── Protected Routes ───
router.get('/me', protect, getMe);

// ─── Admin Only Routes ───
router.post('/register', protect, admin, registerUser); 
router.get('/users', protect, admin, getUsers);
router.delete('/users/:id', protect, admin, deleteUser);
router.put('/users/:id/reset-password', protect, admin, resetUserPassword);

module.exports = router;

module.exports = router;