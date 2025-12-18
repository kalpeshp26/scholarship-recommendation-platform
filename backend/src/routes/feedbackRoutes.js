const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/feedback
// @desc    Log user interaction/feedback
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { opportunityId, eventType } = req.body;

    // Validate eventType
    const validEvents = ['view', 'click', 'save', 'apply', 'hide'];
    if (!validEvents.includes(eventType)) {
      return res.status(400).json({ 
        message: `Invalid event type. Must be one of: ${validEvents.join(', ')}` 
      });
    }

    const feedback = await Feedback.create({
      userId: req.user._id,
      opportunityId,
      eventType,
    });

    res.status(201).json(feedback);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @route   GET /api/feedback/my-history
// @desc    Get user's feedback history
// @access  Private
router.get('/my-history', protect, async (req, res) => {
  try {
    const feedback = await Feedback.find({ userId: req.user._id })
      .populate('opportunityId', 'title provider type')
      .sort({ createdAt: -1 });

    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;