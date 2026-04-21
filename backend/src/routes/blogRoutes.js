const express = require('express');
const router = express.Router();
const blog = require('../controllers/blogController');
const { adminMiddleware } = require('../middleware/authMiddleware');

// Public
router.get('/',              blog.getBlogs);
router.get('/trending',      blog.getTrending);
router.get('/:slug',         blog.getBlog);

// Admin
router.get('/admin/all',     adminMiddleware, blog.adminGetBlogs);
router.get('/admin/:id',     adminMiddleware, blog.adminGetBlog);
router.post('/',             adminMiddleware, blog.createBlog);
router.put('/:id',           adminMiddleware, blog.updateBlog);
router.delete('/:id',        adminMiddleware, blog.deleteBlog);

module.exports = router;
