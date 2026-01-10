const express = require('express');
const router = express.Router();
const multer = require('multer');

// Configure Multer (Store file in memory temporarily)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const { 
  createLead, 
  getLeads, 
  getLeadById, 
  updateLead, 
  deleteLead,
  addLeadNote,
  importLeads // <--- Import the new controller
} = require('../controllers/leadController');

// Standard Routes
router.post('/', createLead);
router.get('/', getLeads);
router.get('/:id', getLeadById);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);
router.post('/:id/note', addLeadNote);

// The Import Route (Expects a file field named 'file')
router.post('/import', upload.single('file'), importLeads);

module.exports = router;