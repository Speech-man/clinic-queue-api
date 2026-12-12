'use strict';

const express = require('express');
const controller = require('../controllers/authController');
const { registerValidators, loginValidators } = require('../validators/authValidators');
const { validate } = require('../middleware/validate');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerValidators, validate, controller.register);
router.post('/login', loginValidators, validate, controller.login);
router.get('/me', authenticateToken, controller.me);

module.exports = router;