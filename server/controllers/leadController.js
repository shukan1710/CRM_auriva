const Lead = require('../models/Lead'); 
const xlsx = require('xlsx');

// 1. Create Lead
const createLead = async (req, res) => {
  try {
    const { name, email, phone, company, serviceInterest, budget, status, notes } = req.body;
    if (!name || !phone) return res.status(400).json({ success: false, message: "Name and Phone are required." });

    const newLead = new Lead({ name, email, phone, company, serviceInterest, budget, status: status || 'New', notes: notes || [] });
    const savedLead = await newLead.save();
    res.status(201).json({ success: true, data: savedLead });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// 2. Get All Leads
const getLeads = async (req, res) => {
  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: leads.length, data: leads });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// 3. Get Single Lead
const getLeadById = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });
    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// 4. Update Lead
const updateLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });
    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// 5. Delete Lead
const deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });
    res.status(200).json({ success: true, message: "Lead deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// 6. Add Note
const addLeadNote = async (req, res) => {
  try {
    const { text } = req.body;
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ success: false, message: "Lead not found" });

    lead.notes.unshift({ text }); 
    await lead.save();
    res.status(200).json({ success: true, data: lead });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// 7. Import Leads (SMART IMPORT)
const importLeads = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" });

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = xlsx.utils.sheet_to_json(sheet, { defval: "" });

    const leadsToInsert = rawData.map(row => {
      const cleanRow = {};
      Object.keys(row).forEach(key => {
        cleanRow[key.toLowerCase().trim().replace(/_/g, '').replace(/\s/g, '')] = row[key];
      });

      const name = cleanRow['name'] || cleanRow['businessname'] || cleanRow['clientname'] || 'Unknown';
      const phone = cleanRow['phone'] || cleanRow['mobile'] || cleanRow['contact'];
      
      // Save extra info to notes
      const extraDetails = [];
      if (cleanRow['address']) extraDetails.push(`Address: ${cleanRow['address']}`);
      if (cleanRow['website']) extraDetails.push(`Website: ${cleanRow['website']}`);

      return {
        name,
        phone,
        email: cleanRow['email'] || '',
        company: cleanRow['company'] || cleanRow['businessname'] || name,
        serviceInterest: 'Web Development',
        status: 'New',
        notes: extraDetails.length > 0 ? [{ text: `Imported: ${extraDetails.join(', ')}` }] : []
      };
    }).filter(l => l.phone); // Require Phone

    if (leadsToInsert.length === 0) return res.status(400).json({ success: false, message: "No leads with phone numbers found." });

    await Lead.insertMany(leadsToInsert);
    res.status(200).json({ success: true, count: leadsToInsert.length, message: `Imported ${leadsToInsert.length} leads` });

  } catch (error) {
    console.error("Import Error:", error);
    res.status(500).json({ success: false, message: "Import failed", error: error.message });
  }
};

// --- THIS IS WHERE YOUR ERROR IS COMING FROM ---
// You must export ALL functions here.
module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLead,
  deleteLead,
  addLeadNote,
  importLeads // <--- IF THIS IS MISSING, IT CRASHES
};