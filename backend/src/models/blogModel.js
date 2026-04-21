const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title:    { type: String, required: true, trim: true },
  slug:     { type: String, required: true, unique: true, trim: true },
  excerpt:  { type: String, required: true },
  content:  { type: String, required: true },
  author:   { type: String, required: true },
  category: { type: String, required: true },
  tags:     [{ type: String }],
  image:    { type: String, default: '' },
  views:    { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  trending: { type: Boolean, default: false },
  published:{ type: Boolean, default: true },
  readTime: { type: String, default: '5 min' },
  createdAt:{ type: Date, default: Date.now },
  updatedAt:{ type: Date, default: Date.now },
});

blogSchema.pre('save', function () { this.updatedAt = Date.now(); });

module.exports = mongoose.model('Blog', blogSchema);
