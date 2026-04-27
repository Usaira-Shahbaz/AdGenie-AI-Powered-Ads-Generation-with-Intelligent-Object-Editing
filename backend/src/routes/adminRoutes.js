const express = require('express');
const router = express.Router();
const admin = require('../controllers/adminController');
const { adminMiddleware } = require('../middleware/authMiddleware');

// All routes require admin role
router.use(adminMiddleware);

// Overview
router.get('/overview', admin.getOverview);

// Users
router.get('/users', admin.getUsers);
router.get('/users/:id', admin.getUser);
router.put('/users/:id', admin.updateUser);
router.delete('/users/:id', admin.deleteUser);
router.patch('/users/:id/toggle-status', admin.toggleUserStatus);

// Chats
router.get('/chats', admin.getChats);
router.delete('/chats/:id', admin.deleteChat);

// Images
router.get('/images', admin.getImages);
router.delete('/images/:id', admin.deleteImage);

// Models
router.get('/models', admin.getAllModels);
router.delete('/models/:id', admin.deleteModel);

// Reviews
router.get('/reviews', admin.getReviews);
router.patch('/reviews/:id/approve', admin.approveReview);
router.patch('/reviews/:id/reject', admin.rejectReview);
router.patch('/reviews/:id/toggle-featured', admin.toggleFeaturedReview);
router.delete('/reviews/:id', admin.deleteReview);

module.exports = router;
