'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('NotificationLogs', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      appointmentId: {
        type: Sequelize.INTEGER, allowNull: true,
        references: { model: 'Appointments', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'SET NULL',
      },
      recipient: { type: Sequelize.STRING, allowNull: false },
      type: { type: Sequelize.ENUM('confirmation', 'cancellation', 'reminder'), allowNull: false },
      providerMessageId: { type: Sequelize.STRING, allowNull: true },
      status: { type: Sequelize.ENUM('sent', 'failed', 'pending'), allowNull: false, defaultValue: 'pending' },
      errorSummary: { type: Sequelize.TEXT, allowNull: true },
      sentAt: { type: Sequelize.DATE, allowNull: true },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('NotificationLogs'); },
};