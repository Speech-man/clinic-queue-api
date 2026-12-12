'use strict';

const express = require('express');
const controller = require('../controllers/appointmentController');
const { createAppointmentValidators, updateAppointmentStatusValidators } = require('../validators/appointmentValidators');
const { validate } = require('../middleware/validate');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

router.post('/', createAppointmentValidators, validate, controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.patch('/:id/cancel', controller.cancel);
router.patch('/:id/status', requireRole('staff', 'admin'), updateAppointmentStatusValidators, validate, controller.updateStatus);

module.exports = router;