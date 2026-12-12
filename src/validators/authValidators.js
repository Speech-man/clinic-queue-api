'use strict';

const { body } = require('express-validator');

const registerValidators = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('email').isEmail().withMessage('a valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('password must be at least 8 characters'),
];

const loginValidators = [
  body('email').isEmail().withMessage('a valid email is required'),
  body('password').notEmpty().withMessage('password is required'),
];

module.exports = { registerValidators, loginValidators };