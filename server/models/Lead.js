const mongoose = require('mongoose');

const leadSchema = mongoose.Schema({
  // ─── Contact Details ───
  name: { type: String, required: [true, 'Lead name is required'], trim: true },
  phone: { type: String, required: [true, 'Phone number is required'], trim: true },
  email: { type: String, trim: true, lowercase: true },
  company: { type: String, trim: true },

  // ─── Business Potential ───
  serviceInterest: { 
    type: String, 
    required: [true, 'Service interest is required'],
    enum: ['Web Development', 'App Development', 'UI/UX Design', 'Digital Marketing', 'Consulting', 'Other'] 
  },
  budget: { type: String, trim: true },

  // ─── Pipeline Status ───
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost'],
    default: 'New'
  },

  // ─── Lead Source ───
  source: {
    type: String,
    enum: ['Website', 'Referral', 'Social Media', 'Cold Call', 'Excel Import', 'Other'],
    default: 'Other'
  },

  // ─── Assignment & Tracking ───
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastModifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // ─── Follow-up & Notes ───
  nextFollowUp: { type: Date }, 
  notes: [
    {
      text: { type: String, required: true },
      addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      date: { type: Date, default: Date.now }
    }
  ],

  // ─── History (Simple Audit Log) ───
  history: [
    {
      action: { type: String }, // e.g. "Status changed to Contacted"
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      date: { type: Date, default: Date.now }
    }
  ]

}, { timestamps: true });

// Index for faster queries
leadSchema.index({ status: 1 });
leadSchema.index({ assignedTo: 1 });
leadSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Lead', leadSchema);