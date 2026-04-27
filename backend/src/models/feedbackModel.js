const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  userId:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:           { type: String, required: true, trim: true },
  rating:         { type: Number, required: true, min: 1, max: 5 },
  comment:        { type: String, required: true, trim: true, maxlength: 500 },
  // Admin moderation
  isApproved:     { type: Boolean, default: false },  // must be approved to show on homepage
  featuredOnHome: { type: Boolean, default: false },  // pinned to top of homepage
  createdAt:      { type: Date, default: Date.now },
});

module.exports = mongoose.model('Feedback', feedbackSchema);
