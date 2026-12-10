'use strict';

const bcrypt = require('bcrypt');

// Fictional demo data only — no real patient records.
// DEMO PASSWORD for every seeded user: Demo1234!  Change it before any
// shared demo, and never use it for a real account.
const DEMO_PASSWORD = 'Demo1234!';

function tomorrowAt(hour, minute) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function lookup(queryInterface, sql) {
  return queryInterface.sequelize.query(sql, {
    type: queryInterface.sequelize.QueryTypes.SELECT,
  });
}

module.exports = {
  async up(queryInterface) {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
    const now = new Date();

    await queryInterface.bulkInsert('Users', [
      { name: 'Adaeze Admin', email: 'admin@clinic.demo', passwordHash, role: 'admin', isActive: true, createdAt: now, updatedAt: now },
      { name: 'Dr Adaeze Okafor', email: 'adaeze.okafor@clinic.demo', passwordHash, role: 'staff', isActive: true, createdAt: now, updatedAt: now },
      { name: 'Chidi Eze', email: 'chidi.eze@clinic.demo', passwordHash, role: 'patient', isActive: true, createdAt: now, updatedAt: now },
      { name: 'Fatima Bello', email: 'fatima.bello@clinic.demo', passwordHash, role: 'patient', isActive: true, createdAt: now, updatedAt: now },
    ]);

    const users = await lookup(queryInterface, 'SELECT id, email FROM "Users"');
    const byEmail = Object.fromEntries(users.map((u) => [u.email, u.id]));

    await queryInterface.bulkInsert('Services', [
      { name: 'General Consultation', description: 'General consultation with a clinic provider.', durationMinutes: 30, isActive: true, createdBy: byEmail['admin@clinic.demo'], createdAt: now, updatedAt: now },
      { name: 'Dental Check-up', description: 'Routine dental check-up.', durationMinutes: 45, isActive: true, createdBy: byEmail['admin@clinic.demo'], createdAt: now, updatedAt: now },
    ]);

    const services = await lookup(queryInterface, 'SELECT id, name FROM "Services"');
    const serviceByName = Object.fromEntries(services.map((s) => [s.name, s.id]));

    await queryInterface.bulkInsert('ProviderProfiles', [{
      userId: byEmail['adaeze.okafor@clinic.demo'], displayName: 'Dr Adaeze Okafor',
      isActive: true, createdAt: now, updatedAt: now,
    }]);

    const profiles = await lookup(queryInterface, 'SELECT id FROM "ProviderProfiles"');
    const providerId = profiles[0].id;

    await queryInterface.bulkInsert('AvailabilitySlots', [
      { providerId, serviceId: serviceByName['General Consultation'], startAt: tomorrowAt(9, 0), endAt: tomorrowAt(9, 30), status: 'available', createdAt: now, updatedAt: now },
      { providerId, serviceId: serviceByName['General Consultation'], startAt: tomorrowAt(9, 30), endAt: tomorrowAt(10, 0), status: 'available', createdAt: now, updatedAt: now },
      { providerId, serviceId: serviceByName['Dental Check-up'], startAt: tomorrowAt(10, 0), endAt: tomorrowAt(10, 45), status: 'available', createdAt: now, updatedAt: now },
    ]);

    await queryInterface.bulkInsert('ClinicInfos', [
      { topic: 'Opening hours', approvedAnswer: 'The clinic is open Monday to Friday, 8:00am to 5:00pm, and Saturday, 9:00am to 1:00pm. It is closed on Sundays and public holidays.', isActive: true, createdAt: now, updatedAt: now },
      { topic: 'Services available', approvedAnswer: 'Available services include General Consultation (30 minutes) and Dental Check-up (45 minutes). Book through the appointment system; walk-ins are served subject to availability.', isActive: true, createdAt: now, updatedAt: now },
      { topic: 'How to cancel an appointment', approvedAnswer: 'You can cancel your appointment through the API at least 2 hours before the scheduled time. After cancellation, the time slot becomes available for another patient.', isActive: true, createdAt: now, updatedAt: now },
      { topic: 'Location', approvedAnswer: 'The clinic is at 12 Wellness Avenue, Lagos, Nigeria (fictional address for demonstration).', isActive: true, createdAt: now, updatedAt: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('ClinicInfos', null, {});
    await queryInterface.bulkDelete('AvailabilitySlots', null, {});
    await queryInterface.bulkDelete('ProviderProfiles', null, {});
    await queryInterface.bulkDelete('Services', null, {});
    await queryInterface.bulkDelete('Users', null, {});
  },
};