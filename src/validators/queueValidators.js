'use strict';

const { body } = require('express-validator');

const createQueueValidators = [
  body('appointmentId').isInt({ min: 1 }).withMessage('appointmentId is required'),
  body('queueDate').optional().isISO8601().withMessage('queueDate must be a valid date'),
];

const updateQueueStatusValidators = [
  body('status').isIn(['waiting', 'called', 'in_service', 'completed', 'skipped', 'cancelled'])
    .withMessage('status is not a valid queue status'),
];

module.exports = { createQueueValidators, updateQueueStatusValidators };