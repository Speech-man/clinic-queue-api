'use strict';

const { Op } = require('sequelize');
const { AvailabilitySlot, ProviderProfile, Service } = require('../models');
const { notFound, badRequest } = require('../utils/errors');

async function listSlots({ page, limit, offset, providerId, serviceId, status, date }) {
  const where = {};
  if (providerId) where.providerId = providerId;
  if (serviceId) where.serviceId = serviceId;
  if (status) where.status = status;
  if (date) {
    const start = new Date(`${date}T00:00:00.000Z`);
    const end = new Date(`${date}T23:59:59.999Z`);
    where.startAt = { [Op.between]: [start, end] };
  }
  const { rows, count } = await AvailabilitySlot.findAndCountAll({
    where, limit, offset, order: [['startAt', 'ASC']],
    include: [{ association: 'provider' }, { association: 'service' }],
  });
  return { rows, count, page, limit };
}

async function createSlot(data) {
  const provider = await ProviderProfile.findByPk(data.providerId);
  if (!provider) throw notFound('Provider not found');
  if (data.serviceId) {
    const service = await Service.findByPk(data.serviceId);
    if (!service) throw notFound('Service not found');
  }
  if (new Date(data.endAt) <= new Date(data.startAt)) throw badRequest('endAt must be after startAt');
  return AvailabilitySlot.create(data);
}

async function updateSlot(id, data) {
  const slot = await AvailabilitySlot.findByPk(id);
  if (!slot) throw notFound('Availability slot not found');
  if (data.status === 'booked' && slot.status !== 'booked') throw badRequest('A slot cannot be set to booked directly, book it through an appointment');
  await slot.update(data);
  return slot;
}

module.exports = { listSlots, createSlot, updateSlot };