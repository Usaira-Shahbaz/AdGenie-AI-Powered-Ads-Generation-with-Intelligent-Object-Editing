const Blog = require('../models/blogModel');

// ── Public ───────────────────────────────────────────────────────────────────
exports.getBlogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, category = '', search = '', featured = '' } = req.query;
    const query = { published: true };
    if (category && category !== 'all') query.category = category;
    if (featured === 'true') query.featured = true;
    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { excerpt: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];

    const [blogs, total] = await Promise.all([
      Blog.find(query).sort({ createdAt: -1 })
        .skip((page - 1) * limit).limit(Number(limit))
        .select('-content'),
      Blog.countDocuments(query),
    ]);

    res.json({ success: true, data: { blogs, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.getBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { slug: req.params.slug, published: true },
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.json({ success: true, data: blog });
  } catch (err) { next(err); }
};

exports.getTrending = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ published: true, trending: true })
      .sort({ views: -1 }).limit(5).select('-content');
    res.json({ success: true, data: blogs });
  } catch (err) { next(err); }
};

// ── Admin ────────────────────────────────────────────────────────────────────
exports.adminGetBlogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 15, search = '' } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    const [blogs, total] = await Promise.all([
      Blog.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).select('-content'),
      Blog.countDocuments(query),
    ]);
    res.json({ success: true, data: { blogs, total, pages: Math.ceil(total / limit) } });
  } catch (err) { next(err); }
};

exports.adminGetBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: blog });
  } catch (err) { next(err); }
};

exports.createBlog = async (req, res, next) => {
  try {
    const { title, excerpt, content, author, category, tags, image, featured, trending, published, readTime } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    const blog = await Blog.create({ title, slug, excerpt, content, author, category, tags, image, featured, trending, published, readTime });
    res.status(201).json({ success: true, data: blog });
  } catch (err) { next(err); }
};

exports.updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, { ...req.body, updatedAt: Date.now() }, { new: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: blog });
  } catch (err) { next(err); }
};

exports.deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, message: 'Blog deleted' });
  } catch (err) { next(err); }
};
