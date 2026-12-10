'use strict';

const { validationResult } = require('express-validator');
const { ApiError } = require('../utils/errors');

function validate(req, _res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new ApiError(400, errors.array().map((e) => e.msg).join('; ')));
  }
  return next();
}

module.exports = { validate };