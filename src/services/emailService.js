
const sendAppointmentConfirmation = async ({
  to,
  patientName,
  appointmentId,
  appointmentDate,
  serviceName,
  doctorId,
}) => {
  const apiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM;

  if (process.env.EMAIL_PROVIDER !== 'resend' || !apiKey || !emailFrom) {
    console.warn('Appointment email skipped: Resend is not configured.');
    return { sent: false, reason: 'Email service not configured.' };
  }

  try {
    const formattedDate = new Date(appointmentDate).toLocaleString(
      'en-NG',
      {
        dateStyle: 'full',
        timeStyle: 'short',
        timeZone: 'Africa/Lagos',
      }
    );

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [to],
        subject: 'Appointment Booking Confirmation',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
            <h2>Appointment Confirmed</h2>
            <p>Hello ${patientName || 'Patient'},</p>
            <p>Your appointment has been successfully booked.</p>

            <h3>Appointment Details</h3>
            <p><strong>Appointment ID:</strong> ${appointmentId}</p>
            <p><strong>Service:</strong> ${serviceName}</p>
            <p><strong>Doctor ID:</strong> ${doctorId}</p>
            <p><strong>Date:</strong> ${formattedDate}</p>

            <p>Please keep this information for your records.</p>
            <p>Thank you for choosing our clinic.</p>
          </div>
        `,
        text: `
Hello ${patientName || 'Patient'},

Your appointment has been successfully booked.

Appointment ID: ${appointmentId}
Service: ${serviceName}
Doctor ID: ${doctorId}
Date: ${formattedDate}

Thank you for choosing our clinic.
        `,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('Resend API error:', result);

      return {
        sent: false,
        reason: result.message || 'Email delivery failed.',
      };
    }

    console.log('Appointment confirmation accepted by Resend:', result.id);

    return {
      sent: true,
      emailId: result.id,
    };
  } catch (error) {
    console.error('Appointment email error:', error.message);

    return {
      sent: false,
      reason: 'Email delivery failed.',
    };
  }
};

module.exports = {
  sendAppointmentConfirmation,
};
