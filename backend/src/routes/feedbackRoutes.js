const express = require('express');
const router  = express.Router();
const { submitFeedback, getPublicFeedback } = require('../controllers/feedbackController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/',  getPublicFeedback);           // public — live stats + reviews
router.post('/', authMiddleware, submitFeedback); // auth required — submit review

module.exports = router;
