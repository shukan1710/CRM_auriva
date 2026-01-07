// server/controllers/leadController.js
const Lead = require('../models/Lead'); 

// @desc    Create a new lead
// @route   POST /api/leads
const createLead = async (req, res) => {
  try {
    // Note: We use the new schema fields here (serviceInterest, budget, etc)
    const { name, email, phone, company, serviceInterest, budget, status, notes } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: "Please provide name and phone." });
    }

    const newLead = new Lead({
      name,
      email,
      phone,
      company,
      serviceInterest,
      budget,
      status: status || 'New',
      notes: notes || [] 
    });

    const savedLead = await newLead.save();
    res.status(201).json({ success: true, data: savedLead });

  } catch (error) {
    console.error("Error creating lead:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Get all leads
// @route   GET /api/leads
const getLeads = async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Get single lead by ID
// @route   GET /api/leads/:id
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }
    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Update lead
// @route   PUT /api/leads/:id
const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }
    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }
    res.status(200).json({ success: true, message: "Lead deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// --- THIS WAS MISSING IN YOUR FILE ---
// @desc    Add a note to a lead
// @route   POST /api/leads/:id/note
const addLeadNote = async (req, res) => {
  try {
    const { text } = req.body;
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ success: false, message: "Lead not found" });
    }

    // Add new note to the beginning of the array (newest first)
    // We assume the schema has `notes: [{ text: String, date: Date }]`
    lead.notes.unshift({ text }); 
    
    await lead.save();
    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  addLeadNote // Now this will work because the function is defined above
};