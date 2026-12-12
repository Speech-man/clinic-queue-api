
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Appointment extends Model {
    static associate(models) {
      Appointment.belongsTo(models.User, {
        foreignKey: 'patientId',
        as: 'patient',
      });

      Appointment.belongsTo(models.DoctorProfile, {
        foreignKey: 'doctorId',
        as: 'doctor',
      });

      Appointment.belongsTo(models.Service, {
        foreignKey: 'serviceId',
        as: 'service',
      });
    }
  }

  Appointment.init(
    {
      patientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      doctorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      serviceId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      appointmentDate: {
        type: DataTypes.DATE,
        allowNull: false,
        validate: {
          isDate: true,
        },
      },

      status: {
  type: DataTypes.ENUM(
    'pending',
    'confirmed',
    'completed',
    'cancelled'
  ),
  allowNull: false,
  defaultValue: 'pending',
},

      reason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      queueNumber: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      queueStatus: {
  type: DataTypes.ENUM(
    'not_queued',
    'waiting',
    'called',
    'in_consultation',
    'completed'
  ),
  allowNull: false,
  defaultValue: 'not_queued',
},

      calledAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      consultationStartedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },

      consultationEndedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Appointment',
      tableName: 'Appointments',
      timestamps: true,
    }
  );

  return Appointment;
};
