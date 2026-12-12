'use strict';

module.exports = (sequelize, DataTypes) => {
  const ClinicInfo = sequelize.define('ClinicInfo', {
    topic: { type: DataTypes.STRING, allowNull: false, unique: true },
    approvedAnswer: { type: DataTypes.TEXT, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  }, { tableName: 'ClinicInfos' });

  ClinicInfo.associate = () => {};
  return ClinicInfo;
};