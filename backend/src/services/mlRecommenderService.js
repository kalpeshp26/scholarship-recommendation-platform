 
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

async function getMLRecommendations(profile, opportunities, feedback) {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}/score`, {
      profile,
      opportunities,
      feedback
    }, { timeout: 10000 });
    
    return response.data.recommendations;
  } catch (error) {
    console.error('ML Service error:', error.message);
    return null;
  }
}

async function isMLServiceAvailable() {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/health`, { timeout: 2000 });
    return response.data.model_ready;
  } catch {
    return false;
  }
}

module.exports = { getMLRecommendations, isMLServiceAvailable };