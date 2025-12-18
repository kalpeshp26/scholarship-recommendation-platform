const express = require('express');
const axios = require('axios');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');

// POST /api/chatbot
router.post('/', protect, async (req, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ message: 'Message is required' });
  }

  const apiUrl = process.env.CHATBOT_API_URL;
  const apiKey = process.env.CHATBOT_API_KEY;

  if (!apiUrl || !apiKey) {
    // Graceful fallback: simple local heuristic response
    return res.json({
      answer:
        "I'm an AI assistant for this platform. I can help explain why opportunities are recommended based on your profile (skills, CGPA, location, financial need) and suggest improving your chances by updating your profile, applying early, and engaging with relevant opportunities.",
    });
  }

  try {
    const response = await axios.post(
      apiUrl,
      {
        model: process.env.CHATBOT_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful assistant for a student scholarship and opportunity recommendation platform. Give concise, friendly answers and always remind users that advice is informational, not official.',
          },
          { role: 'user', content: message },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      },
    );

    const answer =
      response.data.choices?.[0]?.message?.content ??
      'Sorry, I could not generate a response right now.';

    res.json({ answer });
  } catch (err) {
    console.error('Chatbot error:', err.message);
    res.status(502).json({
      message: 'Chatbot service is temporarily unavailable. Please try again later.',
    });
  }
});

module.exports = router;


