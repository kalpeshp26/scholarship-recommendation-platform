// backend/src/controllers/recommendationController.js

const recommendationService = require('../services/recommendationService');

/**
 * GET /api/recommendations
 * Returns personalized, ranked opportunities with explainable scores
 */
const getRecommendations = async (req, res) => {
  try {
    const userId = req.user.id; // from auth middleware
    
    // Extract optional filters from query params
    const filters = {
      type: req.query.type, // scholarship, hackathon, internship, competition
      domain: req.query.domain
    };
    
    const recommendations = await recommendationService.getRecommendations(userId, filters);
    
    res.json({
      success: true,
      count: recommendations.length,
      data: recommendations
    });
  } catch (error) {
    console.error('Error in getRecommendations controller:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch recommendations'
    });
  }
};

module.exports = {
  getRecommendations
};