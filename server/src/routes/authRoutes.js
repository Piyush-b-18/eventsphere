const express = require('express');

const {
  register,
  login,
  getMe,
} = require('../controllers/authController');

const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Register
router.post('/register', register);

// Login
router.post('/login', login);

// Get logged-in user's profile
router.get('/me', protect, getMe);

// TEMPORARY test route for admin permissions
router.get(
  '/admin-test',
  protect,
  authorize('admin'),
  (req, res) => {
    res.json({ message: 'Welcome admin' });
  }
);

// TEMPORARY test route for organizer/admin permissions
router.get(
  '/organizer-test',
  protect,
  authorize('organizer', 'admin'),
  (req, res) => {
    res.json({ message: 'Welcome organizer' });
  }
);

module.exports = router;