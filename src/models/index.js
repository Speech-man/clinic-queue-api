
'use strict';

const { DataTypes, Sequelize } = require('sequelize');
const sequelize = require('../config/database');

const db = {};

// Load models
db.User = require('./user')(sequelize, DataTypes);
db.Service = require('./service')(sequelize, DataTypes);
db.DoctorProfile = require('./doctorprofile')(sequelize, DataTypes);
db.Appointment = require('./appointment')(sequelize, DataTypes);

// Initialize model associations
Object.keys(db).forEach((modelName) => {
  if (typeof db[modelName].associate === 'function') {
    db[modelName].associate(db);
  }
});

// Export database connection and models
db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
