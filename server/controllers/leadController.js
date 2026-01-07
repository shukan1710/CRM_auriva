const Lead = require('../models/Lead');

// @desc    Create a new Lead
// @route   POST /api/leads
// @access  Private
const createLead = async (req, res) => {
  try {
    const { name, phone, email, company, serviceInterest, budget, assignedTo } = req.body;

    // Basic Validation
    if (!name || !phone || !serviceInterest) {
      return res.status(400).json({ message: 'Please fill in Name, Phone, and Service Interest' });
    }

    const lead = await Lead.create({
      name,
      phone,
      email,
      company,
      serviceInterest,
      budget,
      assignedTo, // We will eventually grab this from the logged-in user
      status: 'New', // Always starts as New
      nextFollowUp: new Date() // Sets "Call Today" by default
    });

    res.status(201).json(lead);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get All Leads (For Admin or Dashboard)
// @route   GET /api/leads
// @access  Private
const getLeads = async (req, res) => {
  try {
    // Logic: If we send ?status=New, it filters. If not, it gets everything.
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }
    // We sort by 'nextFollowUp' so urgent calls appear first
    const leads = await Lead.find(filter).sort({ nextFollowUp: 1 }).populate('assignedTo', 'name');
    
    res.json(leads);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update Lead (Status or Notes)
// @route   PUT /api/leads/:id
// @access  Private
const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (lead) {
      // Update fields if they exist in the request
      lead.name = req.body.name || lead.name;
      lead.phone = req.body.phone || lead.phone;
      lead.status = req.body.status || lead.status;
      lead.nextFollowUp = req.body.nextFollowUp || lead.nextFollowUp;

      const updatedLead = await lead.save();
      res.json(updatedLead);
    } else {
      res.status(404).json({ message: 'Lead not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Single Lead Details
// @route   GET /api/leads/:id
// @access  Private
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if(lead) {
        res.json(lead);
    } else {
        res.status(404).json({ message: 'Lead not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createLead,
  getLeads,
  updateLead,
  getLeadById
};