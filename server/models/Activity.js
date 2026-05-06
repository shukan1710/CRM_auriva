const mongoose = require('mongoose');

const activitySchema = mongoose.Schema({
  // Which lead is this about?
  lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
  
  // Who performed the activity?
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // Activity type
  type: { 
    type: String, 
    enum: ['Call', 'WhatsApp', 'Email', 'Meeting', 'Note'],
    required: true 
  },
  
  // Activity details
  summary: { type: String, required: [true, 'Activity summary is required'], trim: true },

  // When did it happen?
  date: { type: Date, default: Date.now }
});

// Index for faster queries
activitySchema.index({ lead: 1, date: -1 });

module.exports = mongoose.model('Activity', activitySchema);