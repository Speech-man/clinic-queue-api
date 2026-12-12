
'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
  User.hasOne(models.DoctorProfile, {
    foreignKey: 'userId',
    as: 'doctorProfile',
  });
}
  }

  User.init(
    {
      fullName: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: {
          name: 'users_email_unique',
          msg: 'This email address is already registered.',
        },
        set(value) {
          this.setDataValue('email', value ? value.trim().toLowerCase() : value);
        },
        validate: {
          notEmpty: true,
          isEmail: true,
        },
      },

      phone: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },

      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notEmpty: true,
        },
      },

      role: {
        type: DataTypes.ENUM('patient', 'doctor', 'admin'),
        allowNull: false,
        defaultValue: 'patient',
      },

      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'Users',
      timestamps: true,

      defaultScope: {
        attributes: {
          exclude: ['password'],
        },
      },

      scopes: {
        withPassword: {
          attributes: {
            include: ['password'],
          },
        },
      },
    }
  );

  return User;
};
