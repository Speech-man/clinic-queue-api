'use strict';

module.exports = (sequelize, DataTypes) => {
  const ProviderProfile = sequelize.define('ProviderProfile', {
    userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    displayName: { type: DataTypes.STRING, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, { tableName: 'ProviderProfiles' });

  ProviderProfile.associate = (models) => {
    ProviderProfile.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
    ProviderProfile.hasMany(models.AvailabilitySlot, { foreignKey: 'providerId', as: 'slots' });
    ProviderProfile.hasMany(models.Appointment, { foreignKey: 'providerId', as: 'appointments' });
  };

  return ProviderProfile;
};