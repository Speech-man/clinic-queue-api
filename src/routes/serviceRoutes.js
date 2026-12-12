'use strict';

const express = require('express');
const controller = require('../controllers/serviceController');
const { createServiceValidators, updateServiceValidators } = require('../validators/serviceValidators');
const { validate } = require('../middleware/validate');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', controller.list);
router.post('/', authenticateToken, requireRole('staff', 'admin'), createServiceValidators, validate, controller.create);
router.patch('/:id', authenticateToken, requireRole('staff', 'admin'), updateServiceValidators, validate, controller.update);

module.exports = router;