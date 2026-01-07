const mongoose = require('mongoose');

const activitySchema = mongoose.Schema({
  // Which lead is this about?
  lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: true },
  
  // Who did the activity?
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // What did they do?
  type: { 
    type: String, 
    enum: ['Call', 'WhatsApp', 'Email', 'Meeting', 'Note'],
    required: true 
  },
  
  // Details (e.g. "Customer didn't pick up" or "Sent quote PDF")
  summary: { type: String, required: true },

  // When did it happen?
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Activity', activitySchema);