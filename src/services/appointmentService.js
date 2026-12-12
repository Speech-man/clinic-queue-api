'use strict';

const { sequelize, Appointment, AvailabilitySlot, ProviderProfile, Service } = require('../models');
const { notFound, conflict, forbidden, badRequest } = require('../utils/errors');
const notificationService = require('./notificationService');

const INCLUDE = [
  { association: 'patient', attributes: ['id', 'name', 'email'] },
  { association: 'provider' },
  { association: 'service' },
  { association: 'slot' },
];

function canAccess(appointment, user) {
  return user.role === 'staff' || user.role === 'admin' || appointment.patientId === user.id;
}

async function bookAppointment({ patientId, providerId, serviceId, availabilitySlotId, reasonNote }) {
  const appointment = await sequelize.transaction(async (t) => {
    const slot = await AvailabilitySlot.findByPk(availabilitySlotId, {
      transaction: t, lock: t.LOCK.UPDATE,
    });
    if (!slot) throw notFound('Availability slot not found');
    if (slot.status !== 'available') throw conflict('That time slot is no longer available');
    if (slot.providerId !== providerId) throw badRequest('Slot does not belong to that provider');
    if (slot.serviceId && slot.serviceId !== serviceId) throw badRequest('Slot does not belong to that service');
    const provider = await ProviderProfile.findByPk(providerId, { transaction: t });
    if (!provider) throw notFound('Provider not found');
    const service = await Service.findByPk(serviceId, { transaction: t });
    if (!service) throw notFound('Service not found');
    const created = await Appointment.create({
      patientId, providerId, serviceId, availabilitySlotId, status: 'booked', reasonNote: reasonNote || null,
    }, { transaction: t });
    await slot.update({ status: 'booked' }, { transaction: t });
    return created;
  });
  await notificationService.sendConfirmation(appointment.id).catch(() => {});
  return Appointment.findByPk(appointment.id, { include: INCLUDE });
}

async function listAppointments({ user, page, limit, offset, status, patientId }) {
  const where = {};
  if (status) where.status = status;
  if (user.role === 'patient') {
    where.patientId = user.id;
  } else if (patientId) {
    where.patientId = patientId;
  }
  const { rows, count } = await Appointment.findAndCountAll({
    where, limit, offset, order: [['createdAt', 'DESC']], include: INCLUDE,
  });
  return { rows, count, page, limit };
}

async function getAppointment(id, user) {
  const appointment = await Appointment.findByPk(id, { include: INCLUDE });
  if (!appointment) throw notFound('Appointment not found');
  if (!canAccess(appointment, user)) throw forbidden('You can only view your own appointments');
  return appointment;
}

async function cancelAppointment(id, user) {
  const appointment = await sequelize.transaction(async (t) => {
    const found = await Appointment.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!found) throw notFound('Appointment not found');
    if (!canAccess(found, user)) throw forbidden('You can only cancel your own appointments');
    if (found.status === 'cancelled') throw conflict('Appointment is already cancelled');
    if (found.status === 'completed') throw conflict('A completed appointment cannot be cancelled');
    await found.update({ status: 'cancelled' }, { transaction: t });
    const slot = await AvailabilitySlot.findByPk(found.availabilitySlotId, { transaction: t });
    if (slot && slot.status === 'booked') await slot.update({ status: 'available' }, { transaction: t });
    return found;
  });
  await notificationService.sendCancellation(appointment.id).catch(() => {});
  return Appointment.findByPk(appointment.id, { include: INCLUDE });
}

async function updateAppointmentStatus(id, status, user) {
  const appointment = await Appointment.findByPk(id);
  if (!appointment) throw notFound('Appointment not found');
  if (appointment.status === 'cancelled') throw conflict('A cancelled appointment cannot be updated');
  await appointment.update({ status });
  return Appointment.findByPk(appointment.id, { include: INCLUDE });
}

module.exports = { bookAppointment, listAppointments, getAppointment, cancelAppointment, updateAppointmentStatus };