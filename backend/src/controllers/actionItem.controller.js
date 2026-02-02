const ActionItem = require('../models/ActionItem.model');
const Meeting = require('../models/Meeting.model');

// Get all action items
exports.getAllActionItems = async (req, res) => {
  try {
    const { status, assignee, meeting } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    // If assignee query, otherwise get items assigned to current user
    if (assignee) {
      query.assignee = assignee;
    } else {
      query.assignee = req.userId;
    }

    if (meeting) {
      query.meeting = meeting;
    }

    const actionItems = await ActionItem.find(query)
      .populate('assignee', 'name email role')
      .populate('assignedBy', 'name email')
      .populate('meeting', 'title date')
      .sort({ deadline: 1 });

    res.json({ actionItems });

  } catch (error) {
    console.error('Get action items error:', error);
    res.status(500).json({ message: 'Failed to get action items', error: error.message });
  }
};

// Get single action item
exports.getActionItem = async (req, res) => {
  try {
    const actionItem = await ActionItem.findById(req.params.id)
      .populate('assignee', 'name email role department')
      .populate('assignedBy', 'name email role')
      .populate('meeting', 'title date time department');

    if (!actionItem) {
      return res.status(404).json({ message: 'Action item not found' });
    }

    res.json({ actionItem });

  } catch (error) {
    console.error('Get action item error:', error);
    res.status(500).json({ message: 'Failed to get action item', error: error.message });
  }
};

// Create action item
exports.createActionItem = async (req, res) => {
  try {
    const {
      title,
      description,
      meeting,
      assignee,
      deadline,
      priority
    } = req.body;

    const actionItem = new ActionItem({
      title,
      description,
      meeting,
      assignee,
      assignedBy: req.userId,
      deadline,
      priority
    });

    await actionItem.save();

    await actionItem.populate('assignee', 'name email role');
    await actionItem.populate('assignedBy', 'name email');
    await actionItem.populate('meeting', 'title date');

    res.status(201).json({
      message: 'Action item created successfully',
      actionItem
    });

  } catch (error) {
    console.error('Create action item error:', error);
    res.status(500).json({ message: 'Failed to create action item', error: error.message });
  }
};

// Update action item
exports.updateActionItem = async (req, res) => {
  try {
    const actionItem = await ActionItem.findById(req.params.id);

    if (!actionItem) {
      return res.status(404).json({ message: 'Action item not found' });
    }

    const updates = req.body;

    // If status is being updated to completed, set completedAt
    if (updates.status === 'Completed' && actionItem.status !== 'Completed') {
      updates.completedAt = new Date();
    }

    Object.keys(updates).forEach(key => {
      actionItem[key] = updates[key];
    });

    await actionItem.save();

    await actionItem.populate('assignee', 'name email role');
    await actionItem.populate('assignedBy', 'name email');
    await actionItem.populate('meeting', 'title date');

    res.json({
      message: 'Action item updated successfully',
      actionItem
    });

  } catch (error) {
    console.error('Update action item error:', error);
    res.status(500).json({ message: 'Failed to update action item', error: error.message });
  }
};

// Delete action item
exports.deleteActionItem = async (req, res) => {
  try {
    const actionItem = await ActionItem.findById(req.params.id);

    if (!actionItem) {
      return res.status(404).json({ message: 'Action item not found' });
    }

    await actionItem.deleteOne();

    res.json({ message: 'Action item deleted successfully' });

  } catch (error) {
    console.error('Delete action item error:', error);
    res.status(500).json({ message: 'Failed to delete action item', error: error.message });
  }
};

// Get action items by meeting
exports.getActionItemsByMeeting = async (req, res) => {
  try {
    const actionItems = await ActionItem.find({ meeting: req.params.meetingId })
      .populate('assignee', 'name email role avatar')
      .populate('assignedBy', 'name email')
      .sort({ deadline: 1 });

    res.json({ actionItems });

  } catch (error) {
    console.error('Get meeting action items error:', error);
    res.status(500).json({ message: 'Failed to get action items', error: error.message });
  }
};
