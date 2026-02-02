const Meeting = require('../models/Meeting.model');
const User = require('../models/User.model');
const aiService = require('../services/ai.service');

// Get all meetings
exports.getAllMeetings = async (req, res) => {
  try {
    const { status, upcoming, department } = req.query;
    let query = {};

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter upcoming meetings
    if (upcoming === 'true') {
      query.date = { $gte: new Date() };
      query.status = { $in: ['scheduled', 'in-progress'] };
    }

    // Filter by department
    if (department) {
      query.department = department;
    }

    // User can see meetings they organized or are invited to
    query.$or = [
      { organizer: req.userId },
      { 'participants.user': req.userId }
    ];

    const meetings = await Meeting.find(query)
      .populate('organizer', 'name email role')
      .populate('participants.user', 'name email role department')
      .sort({ date: -1 })
      .limit(100);

    res.json({ meetings });

  } catch (error) {
    console.error('Get meetings error:', error);
    res.status(500).json({ message: 'Failed to get meetings', error: error.message });
  }
};

// Get single meeting
exports.getMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id)
      .populate('organizer', 'name email role department avatar')
      .populate('participants.user', 'name email role department avatar')
      .populate('chatMessages.sender', 'name avatar')
      .populate('attachments.uploadedBy', 'name');

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    res.json({ meeting });

  } catch (error) {
    console.error('Get meeting error:', error);
    res.status(500).json({ message: 'Failed to get meeting', error: error.message });
  }
};

// Create meeting
exports.createMeeting = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      date, 
      time, 
      duration, 
      department, 
      priority, 
      agenda,
      participantIds 
    } = req.body;

    // Create participants array
    const participants = participantIds.map(userId => ({
      user: userId,
      status: 'invited'
    }));

    const meeting = new Meeting({
      title,
      description,
      date,
      time,
      duration,
      department,
      priority,
      organizer: req.userId,
      participants,
      agenda: agenda || []
    });

    await meeting.save();

    // Populate for response
    await meeting.populate('organizer', 'name email role');
    await meeting.populate('participants.user', 'name email role department');

    res.status(201).json({
      message: 'Meeting created successfully',
      meeting
    });

  } catch (error) {
    console.error('Create meeting error:', error);
    res.status(500).json({ message: 'Failed to create meeting', error: error.message });
  }
};

// Update meeting
exports.updateMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Check if user is organizer
    if (meeting.organizer.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Only organizer can update meeting' });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      meeting[key] = updates[key];
    });

    await meeting.save();

    await meeting.populate('organizer', 'name email role');
    await meeting.populate('participants.user', 'name email role department');

    res.json({
      message: 'Meeting updated successfully',
      meeting
    });

  } catch (error) {
    console.error('Update meeting error:', error);
    res.status(500).json({ message: 'Failed to update meeting', error: error.message });
  }
};

// Delete meeting
exports.deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Check if user is organizer
    if (meeting.organizer.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Only organizer can delete meeting' });
    }

    await meeting.deleteOne();

    res.json({ message: 'Meeting deleted successfully' });

  } catch (error) {
    console.error('Delete meeting error:', error);
    res.status(500).json({ message: 'Failed to delete meeting', error: error.message });
  }
};

// Generate AI meeting minutes
exports.generateMinutes = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id)
      .populate('participants.user', 'name')
      .populate('chatMessages.sender', 'name');

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    // Generate minutes using AI service
    const aiMinutes = await aiService.generateMeetingMinutes(meeting);

    // Update meeting with AI minutes
    meeting.aiMinutes = aiMinutes;
    await meeting.save();

    res.json({
      message: 'Meeting minutes generated successfully',
      aiMinutes
    });

  } catch (error) {
    console.error('Generate minutes error:', error);
    res.status(500).json({ 
      message: 'Failed to generate meeting minutes', 
      error: error.message 
    });
  }
};

// Update meeting status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    meeting.status = status;
    await meeting.save();

    res.json({
      message: 'Meeting status updated',
      meeting
    });

  } catch (error) {
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
};

// Add chat message
exports.addChatMessage = async (req, res) => {
  try {
    const { message } = req.body;
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    meeting.chatMessages.push({
      sender: req.userId,
      message,
      timestamp: new Date()
    });

    await meeting.save();
    await meeting.populate('chatMessages.sender', 'name avatar');

    res.json({
      message: 'Message added',
      chatMessage: meeting.chatMessages[meeting.chatMessages.length - 1]
    });

  } catch (error) {
    res.status(500).json({ message: 'Failed to add message', error: error.message });
  }
};

// Update collaborative notes
exports.updateNotes = async (req, res) => {
  try {
    const { notes } = req.body;
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    meeting.collaborativeNotes = notes;
    await meeting.save();

    res.json({
      message: 'Notes updated',
      notes: meeting.collaborativeNotes
    });

  } catch (error) {
    res.status(500).json({ message: 'Failed to update notes', error: error.message });
  }
};

// Upload recording
exports.uploadRecording = async (req, res) => {
  try {
    const { filename, url, duration, size } = req.body;
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    meeting.recordings.push({
      filename,
      url,
      duration,
      size,
      recordedBy: req.userId,
      recordedAt: new Date()
    });

    await meeting.save();

    res.json({
      message: 'Recording uploaded successfully',
      recording: meeting.recordings[meeting.recordings.length - 1]
    });

  } catch (error) {
    res.status(500).json({ message: 'Failed to upload recording', error: error.message });
  }
};

// Delete recording
exports.deleteRecording = async (req, res) => {
  try {
    const { id, recordingId } = req.params;
    const meeting = await Meeting.findById(id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    meeting.recordings = meeting.recordings.filter(
      rec => rec._id.toString() !== recordingId
    );

    await meeting.save();

    res.json({ message: 'Recording deleted successfully' });

  } catch (error) {
    res.status(500).json({ message: 'Failed to delete recording', error: error.message });
  }
};
