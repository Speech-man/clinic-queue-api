'use strict';

const { Appointment, NotificationLog } = require('../models');
const { sendEmail } = require('../adapters/email');

async function loadAppointment(appointmentId) {
  return Appointment.findByPk(appointmentId, {
    include: [
      { association: 'patient' },
      { association: 'service' },
      { association: 'slot' },
      { association: 'provider' },
    ],
  });
}

function appointmentSummary(appt) {
  const when = appt.slot ? new Date(appt.slot.startAt).toLocaleString() : 'the scheduled time';
  const service = appt.service ? appt.service.name : 'your appointment';
  return { when, service };
}

async function recordAndSend({ appointmentId, type, recipient, subject, text }) {
  if (!recipient) {
    await NotificationLog.create({ appointmentId, recipient: '', type, status: 'failed', errorSummary: 'No recipient email' });
    return { ok: false, error: 'No recipient email' };
  }
  const result = await sendEmail({ to: recipient, subject, text });
  await NotificationLog.create({
    appointmentId, recipient, type,
    status: result.ok ? 'sent' : 'failed',
    providerMessageId: result.providerMessageId || null,
    errorSummary: result.ok ? null : result.error,
    sentAt: result.ok ? new Date() : null,
  });
  return result;
}

async function sendConfirmation(appointmentId) {
  const appt = await loadAppointment(appointmentId);
  if (!appt || !appt.patient) return { ok: false, error: 'Appointment or patient not found' };
  const { when, service } = appointmentSummary(appt);
  return recordAndSend({
    appointmentId, type: 'confirmation', recipient: appt.patient.email,
    subject: `Appointment confirmed - ${service}`,
    text: `Hello ${appt.patient.name},\n\nYour ${service} appointment is confirmed for ${when}.\n\nPlease arrive a few minutes early. To cancel, use the clinic system at least 2 hours before the scheduled time.\n\nThis is a fictional demo clinic.`,
  });
}

async function sendCancellation(appointmentId) {
  const appt = await loadAppointment(appointmentId);
  if (!appt || !appt.patient) return { ok: false, error: 'Appointment or patient not found' };
  const { when, service } = appointmentSummary(appt);
  return recordAndSend({
    appointmentId, type: 'cancellation', recipient: appt.patient.email,
    subject: `Appointment cancelled - ${service}`,
    text: `Hello ${appt.patient.name},\n\nYour ${service} appointment scheduled for ${when} has been cancelled.\n\nYou can book a new appointment at any time.\n\nThis is a fictional demo clinic.`,
  });
}

async function sendReminder(appointmentId) {
  const appt = await loadAppointment(appointmentId);
  if (!appt || !appt.patient) return { ok: false, error: 'Appointment or patient not found' };
  const { when, service } = appointmentSummary(appt);
  return recordAndSend({
    appointmentId, type: 'reminder', recipient: appt.patient.email,
    subject: `Reminder - ${service} on ${when}`,
    text: `Hello ${appt.patient.name},\n\nThis is a reminder of your ${service} appointment on ${when}.\n\nPlease arrive a few minutes early.\n\nThis is a fictional demo clinic.`,
  });
}

module.exports = { sendConfirmation, sendCancellation, sendReminder };