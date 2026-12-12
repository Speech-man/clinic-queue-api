'use strict';

const { body } = require('express-validator');

const askValidators = [
  body('question').trim().notEmpty().withMessage('question is required')
    .isLength({ max: 500 }).withMessage('question must be 500 characters or fewer'),
];

module.exports = { askValidators };