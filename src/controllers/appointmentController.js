'use strict';

const appointmentService = require('../services/appointmentService');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

async function create(req, res, next) {
  try {
    const appointment = await appointmentService.bookAppointment({ ...req.body, patientId: req.user.id });
    return res.status(201).json(appointment);
  } catch (err) { return next(err); }
}

async function list(req, res, next) {
  try {
    const { page, limit, offset } = parsePagination(req);
    const result = await appointmentService.listAppointments({
      user: req.user, page, limit, offset,
      status: req.query.status, patientId: req.query.patientId,
    });
    return res.json(paginatedResponse(result));
  } catch (err) { return next(err); }
}

async function getOne(req, res, next) {
  try {
    const appointment = await appointmentService.getAppointment(req.params.id, req.user);
    return res.json(appointment);
  } catch (err) { return next(err); }
}

async function cancel(req, res, next) {
  try {
    const appointment = await appointmentService.cancelAppointment(req.params.id, req.user);
    return res.json(appointment);
  } catch (err) { return next(err); }
}

async function updateStatus(req, res, next) {
  try {
    const appointment = await appointmentService.updateAppointmentStatus(req.params.id, req.body.status, req.user);
    return res.json(appointment);
  } catch (err) { return next(err); }
}

module.exports = { create, list, getOne, cancel, updateStatus };