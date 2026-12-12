'use strict';

const { body } = require('express-validator');

const createServiceValidators = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('description').optional().isString(),
  body('durationMinutes').optional().isInt({ min: 5 }).withMessage('durationMinutes must be at least 5'),
  body('isActive').optional().isBoolean(),
];

const updateServiceValidators = [
  body('name').optional().trim().notEmpty().withMessage('name must not be empty'),
  body('description').optional().isString(),
  body('durationMinutes').optional().isInt({ min: 5 }).withMessage('durationMinutes must be at least 5'),
  body('isActive').optional().isBoolean(),
];

module.exports = { createServiceValidators, updateServiceValidators };