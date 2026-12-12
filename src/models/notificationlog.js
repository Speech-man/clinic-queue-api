'use strict';

module.exports = (sequelize, DataTypes) => {
  const NotificationLog = sequelize.define('NotificationLog', {
    appointmentId: { type: DataTypes.INTEGER, allowNull: true },
    recipient: { type: DataTypes.STRING, allowNull: false },
    type: {
      type: DataTypes.ENUM('confirmation', 'cancellation', 'reminder'),
      allowNull: false,
    },
    providerMessageId: { type: DataTypes.STRING, allowNull: true },
    status: {
      type: DataTypes.ENUM('sent', 'failed', 'pending'),
      allowNull: false, defaultValue: 'pending',
    },
    errorSummary: { type: DataTypes.TEXT, allowNull: true },
    sentAt: { type: DataTypes.DATE, allowNull: true },
  }, { tableName: 'NotificationLogs' });

  NotificationLog.associate = (models) => {
    NotificationLog.belongsTo(models.Appointment, { foreignKey: 'appointmentId', as: 'appointment' });
  };

  return NotificationLog;
};