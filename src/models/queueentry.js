'use strict';

module.exports = (sequelize, DataTypes) => {
  const QueueEntry = sequelize.define('QueueEntry', {
    appointmentId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    queueDate: { type: DataTypes.DATEONLY, allowNull: false },
    queueNumber: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.ENUM('waiting', 'called', 'in_service', 'completed', 'skipped', 'cancelled'),
      allowNull: false, defaultValue: 'waiting',
    },
    calledAt: { type: DataTypes.DATE, allowNull: true },
    startedAt: { type: DataTypes.DATE, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
  }, {
    tableName: 'QueueEntries',
    indexes: [{ unique: true, fields: ['queueDate', 'queueNumber'] }],
  });

  QueueEntry.associate = (models) => {
    QueueEntry.belongsTo(models.Appointment, { foreignKey: 'appointmentId', as: 'appointment' });
  };

  return QueueEntry;
};