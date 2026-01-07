const express = require('express');
const router = express.Router();
const { addActivity, getActivities } = require('../controllers/activityController');

router.post('/', addActivity);
router.get('/:leadId', getActivities);

// 👇 THIS LINE IS CRITICAL. IF MISSING, SERVER CRASHES.
module.exports = router;