'use strict';

module.exports = (sequelize, DataTypes) => {
  const Service = sequelize.define('Service', {
    name: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    durationMinutes: {
      type: DataTypes.INTEGER, allowNull: false, defaultValue: 30,
      validate: { min: 5 },
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdBy: { type: DataTypes.INTEGER, allowNull: true },
  }, { tableName: 'Services' });

  Service.associate = (models) => {
    Service.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    Service.hasMany(models.AvailabilitySlot, { foreignKey: 'serviceId', as: 'slots' });
    Service.hasMany(models.Appointment, { foreignKey: 'serviceId', as: 'appointments' });
  };

  return Service;
};