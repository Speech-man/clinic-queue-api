'use strict';

const clinicService = require('../services/clinicService');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

async function list(req, res, next) {
  try {
    const { page, limit, offset } = parsePagination(req);
    const result = await clinicService.listServices({ page, limit, offset, isActive: req.query.isActive });
    return res.json(paginatedResponse(result));
  } catch (err) { return next(err); }
}

async function create(req, res, next) {
  try {
    const service = await clinicService.createService(req.body, req.user.id);
    return res.status(201).json(service);
  } catch (err) { return next(err); }
}

async function update(req, res, next) {
  try {
    const service = await clinicService.updateService(req.params.id, req.body);
    return res.json(service);
  } catch (err) { return next(err); }
}

module.exports = { list, create, update };