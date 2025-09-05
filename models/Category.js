const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Category name is required'],
    trim: true,
    maxlength: [50, 'Category name cannot exceed 50 characters'],
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: [true, 'Category type is required'],
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Ensure unique category name per user and type
categorySchema.index({ name: 1, user: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('Category', categorySchema);

