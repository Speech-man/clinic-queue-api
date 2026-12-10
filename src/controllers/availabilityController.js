'use strict';

const availabilityService = require('../services/availabilityService');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

async function list(req, res, next) {
  try {
    const { page, limit, offset } = parsePagination(req);
    const result = await availabilityService.listSlots({
      page, limit, offset,
      providerId: req.query.providerId, serviceId: req.query.serviceId,
      status: req.query.status, date: req.query.date,
    });
    return res.json(paginatedResponse(result));
  } catch (err) { return next(err); }
}

async function create(req, res, next) {
  try {
    const slot = await availabilityService.createSlot(req.body);
    return res.status(201).json(slot);
  } catch (err) { return next(err); }
}

async function update(req, res, next) {
  try {
    const slot = await availabilityService.updateSlot(req.params.id, req.body);
    return res.json(slot);
  } catch (err) { return next(err); }
}

module.exports = { list, create, update };