const express = require('express');
const cors = require('cors')
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const modelRoutes = require('./routes/modelRoutes');
const userRoutes = require('./routes/userRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adminRoutes = require('./routes/adminRoutes');
const blogRoutes      = require('./routes/blogRoutes');
const feedbackRoutes  = require('./routes/feedbackRoutes');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

app.use(cors())
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/models', modelRoutes);
app.use('/api/user', userRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/feedback', feedbackRoutes);

// Serve the uploads folder statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use(errorMiddleware);

module.exports = app;