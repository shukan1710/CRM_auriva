const mongoose = require('mongoose');

const leadSchema = mongoose.Schema({
  // --- Contact Details ---
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  company: { type: String }, // New: Corporate tracking

  // --- Business Potential ---
  serviceInterest: { 
    type: String, 
    required: true, // IMPORTANT: Frontend MUST send this now
    enum: ['Web Development', 'App Development', 'UI/UX Design', 'Digital Marketing', 'Consulting', 'Other'] 
  },
  budget: { type: String }, // e.g. "50k-1L"

  // --- Pipeline Status ---
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost'],
    default: 'New'
  },

  // --- The "Brain" (History & Nudges) ---
  nextFollowUp: { type: Date }, 
  notes: [
    {
      text: String,
      date: { type: Date, default: Date.now }
    }
  ],

}, { timestamps: true });

module.exports = mongoose.model('Lead', leadSchema);