'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AvailabilitySlots', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      providerId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'ProviderProfiles', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      serviceId: {
        type: Sequelize.INTEGER, allowNull: true,
        references: { model: 'Services', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'SET NULL',
      },
      startAt: { type: Sequelize.DATE, allowNull: false },
      endAt: { type: Sequelize.DATE, allowNull: false },
      status: { type: Sequelize.ENUM('available', 'booked', 'cancelled'), allowNull: false, defaultValue: 'available' },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('AvailabilitySlots'); },
};