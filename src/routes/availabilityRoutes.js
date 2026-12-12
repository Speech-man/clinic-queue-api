'use strict';

const express = require('express');
const controller = require('../controllers/availabilityController');
const { createSlotValidators, updateSlotValidators } = require('../validators/availabilityValidators');
const { validate } = require('../middleware/validate');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', controller.list);
router.post('/', authenticateToken, requireRole('staff', 'admin'), createSlotValidators, validate, controller.create);
router.patch('/:id', authenticateToken, requireRole('staff', 'admin'), updateSlotValidators, validate, controller.update);

module.exports = router;