const Profile = require('../models/Profile');

// @desc    Get current user's profile
// @route   GET /api/profile/me
// @access  Private
exports.getMyProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create or update user profile
// @route   PUT /api/profile/me
// @access  Private
exports.updateMyProfile = async (req, res) => {
  try {
    const profileData = {
      userId: req.user._id,
      ...req.body,
    };

    // Find profile and update, or create new one
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user._id },
      profileData,
      {
        new: true, // Return updated document
        upsert: true, // Create if doesn't exist
        runValidators: true,
      }
    );

    res.json(profile);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get profile by user ID (admin or public)
// @route   GET /api/profile/:userId
// @access  Private
exports.getProfileByUserId = async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.params.userId });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Get profile by user ID error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};