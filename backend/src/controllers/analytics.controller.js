const Meeting = require('../models/Meeting.model');
const ActionItem = require('../models/ActionItem.model');
const User = require('../models/User.model');

// Get dashboard analytics
exports.getDashboardAnalytics = async (req, res) => {
  try {
    const userId = req.userId;
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Upcoming meetings count (next 7 days)
    const upcomingMeetingsCount = await Meeting.countDocuments({
      $or: [
        { organizer: userId },
        { 'participants.user': userId }
      ],
      date: { $gte: now, $lte: sevenDaysFromNow },
      status: { $in: ['scheduled', 'in-progress'] }
    });

    // Action items progress
    const totalActionItems = await ActionItem.countDocuments({
      assignee: userId,
      status: { $ne: 'Cancelled' }
    });

    const completedActionItems = await ActionItem.countDocuments({
      assignee: userId,
      status: 'Completed'
    });

    const actionItemProgress = totalActionItems > 0 
      ? Math.round((completedActionItems / totalActionItems) * 100)
      : 0;

    // Recent meetings
    const recentMeetings = await Meeting.find({
      $or: [
        { organizer: userId },
        { 'participants.user': userId }
      ],
      status: 'completed',
      'aiMinutes.generatedAt': { $exists: true }
    })
      .populate('organizer', 'name')
      .populate('participants.user', 'name')
      .sort({ date: -1 })
      .limit(5)
      .select('title date organizer participants.user aiMinutes.generatedAt');

    // Total meetings statistics
    const totalMeetings = await Meeting.countDocuments({
      $or: [
        { organizer: userId },
        { 'participants.user': userId }
      ]
    });

    const completedMeetings = await Meeting.countDocuments({
      $or: [
        { organizer: userId },
        { 'participants.user': userId }
      ],
      status: 'completed'
    });

    res.json({
      upcomingMeetingsCount,
      actionItemProgress,
      totalActionItems,
      completedActionItems,
      recentMeetings,
      totalMeetings,
      completedMeetings
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Failed to get analytics', error: error.message });
  }
};

// Get meeting statistics
exports.getMeetingStatistics = async (req, res) => {
  try {
    const userId = req.userId;

    // Meetings by status
    const meetingsByStatus = await Meeting.aggregate([
      {
        $match: {
          $or: [
            { organizer: userId },
            { 'participants.user': userId }
          ]
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Meetings by department
    const meetingsByDepartment = await Meeting.aggregate([
      {
        $match: {
          $or: [
            { organizer: userId },
            { 'participants.user': userId }
          ]
        }
      },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      meetingsByStatus,
      meetingsByDepartment
    });

  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({ message: 'Failed to get statistics', error: error.message });
  }
};
