'use strict';

module.exports = (sequelize, DataTypes) => {
  const AvailabilitySlot = sequelize.define('AvailabilitySlot', {
    providerId: { type: DataTypes.INTEGER, allowNull: false },
    serviceId: { type: DataTypes.INTEGER, allowNull: true },
    startAt: { type: DataTypes.DATE, allowNull: false },
    endAt: { type: DataTypes.DATE, allowNull: false },
    status: {
      type: DataTypes.ENUM('available', 'booked', 'cancelled'),
      allowNull: false, defaultValue: 'available',
    },
  }, { tableName: 'AvailabilitySlots' });

  AvailabilitySlot.associate = (models) => {
    AvailabilitySlot.belongsTo(models.ProviderProfile, { foreignKey: 'providerId', as: 'provider' });
    AvailabilitySlot.belongsTo(models.Service, { foreignKey: 'serviceId', as: 'service' });
    AvailabilitySlot.hasMany(models.Appointment, { foreignKey: 'availabilitySlotId', as: 'appointments' });
  };

  return AvailabilitySlot;
};