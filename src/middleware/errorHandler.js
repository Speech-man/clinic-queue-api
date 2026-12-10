'use strict';

const { ApiError } = require('../utils/errors');

function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err && err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'A record with that value already exists' });
  }
  if (err && err.name === 'SequelizeValidationError') {
    return res.status(400).json({ error: err.errors.map((e) => e.message).join('; ') });
  }
  if (err && err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({ error: 'A referenced record does not exist' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}

function notFoundHandler(_req, res) {
  return res.status(404).json({ error: 'Route not found' });
}

module.exports = { errorHandler, notFoundHandler };