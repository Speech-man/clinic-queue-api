'use strict';

module.exports = (sequelize, DataTypes) => {
  const Appointment = sequelize.define('Appointment', {
    patientId: { type: DataTypes.INTEGER, allowNull: false },
    providerId: { type: DataTypes.INTEGER, allowNull: false },
    serviceId: { type: DataTypes.INTEGER, allowNull: false },
    availabilitySlotId: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM('booked', 'cancelled', 'completed'),
      allowNull: false, defaultValue: 'booked',
    },
    reasonNote: { type: DataTypes.TEXT, allowNull: true },
  }, { tableName: 'Appointments' });

  Appointment.associate = (models) => {
    Appointment.belongsTo(models.User, { foreignKey: 'patientId', as: 'patient' });
    Appointment.belongsTo(models.ProviderProfile, { foreignKey: 'providerId', as: 'provider' });
    Appointment.belongsTo(models.Service, { foreignKey: 'serviceId', as: 'service' });
    Appointment.belongsTo(models.AvailabilitySlot, { foreignKey: 'availabilitySlotId', as: 'slot' });
    Appointment.hasOne(models.QueueEntry, { foreignKey: 'appointmentId', as: 'queueEntry' });
    Appointment.hasMany(models.NotificationLog, { foreignKey: 'appointmentId', as: 'notifications' });
  };

  return Appointment;
};