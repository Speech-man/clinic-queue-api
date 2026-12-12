
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class DoctorProfile extends Model {
    static associate(models) {
      DoctorProfile.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user',
      });
    }
  }

  DoctorProfile.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
      },

      specialization: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      licenseNumber: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
          notEmpty: true,
        },
      },

      bio: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'DoctorProfile',
      tableName: 'DoctorProfiles',
      timestamps: true,
    }
  );

  return DoctorProfile;
};
