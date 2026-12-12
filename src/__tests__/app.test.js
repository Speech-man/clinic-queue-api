
const request = require('supertest');
const bcrypt = require('bcrypt');

jest.mock('../services/emailService', () => ({
  sendAppointmentConfirmation: jest.fn().mockResolvedValue({
    sent: true,
    emailId: 'test-email-id',
  }),
}));

const {
  sendAppointmentConfirmation,
} = require('../services/emailService');

const app = require('../app');

const {
  sequelize,
  User,
  DoctorProfile,
  Service,
  Appointment,
} = require('../models');

describe('Healthcare API Integration Tests', () => {
  let patientToken;
  let secondPatientToken;
  let doctor;
  let service;
  let firstAppointment;
  let secondAppointment;

  const uniqueId = Date.now();

  const patientOne = {
    fullName: 'Test Patient One',
    email: `patient1-${uniqueId}@example.test`,
    password: 'TestPassword123',
  };

  const patientTwo = {
    fullName: 'Test Patient Two',
    email: `patient2-${uniqueId}@example.test`,
    password: 'TestPassword123',
  };

  const createdUserIds = [];
  const appointmentIds = [];

  beforeAll(async () => {
    if (process.env.NODE_ENV !== 'test') {
      throw new Error('Tests must run with NODE_ENV=test.');
    }

    await sequelize.authenticate();

    // Create a doctor for the tests.
    const doctorUser = await User.create({
      fullName: 'Test Doctor',
      email: `doctor-${uniqueId}@example.test`,
      password: await bcrypt.hash('DoctorPassword123', 10),
      role: 'doctor',
      isActive: true,
    });

    createdUserIds.push(doctorUser.id);

    doctor = await DoctorProfile.create({
      userId: doctorUser.id,
      specialization: 'General Medicine',
      licenseNumber: `TEST-LIC-${uniqueId}`,
    });

    service = await Service.create({
      name: `Test Consultation ${uniqueId}`,
      description: 'Automated test service',
      durationMinutes: 30,
      fee: 1000,
      isActive: true,
    });
  });

  afterAll(async () => {
    // Remove only records created by these tests.
    if (appointmentIds.length) {
      await Appointment.destroy({
        where: { id: appointmentIds },
      });
    }

    if (doctor) {
      await DoctorProfile.destroy({
        where: { id: doctor.id },
      });
    }

    if (service) {
      await Service.destroy({
        where: { id: service.id },
      });
    }

    if (createdUserIds.length) {
      await User.destroy({
        where: { id: createdUserIds },
      });
    }

    const testEmails = [
      patientOne.email,
      patientTwo.email,
    ];

    await User.destroy({
      where: { email: testEmails },
    });

    await sequelize.close();
  });

  test('GET /api/health should return successful health status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.status).toBe('ok');
  });

  test('Unknown endpoint should return 404', async () => {
    const response = await request(app).get('/api/unknown');

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test('FAQ should reject requests without authentication', async () => {
    const response = await request(app)
      .post('/api/faq/ask')
      .send({ question: 'How does the queue work?' });

    expect(response.statusCode).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('Patients should be able to register', async () => {
    const first = await request(app)
      .post('/api/auth/register')
      .send(patientOne);

    const second = await request(app)
      .post('/api/auth/register')
      .send(patientTwo);

    expect(first.statusCode).toBe(201);
    expect(first.body.user.email).toBe(patientOne.email);
    expect(first.body.user).not.toHaveProperty('password');

    expect(second.statusCode).toBe(201);
    expect(second.body.user.email).toBe(patientTwo.email);
  });

  test('Patients should be able to log in and receive JWT tokens', async () => {
    const first = await request(app)
      .post('/api/auth/login')
      .send({
        email: patientOne.email,
        password: patientOne.password,
      });

    const second = await request(app)
      .post('/api/auth/login')
      .send({
        email: patientTwo.email,
        password: patientTwo.password,
      });

    expect(first.statusCode).toBe(200);
    expect(first.body.token).toBeDefined();

    expect(second.statusCode).toBe(200);
    expect(second.body.token).toBeDefined();

    patientToken = first.body.token;
    secondPatientToken = second.body.token;
  });

  test('Authenticated patients should access their profile', async () => {
    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${patientToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe(patientOne.email);
  });

  test('Patients should book appointments and trigger confirmation emails', async () => {
    const first = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientToken}`)
      .send({
        doctorId: doctor.id,
        serviceId: service.id,
        appointmentDate: new Date(
          Date.now() + 60 * 60 * 1000
        ).toISOString(),
        reason: 'Routine consultation',
      });

    expect(first.statusCode).toBe(201);
    expect(first.body.success).toBe(true);

    firstAppointment = first.body.appointment;
    appointmentIds.push(firstAppointment.id);

    const second = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${secondPatientToken}`)
      .send({
        doctorId: doctor.id,
        serviceId: service.id,
        appointmentDate: new Date(
          Date.now() + 120 * 60 * 1000
        ).toISOString(),
        reason: 'General checkup',
      });

    expect(second.statusCode).toBe(201);
    expect(second.body.success).toBe(true);

    secondAppointment = second.body.appointment;
    appointmentIds.push(secondAppointment.id);

    expect(sendAppointmentConfirmation).toHaveBeenCalledTimes(2);
  });

  test('Patients should check into the queue and receive sequential numbers', async () => {
    const first = await request(app)
      .patch(`/api/queue/${firstAppointment.id}/check-in`)
      .set('Authorization', `Bearer ${patientToken}`);

    expect(first.statusCode).toBe(200);
    expect(first.body.success).toBe(true);

    const second = await request(app)
      .patch(`/api/queue/${secondAppointment.id}/check-in`)
      .set('Authorization', `Bearer ${secondPatientToken}`);

    expect(second.statusCode).toBe(200);
    expect(second.body.success).toBe(true);

    const firstRecord = await Appointment.findByPk(firstAppointment.id);
    const secondRecord = await Appointment.findByPk(secondAppointment.id);

    expect(firstRecord.queueNumber).toBeDefined();
    expect(secondRecord.queueNumber).toBe(
      firstRecord.queueNumber + 1
    );

    expect(firstRecord.queueStatus).toBe('waiting');
    expect(secondRecord.queueStatus).toBe('waiting');
  });
});
