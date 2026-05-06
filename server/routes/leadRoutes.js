const express = require('express');
const router = express.Router();
const multer = require('multer');
const { protect } = require('../middleware/authMiddleware');

// Configure Multer (in-memory storage for Excel files)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only .xlsx, .xls, and .csv files are allowed'), false);
    }
  }
});

const { 
  createLead, 
  getLeads, 
  getLeadById, 
  updateLead, 
  deleteLead,
  addLeadNote,
  importLeads
} = require('../controllers/leadController');

// All lead routes require authentication
router.use(protect);

// ⚠️ IMPORTANT: Static routes MUST come before parameterized routes
router.post('/import', upload.single('file'), importLeads);

// Standard CRUD Routes
router.post('/', createLead);
router.get('/', getLeads);
router.get('/:id', getLeadById);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);
router.post('/:id/note', addLeadNote);

module.exports = router;