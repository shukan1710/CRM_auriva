const Activity = require('../models/Activity');
const Lead = require('../models/Lead');

/**
 * @desc    Add a new activity log
 * @route   POST /api/activities
 * @access  Private
 */
const addActivity = async (req, res) => {
  try {
    const { leadId, type, summary } = req.body;

    if (!leadId || !type || !summary) {
      return res.status(400).json({ message: 'Lead ID, type, and summary are required' });
    }

    // Verify lead exists
    const lead = await Lead.findById(leadId);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    // Create the activity log
    const activity = await Activity.create({
      lead: leadId,
      performedBy: req.user?._id,
      type,
      summary: summary.trim(),
      date: new Date()
    });

    // Auto-set follow-up based on activity type
    const followUpDays = {
      'Call': 2,
      'WhatsApp': 1,
      'Email': 3,
      'Meeting': 5,
      'Note': 0  // Notes don't auto-set follow-up
    };

    const updates = {};
    const days = followUpDays[type] || 2;
    
    if (days > 0) {
      const followUpDate = new Date();
      followUpDate.setDate(followUpDate.getDate() + days);
      updates.nextFollowUp = followUpDate;
    }

    // Auto-advance status from 'New' to 'Contacted'
    if (lead.status === 'New' && type !== 'Note') {
      updates.status = 'Contacted';
    }

    if (Object.keys(updates).length > 0) {
      await Lead.findByIdAndUpdate(leadId, updates);
    }

    // Populate the activity for response
    const populatedActivity = await Activity.findById(activity._id)
      .populate('performedBy', 'name');

    res.status(201).json(populatedActivity);
  } catch (error) {
    console.error('Activity Error:', error.message);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get activities for a specific lead
 * @route   GET /api/activities/:leadId
 * @access  Private
 */
const getActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ lead: req.params.leadId })
      .populate('performedBy', 'name')
      .sort({ date: -1 });

    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addActivity, getActivities };