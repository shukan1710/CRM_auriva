const Activity = require('../models/Activity');
const Lead = require('../models/Lead');

// @desc    Add a new log (Call, Note, Email)
// @route   POST /api/activities
const addActivity = async (req, res) => {
  try {
    const { leadId, type, summary } = req.body;

    // 1. Create the Activity Log
    const activity = await Activity.create({
      lead: leadId,
      type,
      summary,
      date: new Date()
    });

    // 2. MAGIC STEP: Auto-update the Lead's "Next Follow Up"
    // If we just called them, we probably need to follow up in 2 days.
    const followUpDate = new Date();
    followUpDate.setDate(followUpDate.getDate() + 2); // Add 2 days

    await Lead.findByIdAndUpdate(leadId, {
      nextFollowUp: followUpDate,
      status: 'Contacted' // Auto-move status if it was 'New'
    });

    res.status(201).json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logs for a specific lead
// @route   GET /api/activities/:leadId
const getActivities = async (req, res) => {
  try {
    const activities = await Activity.find({ lead: req.params.leadId }).sort({ date: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addActivity, getActivities };