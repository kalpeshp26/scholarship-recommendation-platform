const express = require('express');
const router = express.Router();
const { getAllSourceStatuses } = require('../integrations/sourceHealth');

// GET /api/sources
router.get('/', async (req, res) => {
  try {
    const sources = await getAllSourceStatuses();
    res.json({ success: true, data: sources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;


