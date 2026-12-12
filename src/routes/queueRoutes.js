'use strict';

const express = require('express');
const controller = require('../controllers/queueController');
const { createQueueValidators, updateQueueStatusValidators } = require('../validators/queueValidators');
const { validate } = require('../middleware/validate');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.get('/', controller.list);
router.post('/', requireRole('staff', 'admin'), createQueueValidators, validate, controller.create);
router.patch('/:id/status', requireRole('staff', 'admin'), updateQueueStatusValidators, validate, controller.updateStatus);

module.exports = router;