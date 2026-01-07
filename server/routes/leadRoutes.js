
const express = require('express');
const router = express.Router();
const { 
    createLead, 
    getLeads, 
    updateLead, 
    getLeadById 
} = require('../controllers/leadController');

// The '/' actually means '/api/leads' because of how we will link it in server.js
router.route('/')
    .post(createLead)   // Create new
    .get(getLeads);     // Get list

router.route('/:id')
    .put(updateLead)    // Update status
    .get(getLeadById);  // Get details

module.exports = router;