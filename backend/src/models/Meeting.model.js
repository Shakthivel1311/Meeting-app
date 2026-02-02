const mongoose = require('mongoose');

const agendaItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low', 'Optional'],
    default: 'Medium'
  },
  order: {
    type: Number,
    default: 0
  }
});

const participantSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['invited', 'accepted', 'declined', 'attended', 'absent'],
    default: 'invited'
  },
  joinedAt: Date,
  leftAt: Date
});

const meetingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  date: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in minutes
    default: 60
  },
  department: {
    type: String,
    required: true
  },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['scheduled', 'in-progress', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  participants: [participantSchema],
  agenda: [agendaItemSchema],
  chatMessages: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  collaborativeNotes: {
    type: String,
    default: ''
  },
  transcript: {
    type: String,
    default: ''
  },
  aiMinutes: {
    summary: String,
    keyDecisions: [String],
    highlights: [String],
    fullMinutes: String,
    executiveSummary: String,
    discussionPoints: [String],
    decisions: [{
      decision: String,
      decisionMaker: String,
      rationale: String,
      impact: String
    }],
    actionItems: [{
      task: String,
      suggestedAssignee: String,
      priority: String,
      dueDate: Date,
      dependencies: [String],
      details: String
    }],
    followUps: [String],
    generatedAt: Date,
    generatedBy: String,
    decisionsExtractedAt: Date
  },
  recordingUrl: String,
  recordings: [{
    filename: String,
    url: String,
    duration: Number,
    size: Number,
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    recordedAt: {
      type: Date,
      default: Date.now
    }
  }],
  attachments: [{
    name: String,
    url: String,
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Index for faster queries
meetingSchema.index({ date: 1, status: 1 });
meetingSchema.index({ organizer: 1 });
meetingSchema.index({ 'participants.user': 1 });

module.exports = mongoose.model('Meeting', meetingSchema);
