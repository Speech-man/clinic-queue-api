
const express = require('express');

const {
  checkInPatient,
  getDoctorQueue,
  callNextPatient,
  startConsultation,
  completeConsultation,
} = require('../controllers/queueController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Patient
router.patch(
  '/:appointmentId/check-in',
  protect,
  authorize('patient'),
  checkInPatient
);

// Doctor and administrator
router.get(
  '/doctor',
  protect,
  authorize('doctor', 'admin'),
  getDoctorQueue
);

router.patch(
  '/doctor/call-next',
  protect,
  authorize('doctor', 'admin'),
  callNextPatient
);

router.patch(
  '/:appointmentId/start',
  protect,
  authorize('doctor', 'admin'),
  startConsultation
);

router.patch(
  '/:appointmentId/complete',
  protect,
  authorize('doctor', 'admin'),
  completeConsultation
);

module.exports = router;
