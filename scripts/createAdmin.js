
require('dotenv').config();

const bcrypt = require('bcrypt');
const { User, sequelize } = require('../src/models');

const createAdmin = async () => {
  try {
    const fullName = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;

    if (!fullName || !email || !password) {
      throw new Error(
        'Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD before running this script.'
      );
    }

    if (password.length < 12) {
      throw new Error('Administrator password must contain at least 12 characters.');
    }

    await sequelize.authenticate();

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingAdmin) {
      throw new Error('An account with this email already exists.');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      fullName,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'admin',
      isActive: true,
    });

    console.log('Administrator account created successfully.');
    console.log(`Administrator ID: ${admin.id}`);
    console.log(`Administrator email: ${admin.email}`);
  } catch (error) {
    console.error('Administrator setup failed:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

createAdmin();
