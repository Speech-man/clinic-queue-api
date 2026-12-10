'use strict';

const queueService = require('../services/queueService');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

async function list(req, res, next) {
  try {
    const { page, limit, offset } = parsePagination(req);
    const result = await queueService.listQueue({
      page, limit, offset, date: req.query.date, status: req.query.status,
    });
    return res.json(paginatedResponse(result));
  } catch (err) { return next(err); }
}

async function create(req, res, next) {
  try {
    const entry = await queueService.createQueueEntry(req.body);
    return res.status(201).json(entry);
  } catch (err) { return next(err); }
}

async function updateStatus(req, res, next) {
  try {
    const entry = await queueService.updateQueueStatus(req.params.id, req.body.status);
    return res.json(entry);
  } catch (err) { return next(err); }
}

module.exports = { list, create, updateStatus };