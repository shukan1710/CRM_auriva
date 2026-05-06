const Lead = require('../models/Lead'); 
const xlsx = require('xlsx');

/**
 * @desc    Create a new lead
 * @route   POST /api/leads
 * @access  Private
 */
const createLead = async (req, res) => {
  try {
    const { name, email, phone, company, serviceInterest, budget, status, source, notes } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Name and Phone are required.' });
    }

    if (!serviceInterest) {
      return res.status(400).json({ success: false, message: 'Service Interest is required.' });
    }

    const newLead = new Lead({ 
      name: name.trim(), 
      email: email?.trim(), 
      phone: phone.trim(), 
      company: company?.trim(), 
      serviceInterest, 
      budget: budget?.trim(), 
      status: status || 'New', 
      source: source || 'Other',
      assignedTo: req.user?._id,
      lastModifiedBy: req.user?._id,
      notes: notes || [],
      history: [{ action: 'Lead created', user: req.user?._id }]
    });

    const savedLead = await newLead.save();
    res.status(201).json({ success: true, data: savedLead });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Get all leads
 * @route   GET /api/leads
 * @access  Private
 */
const getLeads = async (req, res) => {
  try {
    const { status, search, assignedTo } = req.query;
    const query = {};

    // Filter by status
    if (status && status !== 'All') {
      query.status = status;
    }

    // Filter by assigned user
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    // Search by name, phone, company, or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const leads = await Lead.find(query)
      .populate('assignedTo', 'name email')
      .populate('lastModifiedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Get single lead by ID
 * @route   GET /api/leads/:id
 * @access  Private
 */
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('lastModifiedBy', 'name')
      .populate('history.user', 'name')
      .populate('notes.addedBy', 'name');
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ success: false, message: 'Invalid lead ID format' });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Update a lead
 * @route   PUT /api/leads/:id
 * @access  Private
 */
const updateLead = async (req, res) => {
  try {
    const existingLead = await Lead.findById(req.params.id);
    if (!existingLead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const updates = { ...req.body, lastModifiedBy: req.user?._id };
    
    // Log status change if applicable
    if (req.body.status && req.body.status !== existingLead.status) {
      updates.$push = { 
        history: { 
          action: `Status changed from ${existingLead.status} to ${req.body.status}`, 
          user: req.user?._id 
        } 
      };
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id, 
      updates, 
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email').populate('lastModifiedBy', 'name');

    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Delete a lead
 * @route   DELETE /api/leads/:id
 * @access  Private
 */
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }
    res.status(200).json({ success: true, message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Add a note to a lead
 * @route   POST /api/leads/:id/note
 * @access  Private
 */
const addLeadNote = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Note text is required' });
    }

    const lead = await Lead.findById(req.params.id);
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    lead.notes.unshift({ 
      text: text.trim(),
      addedBy: req.user?._id 
    });
    lead.lastModifiedBy = req.user?._id;
    lead.history.push({ action: 'Note added', user: req.user?._id });
    await lead.save();

    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Import leads from Excel/CSV
 * @route   POST /api/leads/import
 * @access  Private
 */
const importLeads = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = xlsx.utils.sheet_to_json(sheet, { defval: '' });

    if (rawData.length === 0) {
      return res.status(400).json({ success: false, message: 'The file is empty' });
    }

    const leadsToInsert = rawData.map(row => {
      // Normalize column headers (lowercase, remove spaces/underscores)
      const cleanRow = {};
      Object.keys(row).forEach(key => {
        cleanRow[key.toLowerCase().trim().replace(/_/g, '').replace(/\s/g, '')] = row[key];
      });

      const name = cleanRow['name'] || cleanRow['businessname'] || cleanRow['clientname'] || 'Unknown';
      const phone = cleanRow['phone'] || cleanRow['mobile'] || cleanRow['contact'];
      
      // Capture extra info in notes
      const extraDetails = [];
      if (cleanRow['address']) extraDetails.push(`Address: ${cleanRow['address']}`);
      if (cleanRow['website']) extraDetails.push(`Website: ${cleanRow['website']}`);
      if (cleanRow['notes']) extraDetails.push(`Notes: ${cleanRow['notes']}`);

      return {
        name,
        phone,
        email: cleanRow['email'] || '',
        company: cleanRow['company'] || cleanRow['businessname'] || name,
        serviceInterest: cleanRow['service'] || cleanRow['serviceinterest'] || 'Other',
        status: 'New',
        source: 'Excel Import',
        assignedTo: req.user?._id,
        notes: extraDetails.length > 0 ? [{ text: `Imported: ${extraDetails.join(' | ')}` }] : []
      };
    }).filter(l => l.phone); // Require phone number

    if (leadsToInsert.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'No leads with phone numbers found in the file.',
        totalRows: rawData.length 
      });
    }

    const result = await Lead.insertMany(leadsToInsert, { ordered: false });
    res.status(200).json({ 
      success: true, 
      count: result.length, 
      message: `Successfully imported ${result.length} leads`,
      skipped: rawData.length - result.length
    });

  } catch (error) {
    console.error('Import Error:', error.message);
    res.status(500).json({ success: false, message: 'Import failed', error: error.message });
  }
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  addLeadNote,
  importLeads
};