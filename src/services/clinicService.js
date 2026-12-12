'use strict';

const { Service } = require('../models');
const { notFound } = require('../utils/errors');

async function listServices({ page, limit, offset, isActive }) {
  const where = {};
  if (isActive !== undefined) where.isActive = isActive === 'true' || isActive === true;
  const { rows, count } = await Service.findAndCountAll({ where, limit, offset, order: [['name', 'ASC']] });
  return { rows, count, page, limit };
}

async function createService(data, userId) {
  return Service.create({ ...data, createdBy: userId });
}

async function updateService(id, data) {
  const service = await Service.findByPk(id);
  if (!service) throw notFound('Service not found');
  await service.update(data);
  return service;
}

module.exports = { listServices, createService, updateService };