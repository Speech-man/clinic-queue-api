'use strict';

const express = require('express');
const controller = require('../controllers/assistantController');
const { askValidators } = require('../validators/assistantValidators');
const { validate } = require('../middleware/validate');

const router = express.Router();

router.post('/ask', askValidators, validate, controller.ask);

module.exports = router;