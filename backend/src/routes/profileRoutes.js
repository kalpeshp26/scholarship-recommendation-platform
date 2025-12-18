const express = require('express');
const router = express.Router();
const {
  getMyProfile,
  updateMyProfile,
  getProfileByUserId,
} = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected (require authentication)
router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.get('/:userId', protect, getProfileByUserId);

module.exports = router;