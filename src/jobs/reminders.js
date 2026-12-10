'use strict';

const cron = require('node-cron');
const { Op } = require('sequelize');
const { Appointment, NotificationLog } = require('../models');
const notificationService = require('../services/notificationService');

async function sendDueReminders(now = new Date()) {
  const inTwoHours = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const appointments = await Appointment.findAll({
    where: { status: 'booked' },
    include: [{ association: 'slot', where: { startAt: { [Op.between]: [now, inTwoHours] } } }],
  });

  const results = [];
  for (const appt of appointments) {
    const already = await NotificationLog.findOne({
      where: { appointmentId: appt.id, type: 'reminder', status: 'sent' },
    });
    if (already) continue;
    const result = await notificationService.sendReminder(appt.id).catch((err) => ({ ok: false, error: err.message }));
    results.push({ appointmentId: appt.id, ok: result.ok });
  }
  return results;
}

function startReminderJob() {
  cron.schedule('*/30 * * * *', () => {
    sendDueReminders().catch((err) => console.error('Reminder job failed:', err.message));
  });
  return true;
}

module.exports = { sendDueReminders, startReminderJob };