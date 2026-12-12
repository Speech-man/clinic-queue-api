'use strict';

const { sequelize, QueueEntry, Appointment } = require('../models');
const { notFound, conflict, badRequest } = require('../utils/errors');

const ALLOWED_TRANSITIONS = {
  waiting: ['called', 'skipped', 'cancelled'],
  called: ['in_service', 'skipped', 'cancelled'],
  in_service: ['completed', 'cancelled'],
  completed: [],
  skipped: [],
  cancelled: [],
};

const INCLUDE = [{
  association: 'appointment',
  include: [
    { association: 'patient', attributes: ['id', 'name', 'email'] },
    { association: 'service' },
    { association: 'slot' },
  ],
}];

async function listQueue({ page, limit, offset, date, status }) {
  const where = {};
  if (date) where.queueDate = date;
  if (status) where.status = status;
  const { rows, count } = await QueueEntry.findAndCountAll({
    where, limit, offset, order: [['queueDate', 'ASC'], ['queueNumber', 'ASC']], include: INCLUDE,
  });
  return { rows, count, page, limit };
}

async function createQueueEntry({ appointmentId, queueDate }) {
  const appointment = await Appointment.findByPk(appointmentId, { include: [{ association: 'slot' }] });
  if (!appointment) throw notFound('Appointment not found');
  if (appointment.status !== 'booked') throw badRequest('Only a booked appointment can join the queue');
  const existing = await QueueEntry.findOne({ where: { appointmentId } });
  if (existing) throw conflict('That appointment already has a queue entry');
  const date = queueDate || (appointment.slot
    ? new Date(appointment.slot.startAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10));
  return sequelize.transaction(async (t) => {
    const max = await QueueEntry.max('queueNumber', { where: { queueDate: date }, transaction: t });
    const queueNumber = (max || 0) + 1;
    return QueueEntry.create({ appointmentId, queueDate: date, queueNumber, status: 'waiting' }, { transaction: t });
  });
}

async function updateQueueStatus(id, status) {
  const entry = await QueueEntry.findByPk(id);
  if (!entry) throw notFound('Queue entry not found');
  const allowed = ALLOWED_TRANSITIONS[entry.status] || [];
  if (!allowed.includes(status)) {
    throw badRequest(`Cannot move a queue entry from ${entry.status} to ${status}`);
  }
  const updates = { status };
  const now = new Date();
  if (status === 'called') updates.calledAt = now;
  if (status === 'in_service') updates.startedAt = now;
  if (status === 'completed') updates.completedAt = now;
  await entry.update(updates);
  return QueueEntry.findByPk(id, { include: INCLUDE });
}

module.exports = { listQueue, createQueueEntry, updateQueueStatus, ALLOWED_TRANSITIONS };