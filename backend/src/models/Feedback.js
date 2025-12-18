// backend/src/models/Feedback.js
const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  opportunityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true
  },
  eventType: {
    type: String,
    enum: ['view', 'click', 'save', 'apply', 'hide'],
    required: [true, 'Event type is required']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: false
});

// Create compound indexes for efficient queries
feedbackSchema.index({ userId: 1, opportunityId: 1 });
feedbackSchema.index({ userId: 1, eventType: 1 });
feedbackSchema.index({ opportunityId: 1, eventType: 1 });
feedbackSchema.index({ createdAt: -1 });

// Static method to get user's feedback for an opportunity
feedbackSchema.statics.getUserFeedback = async function(userId, opportunityId) {
  return await this.find({ userId, opportunityId }).sort({ createdAt: -1 });
};

// Static method to get all feedback for a user
feedbackSchema.statics.getUserHistory = async function(userId, eventType = null) {
  const query = { userId };
  if (eventType) query.eventType = eventType;
  
  return await this.find(query)
    .populate('opportunityId')
    .sort({ createdAt: -1 });
};

module.exports = mongoose.model('Feedback', feedbackSchema);