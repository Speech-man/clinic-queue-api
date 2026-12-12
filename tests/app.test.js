'use strict';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

jest.mock('../src/services/notificationService', () => ({
  sendConfirmation: jest.fn().mockResolvedValue({ ok: true }),
  sendCancellation: jest.fn().mockResolvedValue({ ok: true }),
  sendReminder: jest.fn().mockResolvedValue({ ok: true }),
}));

const request = require('supertest');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const { sequelize, User, Service, ProviderProfile, AvailabilitySlot, ClinicInfo } = require('../src/models');

describe('Healthcare Appointment and Queue Management API', () => {
  let patientToken;
  let secondPatientToken;
  let staffToken;
  let provider;
  let service;
  let slot;
  let appointment;

  const patient = {
    name: 'Test Patient',
    email: 'test.patient@clinic.demo',
    password: 'Password123!',
  };

  const secondPatient = {
    name: 'Second Patient',
    email: 'second.patient@clinic.demo',
    password: 'Password123!',
  };

  beforeAll(async () => {
    if (process.env.NODE_ENV !== 'test') {
      throw new Error('Tests must run with NODE_ENV=test.');
    }
    await sequelize.authenticate();
    await sequelize.sync({ force: true });

    const passwordHash = await bcrypt.hash('Password123!', 10);
    const staff = await User.create({
      name: 'Test Staff',
      email: 'staff@clinic.demo',
      passwordHash,
      role: 'staff',
      isActive: true,
    });
    staffToken = jwt.sign(
      { id: staff.id, email: staff.email, role: staff.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const providerUser = await User.create({
      name: 'Test Provider',
      email: 'provider@clinic.demo',
      passwordHash,
      role: 'staff',
      isActive: true,
    });
    provider = await ProviderProfile.create({
      userId: providerUser.id,
      displayName: 'Test Provider',
      isActive: true,
    });
    service = await Service.create({
      name: 'General Consultation',
      description: 'Automated test service',
      durationMinutes: 30,
      isActive: true,
      createdBy: staff.id,
    });
    const startAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const endAt = new Date(startAt.getTime() + 30 * 60 * 1000);
    slot = await AvailabilitySlot.create({
      providerId: provider.id,
      serviceId: service.id,
      startAt,
      endAt,
      status: 'available',
    });
    await ClinicInfo.create({
      topic: 'Opening hours',
      approvedAnswer: 'The clinic is open Monday to Friday, 8am to 5pm.',
      isActive: true,
    });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('registers a patient and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(patient);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe('patient');
    expect(res.body.user.passwordHash).toBeUndefined();
    patientToken = res.body.token;
  });

  it('rejects a duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send(patient);
    expect(res.status).toBe(409);
  });

  it('logs in and returns the current user', async () => {
    const login = await request(app).post('/api/auth/login').send({
      email: patient.email,
      password: patient.password,
    });
    expect(login.status).toBe(200);
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(patient.email);
  });

  it('books an appointment for an available slot', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        providerId: provider.id,
        serviceId: service.id,
        availabilitySlotId: slot.id,
        reasonNote: 'Routine check',
      });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('booked');
    appointment = res.body;
  });

  it('rejects booking the same slot twice', async () => {
    const register = await request(app).post('/api/auth/register').send(secondPatient);
    secondPatientToken = register.body.token;
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${secondPatientToken}`)
      .send({
        providerId: provider.id,
        serviceId: service.id,
        availabilitySlotId: slot.id,
      });
    expect(res.status).toBe(409);
  });

  it('creates a queue entry and updates its status', async () => {
    const created = await request(app)
      .post('/api/queue')
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ appointmentId: appointment.id });
    expect(created.status).toBe(201);
    expect(created.body.queueNumber).toBe(1);
    expect(created.body.status).toBe('waiting');

    const updated = await request(app)
      .patch(`/api/queue/${created.body.id}/status`)
      .set('Authorization', `Bearer ${staffToken}`)
      .send({ status: 'called' });
    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe('called');
  });

  it('assistant returns a safe fallback for medical questions', async () => {
    const res = await request(app)
      .post('/api/assistant/ask')
      .send({ question: 'What medication should I take for fever?' });
    expect(res.status).toBe(200);
    expect(res.body.source).toBe('fallback');
    expect(res.body.answer).toContain('administrative questions');
  });
});