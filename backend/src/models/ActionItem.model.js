const mongoose = require('mongoose');

const actionItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  meeting: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Meeting',
    required: true
  },
  assignee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deadline: {
    type: Date,
    required: true
  },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed', 'Overdue', 'Cancelled'],
    default: 'Not Started'
  },
  completedAt: Date,
  notes: String
}, {
  timestamps: true
});

// Index for faster queries
actionItemSchema.index({ assignee: 1, status: 1 });
actionItemSchema.index({ meeting: 1 });
actionItemSchema.index({ deadline: 1 });

module.exports = mongoose.model('ActionItem', actionItemSchema);
