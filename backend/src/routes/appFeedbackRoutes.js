const express = require('express');
const router = express.Router();
const AppFeedback = require('../models/AppFeedback');
const { protect } = require('../middleware/authMiddleware');

// POST /api/app-feedback
router.post('/', protect, async (req, res) => {
  try {
    const { rating, category, message } = req.body;
    if (!rating || !message) {
      return res.status(400).json({ message: 'Rating and message are required' });
    }
    const feedback = await AppFeedback.create({
      userId: req.user._id,
      rating,
      category: category || 'other',
      message,
    });
    res.status(201).json({ success: true, data: feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;


