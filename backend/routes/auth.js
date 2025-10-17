const express = require('express');
const rateLimit = require('express-rate-limit');
const { signup, signin, getMe } = require('../controllers/authController');
const { validateSignup, validateSignin } = require('../middleware/validation');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs for auth routes
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// @route   POST /api/auth/signup
// @desc    Register a new user
// @access  Public
router.post('/signup', authLimiter, validateSignup, signup);

// @route   POST /api/auth/signin
// @desc    Login user
// @access  Public
router.post('/signin', authLimiter, validateSignin, signin);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authMiddleware, getMe);

module.exports = router;