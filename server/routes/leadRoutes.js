const express = require('express');
const router = express.Router();
const { 
  createLead, 
  getLeads, 
  getLeadById, 
  updateLead, 
  deleteLead,
  addLeadNote // <--- Make sure this is imported
} = require('../controllers/leadController');

// Standard Routes
router.post('/', createLead);
router.get('/', getLeads);
router.get('/:id', getLeadById);
router.put('/:id', updateLead); // <--- This handles Reminders/Status updates
router.delete('/:id', deleteLead);

// The "Note" Route (This was likely missing!)
router.post('/:id/note', addLeadNote); 

module.exports = router;