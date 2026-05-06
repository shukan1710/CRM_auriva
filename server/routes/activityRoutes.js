const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { addActivity, getActivities } = require('../controllers/activityController');

// All activity routes require authentication
router.use(protect);

router.post('/', addActivity);
router.get('/:leadId', getActivities);

module.exports = router;