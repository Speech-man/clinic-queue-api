
const { Op } = require('sequelize');
const {
  sendAppointmentConfirmation,
} = require('../services/emailService');
const {
  sequelize,
  Appointment,
  User,
  DoctorProfile,
  Service,
} = require('../models');


// Book an appointment (authenticated patients)
const createAppointment = async (req, res) => {
  const { doctorId, serviceId, appointmentDate, reason } = req.body;

  if (!doctorId || !serviceId || !appointmentDate) {
    return res.status(400).json({
      success: false,
      message: 'Doctor, service and appointment date are required.',
    });
  }

  const startTime = new Date(appointmentDate);

  if (Number.isNaN(startTime.getTime()) || startTime <= new Date()) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid future appointment date.',
    });
  }

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const doctor = await DoctorProfile.findByPk(doctorId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!doctor) {
        return { error: 'Doctor not found.', status: 404 };
      }

      const doctorUser = await User.findByPk(doctor.userId, { transaction });

      if (!doctorUser || doctorUser.role !== 'doctor' || !doctorUser.isActive) {
        return { error: 'Doctor account is unavailable.', status: 404 };
      }

      const service = await Service.findOne({
        where: { id: serviceId, isActive: true },
        transaction,
      });

      if (!service) {
        return {
          error: 'Medical service not found or unavailable.',
          status: 404,
        };
      }

      const endTime = new Date(
        startTime.getTime() + service.durationMinutes * 60 * 1000
      );

      const existingAppointments = await Appointment.findAll({
        where: {
          doctorId,
          status: { [Op.in]: ['pending', 'confirmed'] },
          appointmentDate: { [Op.lt]: endTime },
        },
        include: [
          {
            model: Service,
            as: 'service',
            attributes: ['durationMinutes'],
          },
        ],
        transaction,
      });

      const hasConflict = existingAppointments.some((appointment) => {
        const existingStart = new Date(appointment.appointmentDate);
        const existingEnd = new Date(
          existingStart.getTime() +
            appointment.service.durationMinutes * 60 * 1000
        );

        return startTime < existingEnd && endTime > existingStart;
      });

      if (hasConflict) {
        return {
          error: 'This doctor already has an appointment during that time.',
          status: 409,
        };
      }

      const appointment = await Appointment.create(
        {
          patientId: req.user.id,
          doctorId,
          serviceId,
          appointmentDate: startTime,
          status: 'pending',
          reason: reason || null,
        },
        { transaction }
      );

      const patient = await User.findByPk(req.user.id, { transaction });

      return { appointment, patient, service };
    });

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    // Send confirmation email without affecting the booking.
    let emailSent = false;

    try {
      if (result.patient?.email) {
        const emailResult = await sendAppointmentConfirmation({
          to: result.patient.email,
          patientName: result.patient.fullName || 'Patient',
          appointmentId: result.appointment.id,
          appointmentDate: result.appointment.appointmentDate,
          serviceName: result.service.name,
          doctorId: result.appointment.doctorId,
        });

        emailSent = emailResult.sent;
      } else {
        console.warn('Appointment email skipped: patient email not found.');
      }
    } catch (emailError) {
      console.error('Appointment confirmation email failed:', emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      emailSent,
      appointment: result.appointment,
    });
  } catch (error) {
    console.error('Book appointment error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to book appointment.',
    });
  }
};


// Get the logged-in patient's appointments
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      where: { patientId: req.user.id },
      include: [
        { model: DoctorProfile, as: 'doctor' },
        { model: Service, as: 'service' },
      ],
      order: [['appointmentDate', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error('Get appointments error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve appointments.',
    });
  }
};

// Cancel the logged-in patient's appointment
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      where: {
        id: req.params.id,
        patientId: req.user.id,
      },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (['completed', 'cancelled'].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: 'This appointment cannot be cancelled.',
      });
    }

    await appointment.update({ status: 'cancelled' });

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
    });
  } catch (error) {
    console.error('Cancel appointment error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to cancel appointment.',
    });
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
};
