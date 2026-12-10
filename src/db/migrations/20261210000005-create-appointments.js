'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Appointments', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      patientId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'Users', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      providerId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'ProviderProfiles', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      serviceId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'Services', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      availabilitySlotId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'AvailabilitySlots', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      status: { type: Sequelize.ENUM('booked', 'cancelled', 'completed'), allowNull: false, defaultValue: 'booked' },
      reasonNote: { type: Sequelize.TEXT, allowNull: true },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    // A slot can have only one *booked* appointment. After cancellation the
    // slot can be rebooked, because cancelled rows are excluded by the
    // partial index. No string-concatenated SQL is used anywhere.
    await queryInterface.addIndex('Appointments', ['availabilitySlotId'], {
      unique: true,
      name: 'appointments_slot_unique_when_booked',
      where: { status: 'booked' },
    });
  },
  async down(queryInterface) {
    await queryInterface.removeIndex('Appointments', 'appointments_slot_unique_when_booked');
    await queryInterface.dropTable('Appointments');
  },
};