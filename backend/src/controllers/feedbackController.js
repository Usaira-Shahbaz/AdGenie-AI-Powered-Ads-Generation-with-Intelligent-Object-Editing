const Feedback = require('../models/feedbackModel');
const Image    = require('../models/imageModel');
const Chat     = require('../models/chatModel');
const User     = require('../models/userModel');

// POST /api/feedback  — submit feedback (auth required)
exports.submitFeedback = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) {
      return res.status(400).json({ success: false, message: 'Rating and comment are required.' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
    }

    // Prevent duplicate feedback from same user
    const existing = await Feedback.findOne({ userId: req.userId });
    if (existing) {
      // Update instead of duplicate
      existing.rating  = rating;
      existing.comment = comment;
      await existing.save();
      return res.status(200).json({ success: true, message: 'Feedback updated.', data: existing });
    }

    const user = await User.findById(req.userId).select('name');
    const feedback = await Feedback.create({
      userId: req.userId,
      name:   user?.name || 'Anonymous',
      rating,
      comment,
    });

    res.status(201).json({ success: true, message: 'Thank you for your feedback!', data: feedback });
  } catch (err) {
    next(err);
  }
};

// GET /api/feedback  — get approved public feedback + platform stats (public)
exports.getPublicFeedback = async (req, res, next) => {
  try {
    // Featured first, then rest of approved — newest first
    const [featured, approved, totalAds, totalChats, totalUsers] = await Promise.all([
      Feedback.find({ isApproved: true, featuredOnHome: true }).sort({ createdAt: -1 }).select('name rating comment createdAt featuredOnHome'),
      Feedback.find({ isApproved: true, featuredOnHome: false }).sort({ createdAt: -1 }).limit(12).select('name rating comment createdAt featuredOnHome'),
      Image.countDocuments(),
      Chat.countDocuments(),
      User.countDocuments({ isActive: true }),
    ]);

    const feedbacks = [...featured, ...approved].slice(0, 12);

    // Avg rating across ALL approved reviews (not just the 12 shown)
    const allApproved = await Feedback.find({ isApproved: true }).select('rating');
    const avgRating = allApproved.length
      ? +(allApproved.reduce((s, f) => s + f.rating, 0) / allApproved.length).toFixed(1)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        stats: { totalAds, totalChats, totalUsers, avgRating, totalReviews: allApproved.length },
        feedbacks,
      },
    });
  } catch (err) {
    next(err);
  }
};
