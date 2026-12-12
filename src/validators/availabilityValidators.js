'use strict';

const { body } = require('express-validator');

const createSlotValidators = [
  body('providerId').isInt({ min: 1 }).withMessage('providerId is required'),
  body('serviceId').optional().isInt({ min: 1 }),
  body('startAt').isISO8601().withMessage('startAt must be a valid date/time'),
  body('endAt').isISO8601().withMessage('endAt must be a valid date/time'),
];

const updateSlotValidators = [
  body('serviceId').optional().isInt({ min: 1 }),
  body('startAt').optional().isISO8601(),
  body('endAt').optional().isISO8601(),
  body('status').optional().isIn(['available', 'booked', 'cancelled']),
];

module.exports = { createSlotValidators, updateSlotValidators };