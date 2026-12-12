
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Appointments', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },

      patientId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      doctorId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'DoctorProfiles',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      serviceId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Services',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
      },

      appointmentDate: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      status: {
        type: Sequelize.ENUM(
          'pending',
          'confirmed',
          'completed',
          'cancelled'
        ),
        allowNull: false,
        defaultValue: 'pending',
      },

      reason: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },

      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex(
      'Appointments',
      ['doctorId', 'appointmentDate'],
      { name: 'appointments_doctor_date_index' }
    );

    await queryInterface.addIndex(
      'Appointments',
      ['patientId', 'appointmentDate'],
      { name: 'appointments_patient_date_index' }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Appointments');

    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Appointments_status";'
    );
  },
};
