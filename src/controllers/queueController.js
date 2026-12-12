
const { Op } = require('sequelize');

const {
  sequelize,
  Appointment,
  DoctorProfile,
  User,
} = require('../models');

// Get today's date using the clinic's Nigerian timezone.
const getClinicDateRange = () => {
  const clinicDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  return {
    startOfDay: new Date(`${clinicDate}T00:00:00+01:00`),
    endOfDay: new Date(`${clinicDate}T23:59:59.999+01:00`),
  };
};

// Resolve the doctor profile belonging to the logged-in doctor.
// Administrators must supply a doctor profile ID.
const getDoctorProfile = async (req, suppliedDoctorId = null) => {
  if (req.user.role === 'admin') {
    if (!suppliedDoctorId) return null;
    return DoctorProfile.findByPk(suppliedDoctorId);
  }

  return DoctorProfile.findOne({
    where: { userId: req.user.id },
  });
};

// PATIENT: Check in for an appointment.
const checkInPatient = async (req, res) => {
  const { appointmentId } = req.params;

  try {
    const result = await sequelize.transaction(async (transaction) => {
      const appointment = await Appointment.findOne({
        where: {
          id: appointmentId,
          patientId: req.user.id,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!appointment) {
        return { error: 'Appointment not found.', status: 404 };
      }

      if (
        appointment.status === 'cancelled' ||
        appointment.status === 'completed'
      ) {
        return {
          error: 'This appointment cannot be checked in.',
          status: 400,
        };
      }

      if (appointment.queueStatus !== 'not_queued') {
        return {
          error: 'You have already checked in for this appointment.',
          status: 409,
        };
      }

      const doctor = await DoctorProfile.findByPk(appointment.doctorId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!doctor) {
        return { error: 'Doctor not found.', status: 404 };
      }

      const doctorUser = await User.findByPk(doctor.userId, {
        transaction,
      });

      if (!doctorUser || !doctorUser.isActive) {
        return {
          error: 'Doctor account is unavailable.',
          status: 404,
        };
      }

      const { startOfDay, endOfDay } = getClinicDateRange();

      const appointmentDate = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Lagos',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date(appointment.appointmentDate));

      const clinicDate = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Lagos',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date());

      if (appointmentDate !== clinicDate) {
        return {
          error: 'You can only check in on your appointment date.',
          status: 400,
        };
      }

      const lastAppointment = await Appointment.findOne({
        where: {
          doctorId: appointment.doctorId,
          appointmentDate: {
            [Op.between]: [startOfDay, endOfDay],
          },
          queueNumber: {
            [Op.ne]: null,
          },
        },
        order: [['queueNumber', 'DESC']],
        transaction,
      });

      const nextQueueNumber = lastAppointment
        ? lastAppointment.queueNumber + 1
        : 1;

      await appointment.update(
        {
          queueNumber: nextQueueNumber,
          queueStatus: 'waiting',
        },
        { transaction }
      );

      return {
        appointment,
        queueNumber: nextQueueNumber,
      };
    });

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Check-in successful. You have joined the queue.',
      queue: {
        appointmentId: result.appointment.id,
        queueNumber: result.queueNumber,
        queueStatus: result.appointment.queueStatus,
        doctorId: result.appointment.doctorId,
      },
    });
  } catch (error) {
    console.error('Patient check-in error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to check in. Please try again.',
    });
  }
};

// DOCTOR / ADMIN: View today's waiting queue.
const getDoctorQueue = async (req, res) => {
  try {
    const doctor = await getDoctorProfile(req, req.query.doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found. Administrators must provide doctorId.',
      });
    }

    const { startOfDay, endOfDay } = getClinicDateRange();

    const appointments = await Appointment.findAll({
      where: {
        doctorId: doctor.id,
        appointmentDate: {
          [Op.between]: [startOfDay, endOfDay],
        },
        queueStatus: {
          [Op.in]: ['waiting', 'called', 'in_consultation'],
        },
      },
      include: [
        {
          model: User,
          as: 'patient',
          attributes: ['id', 'fullName', 'email', 'phone'],
        },
        {
          model: require('../models').Service,
          as: 'service',
          attributes: ['id', 'name', 'durationMinutes', 'fee'],
        },
      ],
      order: [['queueNumber', 'ASC']],
    });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      doctorId: doctor.id,
      queue: appointments,
    });
  } catch (error) {
    console.error('Get doctor queue error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve the doctor queue.',
    });
  }
};

// DOCTOR / ADMIN: Call the next waiting patient.
const callNextPatient = async (req, res) => {
  try {
    const doctor = await getDoctorProfile(req, req.body?.doctorId);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found. Administrators must provide doctorId.',
      });
    }

    const result = await sequelize.transaction(async (transaction) => {
      // Lock this doctor's profile to prevent simultaneous calls.
      await DoctorProfile.findByPk(doctor.id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      const { startOfDay, endOfDay } = getClinicDateRange();

      const activePatient = await Appointment.findOne({
        where: {
          doctorId: doctor.id,
          appointmentDate: {
            [Op.between]: [startOfDay, endOfDay],
          },
          queueStatus: {
            [Op.in]: ['called', 'in_consultation'],
          },
        },
        transaction,
      });

      if (activePatient) {
        return {
          error: 'A patient has already been called or is in consultation.',
          status: 409,
        };
      }

      const appointment = await Appointment.findOne({
        where: {
          doctorId: doctor.id,
          appointmentDate: {
            [Op.between]: [startOfDay, endOfDay],
          },
          queueStatus: 'waiting',
        },
        order: [['queueNumber', 'ASC']],
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!appointment) {
        return {
          error: 'There are no waiting patients in the queue.',
          status: 404,
        };
      }

      await appointment.update(
        {
          queueStatus: 'called',
          calledAt: new Date(),
        },
        { transaction }
      );

      return { appointment };
    });

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Next patient called successfully.',
      queue: {
        appointmentId: result.appointment.id,
        queueNumber: result.appointment.queueNumber,
        queueStatus: result.appointment.queueStatus,
        calledAt: result.appointment.calledAt,
      },
    });
  } catch (error) {
    console.error('Call next patient error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to call the next patient.',
    });
  }
};

// DOCTOR / ADMIN: Start a consultation.
const startConsultation = async (req, res) => {
  try {
    const result = await sequelize.transaction(async (transaction) => {
      const appointment = await Appointment.findByPk(req.params.appointmentId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!appointment) {
        return { error: 'Appointment not found.', status: 404 };
      }

      if (req.user.role !== 'admin') {
        const doctor = await getDoctorProfile(req);

        if (!doctor || appointment.doctorId !== doctor.id) {
          return {
            error: 'You are not authorized to manage this appointment.',
            status: 403,
          };
        }
      }

      if (appointment.queueStatus !== 'called') {
        return {
          error: 'Only a called patient can start a consultation.',
          status: 400,
        };
      }

      await appointment.update(
        {
          queueStatus: 'in_consultation',
          consultationStartedAt: new Date(),
        },
        { transaction }
      );

      return { appointment };
    });

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Consultation started successfully.',
      appointment: result.appointment,
    });
  } catch (error) {
    console.error('Start consultation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to start consultation.',
    });
  }
};

// DOCTOR / ADMIN: Complete a consultation.
const completeConsultation = async (req, res) => {
  try {
    const result = await sequelize.transaction(async (transaction) => {
      const appointment = await Appointment.findByPk(req.params.appointmentId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!appointment) {
        return { error: 'Appointment not found.', status: 404 };
      }

      if (req.user.role !== 'admin') {
        const doctor = await getDoctorProfile(req);

        if (!doctor || appointment.doctorId !== doctor.id) {
          return {
            error: 'You are not authorized to manage this appointment.',
            status: 403,
          };
        }
      }

      if (appointment.queueStatus !== 'in_consultation') {
        return {
          error: 'Only a patient in consultation can be marked completed.',
          status: 400,
        };
      }

      await appointment.update(
        {
          queueStatus: 'completed',
          consultationEndedAt: new Date(),
          status: 'completed',
        },
        { transaction }
      );

      return { appointment };
    });

    if (result.error) {
      return res.status(result.status).json({
        success: false,
        message: result.error,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Consultation completed successfully.',
      appointment: result.appointment,
    });
  } catch (error) {
    console.error('Complete consultation error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to complete consultation.',
    });
  }
};

module.exports = {
  checkInPatient,
  getDoctorQueue,
  callNextPatient,
  startConsultation,
  completeConsultation,
};
