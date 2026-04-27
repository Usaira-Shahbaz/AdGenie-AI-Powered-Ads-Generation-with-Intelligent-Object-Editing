const User = require('../models/userModel');
const Chat = require('../models/chatModel');
const Image = require('../models/imageModel');
const CustomModel = require('../models/customModel');
const Feedback = require('../models/feedbackModel');

// ── OVERVIEW ────────────────────────────────────────────────────────────────
exports.getOverview = async (req, res, next) => {
  try {
    const [totalUsers, totalChats, totalImages, totalModels,
           activeUsers, publicChats, newUsersToday, newImagesToday] = await Promise.all([
      User.countDocuments(),
      Chat.countDocuments(),
      Image.countDocuments(),
      CustomModel.countDocuments(),
      User.countDocuments({ isActive: true }),
      Chat.countDocuments({ isPublic: true }),
      User.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
      Image.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
    ]);

    // Users registered per day — last 14 days
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const userGrowth = await User.aggregate([
      { $match: { createdAt: { $gte: fourteenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Images generated per day — last 14 days
    const imageGrowth = await Image.aggregate([
      { $match: { createdAt: { $gte: fourteenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Provider breakdown
    const providerBreakdown = await CustomModel.aggregate([
      { $group: { _id: '$provider', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Top users by image count
    const topUsers = await Image.aggregate([
      { $match: { userId: { $ne: null } } },
      { $group: { _id: '$userId', imageCount: { $sum: 1 } } },
      { $sort: { imageCount: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { imageCount: 1, 'user.name': 1, 'user.email': 1, 'user.profileImage': 1 } }
    ]);

    res.json({
      success: true,
      data: {
        stats: { totalUsers, totalChats, totalImages, totalModels, activeUsers, publicChats, newUsersToday, newImagesToday },
        userGrowth,
        imageGrowth,
        providerBreakdown,
        topUsers,
      }
    });
  } catch (err) { next(err); }
};

// ── USERS ────────────────────────────────────────────────────────────────────
exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '', role = '' } = req.query;
    const query = {};
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
    if (role) query.role = role;
    const [users, total] = await Promise.all([
      User.find(query).select('-password -resetToken -resetTokenExpire')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      User.countDocuments(query)
    ]);

    // Attach image/chat counts
    const userIds = users.map(u => u._id);
    const [imageCounts, chatCounts] = await Promise.all([
      Image.aggregate([{ $match: { userId: { $in: userIds } } }, { $group: { _id: '$userId', count: { $sum: 1 } } }]),
      Chat.aggregate([{ $match: { userId: { $in: userIds } } }, { $group: { _id: '$userId', count: { $sum: 1 } } }]),
    ]);
    const imgMap = Object.fromEntries(imageCounts.map(i => [i._id.toString(), i.count]));
    const chatMap = Object.fromEntries(chatCounts.map(c => [c._id.toString(), c.count]));

    const enriched = users.map(u => ({
      ...u.toObject(),
      imageCount: imgMap[u._id.toString()] || 0,
      chatCount: chatMap[u._id.toString()] || 0,
    }));

    res.json({ success: true, data: { users: enriched, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -resetToken -resetTokenExpire');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const [images, chats, models] = await Promise.all([
      Image.find({ userId: user._id }).sort({ createdAt: -1 }).limit(10),
      Chat.find({ userId: user._id }).select('title sessionId isPublic createdAt messages').sort({ createdAt: -1 }).limit(10),
      CustomModel.find({ userId: user._id }).select('-apiKey'),
    ]);

    res.json({ success: true, data: { user, images, chats, models } });
  } catch (err) { next(err); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { name, email, role, isActive, bio, company, location } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, role, isActive, bio, company, location },
      { new: true, runValidators: true }
    ).select('-password -resetToken -resetTokenExpire');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User updated', data: user });
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    // Cascade delete user data
    await Promise.all([
      Chat.deleteMany({ userId: req.params.id }),
      Image.deleteMany({ userId: req.params.id }),
      CustomModel.deleteMany({ userId: req.params.id }),
    ]);
    res.json({ success: true, message: 'User and all associated data deleted' });
  } catch (err) { next(err); }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive });
  } catch (err) { next(err); }
};

// ── CHATS ────────────────────────────────────────────────────────────────────
exports.getChats = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '', isPublic = '' } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (isPublic !== '') query.isPublic = isPublic === 'true';

    const [chats, total] = await Promise.all([
      Chat.find(query).populate('userId', 'name email profileImage')
        .select('-messages')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Chat.countDocuments(query)
    ]);

    // Get message counts separately
    const chatIds = chats.map(c => c._id);
    const msgCounts = await Chat.aggregate([
      { $match: { _id: { $in: chatIds } } },
      { $project: { messageCount: { $size: '$messages' } } }
    ]);
    const msgMap = Object.fromEntries(msgCounts.map(c => [c._id.toString(), c.messageCount]));

    const enriched = chats.map(c => ({ ...c.toObject(), messageCount: msgMap[c._id.toString()] || 0 }));
    res.json({ success: true, data: { chats: enriched, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.deleteChat = async (req, res, next) => {
  try {
    const chat = await Chat.findByIdAndDelete(req.params.id);
    if (!chat) return res.status(404).json({ success: false, message: 'Chat not found' });
    res.json({ success: true, message: 'Chat deleted' });
  } catch (err) { next(err); }
};

// ── IMAGES ───────────────────────────────────────────────────────────────────
exports.getImages = async (req, res, next) => {
  try {
    const { page = 1, limit = 24, search = '' } = req.query;
    const query = {};
    if (search) query.prompt = { $regex: search, $options: 'i' };

    const [images, total] = await Promise.all([
      Image.find(query).populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Image.countDocuments(query)
    ]);

    res.json({ success: true, data: { images, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.deleteImage = async (req, res, next) => {
  try {
    const image = await Image.findByIdAndDelete(req.params.id);
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });
    res.json({ success: true, message: 'Image deleted' });
  } catch (err) { next(err); }
};

// ── MODELS ───────────────────────────────────────────────────────────────────
exports.getAllModels = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, provider = '' } = req.query;
    const query = {};
    if (provider) query.provider = provider;

    const [models, total] = await Promise.all([
      CustomModel.find(query).populate('userId', 'name email')
        .select('-apiKey')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      CustomModel.countDocuments(query)
    ]);

    res.json({ success: true, data: { models, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.deleteModel = async (req, res, next) => {
  try {
    const model = await CustomModel.findByIdAndDelete(req.params.id);
    if (!model) return res.status(404).json({ success: false, message: 'Model not found' });
    res.json({ success: true, message: 'Model deleted' });
  } catch (err) { next(err); }
};

// ── REVIEWS (FEEDBACK) ───────────────────────────────────────────────────────
exports.getReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status = '' } = req.query;
    const query = {};
    if (status === 'approved')   query.isApproved = true;
    if (status === 'pending')    query.isApproved = false;
    if (status === 'featured')   { query.isApproved = true; query.featuredOnHome = true; }

    const [reviews, total] = await Promise.all([
      Feedback.find(query)
        .sort({ featuredOnHome: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Feedback.countDocuments(query),
    ]);

    res.json({ success: true, data: { reviews, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.approveReview = async (req, res, next) => {
  try {
    const review = await Feedback.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review approved — now visible on homepage', data: review });
  } catch (err) { next(err); }
};

exports.rejectReview = async (req, res, next) => {
  try {
    const review = await Feedback.findByIdAndUpdate(
      req.params.id,
      { isApproved: false, featuredOnHome: false },
      { new: true }
    );
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review hidden from homepage', data: review });
  } catch (err) { next(err); }
};

exports.toggleFeaturedReview = async (req, res, next) => {
  try {
    const review = await Feedback.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (!review.isApproved) return res.status(400).json({ success: false, message: 'Approve the review first before featuring it.' });
    review.featuredOnHome = !review.featuredOnHome;
    await review.save();
    res.json({ success: true, message: `Review ${review.featuredOnHome ? 'featured on' : 'removed from'} homepage`, data: review });
  } catch (err) { next(err); }
};

exports.deleteReview = async (req, res, next) => {
  try {
    const review = await Feedback.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review permanently deleted' });
  } catch (err) { next(err); }
};
