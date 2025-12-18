// backend/src/models/Opportunity.js
const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  type: {
    type: String,
    enum: ['scholarship', 'hackathon', 'internship', 'competition'],
    required: [true, 'Type is required']
  },
  provider: {
    type: String,
    required: [true, 'Provider is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required']
  },
  eligibility: {
    minCgpa: {
      type: Number,
      min: 0,
      max: 10,
      default: 0
    },
    allowedBranches: [{
      type: String,
      trim: true
    }],
    years: [{
      type: Number,
      min: 1,
      max: 5
    }],
    countries: [{
      type: String,
      trim: true
    }],
    needBased: {
      type: Boolean,
      default: false
    },
    skillsRequired: [{
      type: String,
      trim: true
    }]
  },
  tags: [{
    type: String,
    trim: true
  }],
  deadline: {
    type: Date,
    required: [true, 'Deadline is required']
  },
  mode: {
    type: String,
    enum: ['online', 'onsite', 'hybrid'],
    required: [true, 'Mode is required']
  },
  stipend: {
    type: String,
    trim: true
  },
  link: {
    type: String,
    required: [true, 'Application link is required'],
    trim: true
  },
  source: {
    type: String,
    trim: true,
    default: 'manual'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create indexes for efficient querying
opportunitySchema.index({ type: 1, isActive: 1 });
opportunitySchema.index({ deadline: 1 });
opportunitySchema.index({ tags: 1 });
opportunitySchema.index({ 'eligibility.minCgpa': 1 });

// Virtual for checking if deadline has passed
opportunitySchema.virtual('isExpired').get(function() {
  return this.deadline < new Date();
});

module.exports = mongoose.model('Opportunity', opportunitySchema);