'use strict';

const { body } = require('express-validator');

const createAppointmentValidators = [
  body('providerId').isInt({ min: 1 }).withMessage('providerId is required'),
  body('serviceId').isInt({ min: 1 }).withMessage('serviceId is required'),
  body('availabilitySlotId').isInt({ min: 1 }).withMessage('availabilitySlotId is required'),
  body('reasonNote').optional().isString().isLength({ max: 500 }),
];

const updateAppointmentStatusValidators = [
  body('status').isIn(['booked', 'cancelled', 'completed']).withMessage('status must be booked, cancelled or completed'),
];

module.exports = { createAppointmentValidators, updateAppointmentStatusValidators };