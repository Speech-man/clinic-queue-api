
const express = require('express');

const {
  getDoctors,
  getDoctorById,
  createDoctor,
} = require('../controllers/doctorController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/', getDoctors);
router.get('/:id', getDoctorById);

// Admin-only route
router.post('/', protect, authorize('admin'), createDoctor);

module.exports = router;
