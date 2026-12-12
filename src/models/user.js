'use strict';

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    name: { type: DataTypes.STRING, allowNull: false },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM('patient', 'staff', 'admin'),
      allowNull: false,
      defaultValue: 'patient',
    },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, { tableName: 'Users' });

  User.associate = (models) => {
    User.hasMany(models.Service, { foreignKey: 'createdBy', as: 'createdServices' });
    User.hasOne(models.ProviderProfile, { foreignKey: 'userId', as: 'providerProfile' });
    User.hasMany(models.Appointment, { foreignKey: 'patientId', as: 'appointments' });
  };

  return User;
};