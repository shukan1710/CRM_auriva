const mongoose = require('mongoose');

const leadSchema = mongoose.Schema({
  // Contact Details
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  company: { type: String },

  // Business Details
  serviceInterest: { 
    type: String, 
    required: true,
    enum: ['Web Development', 'App Development', 'UI/UX Design', 'Digital Marketing', 'Other'] 
  },
  budget: { type: String }, // e.g., "50k-1L"

  // Pipeline Logic
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost'],
    default: 'New'
  },
  
  // Who is handling this?
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

  // The "Nudge" System
  nextFollowUp: { type: Date, default: Date.now }, 

}, { timestamps: true }); // Automatically adds createdAt and updatedAt

module.exports = mongoose.model('Lead', leadSchema);