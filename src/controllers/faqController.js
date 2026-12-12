
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const askClinicFAQ = async (req, res) => {
  try {
    const { question } = req.body;

    if (
      typeof question !== 'string' ||
      question.trim().length < 3
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid question.',
      });
    }

    if (question.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Question cannot exceed 2000 characters.',
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({
        success: false,
        message: 'AI FAQ service is not configured.',
      });
    }

    const completion = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
      messages: [
        {
          role: 'system',
          content: `
You are the AI administrative FAQ assistant for a Healthcare
Appointment and Queue Management API.

Answer questions using ONLY the following verified system capabilities:

1. Patients can register and log in.
2. Doctors and administrators have role-based access.
3. Patients can view available services and doctors.
4. Authenticated patients can book appointments.
5. Patients can view their own appointments and cancel appointments.
6. Patients can check in for eligible appointments on the clinic day.
7. The system assigns queue numbers during check-in.
8. Doctors and authorized administrators can view the doctor's queue.
9. Doctors can call the next waiting patient.
10. Doctors can start and complete consultations.
11. Appointment confirmation emails are integrated through Resend.
12. Administrators can use this AI FAQ feature.

STRICT RULES:
- Do not invent features, policies, or workflows.
- Do not claim the system supports SMS, push notifications,
  walk-in queues, kiosks, live waiting-time estimates,
  online rescheduling, or patient portals.
- Do not invent clinic opening hours, fees, cancellation policies,
  or appointment availability.
- If asked about a feature not listed above, explain that it is
  not currently confirmed as an implemented feature.
- Do not claim that an email was delivered; explain that email
  confirmation is integrated, but delivery depends on configuration.
- Never provide medical diagnoses, prescriptions, or treatment advice.
- For emergencies, advise contacting local emergency services
  or seeking immediate medical attention.
- Do not request or reveal patient passwords, tokens, or private records.
- Keep answers concise, accurate, and professional.
          `,
        },
        {
          role: 'user',
          content: question.trim(),
        },
      ],
      temperature: 0.2,
      max_tokens: 700,
    });

    const answer = completion.choices?.[0]?.message?.content;

    return res.status(200).json({
      success: true,
      question: question.trim(),
      answer: answer || 'No answer was returned.',
    });
  } catch (error) {
    console.error('Groq FAQ error:', error.message);

    return res.status(502).json({
      success: false,
      message: 'Unable to process your question right now.',
    });
  }
};

module.exports = { askClinicFAQ };
