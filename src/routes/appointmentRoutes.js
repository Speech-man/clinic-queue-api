
const express = require('express');

const {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
} = require('../controllers/appointmentController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Patient appointment routes
router.post('/', protect, authorize('patient'), createAppointment);
router.get('/my-appointments', protect, authorize('patient'), getMyAppointments);
router.patch('/:id/cancel', protect, authorize('patient'), cancelAppointment);

module.exports = router;
