const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  getRecommendations
} = require('../controllers/recommendationController');

// @route   GET /api/recommendations
// @desc    Get personalized recommendations for user
// @access  Private
router.get('/', protect, getRecommendations);

module.exports = router;
