
const bcrypt = require('bcrypt');
const { User, DoctorProfile, sequelize } = require('../models');

// Get all active doctors
const getDoctors = async (req, res) => {
  try {
    const doctors = await DoctorProfile.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'fullName', 'email'],
          where: { role: 'doctor', isActive: true },
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error('Get doctors error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve doctors.',
    });
  }
};

// Get one doctor
const getDoctorById = async (req, res) => {
  try {
    const doctor = await DoctorProfile.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'fullName', 'email'],
          where: { role: 'doctor', isActive: true },
        },
      ],
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    console.error('Get doctor error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve doctor.',
    });
  }
};

// Create doctor account and profile (admin only)
const createDoctor = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const {
      fullName,
      email,
      phone,
      password,
      specialization,
      licenseNumber,
      bio,
    } = req.body;

    if (
      !fullName ||
      !email ||
      !password ||
      !specialization ||
      !licenseNumber
    ) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message:
          'Full name, email, password, specialization and license number are required.',
      });
    }

    if (password.length < 12) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: 'Doctor password must contain at least 12 characters.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
      transaction,
    });

    if (existingUser) {
      await transaction.rollback();

      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const existingLicense = await DoctorProfile.findOne({
      where: { licenseNumber: licenseNumber.trim() },
      transaction,
    });

    if (existingLicense) {
      await transaction.rollback();

      return res.status(409).json({
        success: false,
        message: 'This license number is already registered.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const doctorUser = await User.create(
      {
        fullName: fullName.trim(),
        email: normalizedEmail,
        phone: phone || null,
        password: hashedPassword,
        role: 'doctor',
        isActive: true,
      },
      { transaction }
    );

    const doctorProfile = await DoctorProfile.create(
      {
        userId: doctorUser.id,
        specialization: specialization.trim(),
        licenseNumber: licenseNumber.trim(),
        bio: bio || null,
      },
      { transaction }
    );

    await transaction.commit();

    return res.status(201).json({
      success: true,
      message: 'Doctor account and profile created successfully.',
      doctor: {
        id: doctorProfile.id,
        userId: doctorUser.id,
        fullName: doctorUser.fullName,
        email: doctorUser.email,
        specialization: doctorProfile.specialization,
        licenseNumber: doctorProfile.licenseNumber,
      },
    });
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    console.error('Create doctor error:', error);

    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'The email or license number is already registered.',
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Unable to create doctor account.',
    });
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
};
