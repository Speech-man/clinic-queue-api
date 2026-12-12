
const express = require('express');
const { askClinicFAQ } = require('../controllers/faqController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Only authenticated administrators can use the AI FAQ.
router.post('/ask', protect, authorize('admin'), askClinicFAQ);

module.exports = router;
