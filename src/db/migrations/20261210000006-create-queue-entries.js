'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('QueueEntries', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      appointmentId: {
        type: Sequelize.INTEGER, allowNull: false, unique: true,
        references: { model: 'Appointments', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'CASCADE',
      },
      queueDate: { type: Sequelize.DATEONLY, allowNull: false },
      queueNumber: { type: Sequelize.INTEGER, allowNull: false },
      status: {
        type: Sequelize.ENUM('waiting', 'called', 'in_service', 'completed', 'skipped', 'cancelled'),
        allowNull: false, defaultValue: 'waiting',
      },
      calledAt: { type: Sequelize.DATE, allowNull: true },
      startedAt: { type: Sequelize.DATE, allowNull: true },
      completedAt: { type: Sequelize.DATE, allowNull: true },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
    });
    await queryInterface.addIndex('QueueEntries', ['queueDate', 'queueNumber'], {
      unique: true, name: 'queue_entries_date_number_unique',
    });
  },
  async down(queryInterface) {
    await queryInterface.removeIndex('QueueEntries', 'queue_entries_date_number_unique');
    await queryInterface.dropTable('QueueEntries');
  },
};