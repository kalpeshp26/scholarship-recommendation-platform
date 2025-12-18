// backend/src/models/Profile.js
const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  college: {
    type: String,
    required: [true, 'College name is required'],
    trim: true
  },
  course: {
    type: String,
    required: [true, 'Course is required'],
    trim: true
  },
  branch: {
    type: String,
    required: [true, 'Branch is required'],
    trim: true
  },
  year: {
    type: Number,
    required: [true, 'Year is required'],
    min: 1,
    max: 5
  },
  cgpa: {
    type: Number,
    required: [true, 'CGPA is required'],
    min: 0,
    max: 10
  },
  percentage10: {
    type: Number,
    min: 0,
    max: 100
  },
  percentage12: {
    type: Number,
    min: 0,
    max: 100
  },
  lastDegreePercentage: {
    type: Number,
    min: 0,
    max: 100
  },
  skills: [{
    type: String,
    trim: true
  }],
  interests: [{
    type: String,
    trim: true
  }],
  locationPref: {
    type: String,
    trim: true
  },
  financialNeed: {
    type: Boolean,
    default: false
  },
  familyIncome: {
    type: Number,
    min: 0
  },
  incomeCertificateAvailable: {
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    trim: true
  },
  minority: {
    type: Boolean,
    default: false
  },
  disability: {
    type: Boolean,
    default: false
  },
  region: {
    type: String,
    trim: true
  },
  nationality: {
    type: String,
    trim: true
  },
  domicileState: {
    type: String,
    trim: true
  },
  age: {
    type: Number,
    min: 0
  },
  institutionType: {
    type: String,
    enum: ['government', 'private', 'autonomous', 'other'],
    default: 'other'
  },
  university: {
    type: String,
    trim: true
  },
  meritType: {
    type: String,
    enum: ['merit', 'need', 'merit-cum-need', 'other'],
    default: 'merit-cum-need'
  },
  firstGenerationLearner: {
    type: Boolean,
    default: false
  },
  orphanOrSingleParent: {
    type: Boolean,
    default: false
  },
  ruralBackground: {
    type: Boolean,
    default: false
  },
  avoidsOtherScholarships: {
    type: Boolean,
    default: false
  },
  userPhotoUrl: {
    type: String,
    trim: true
  },
  resumeUrl: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Create index for faster queries
profileSchema.index({ userId: 1 });
profileSchema.index({ cgpa: -1 });
profileSchema.index({ skills: 1 });

module.exports = mongoose.model('Profile', profileSchema);