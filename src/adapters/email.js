'use strict';

// Transactional email adapter — Resend (proposal §5.1).
// ZeptoMail is the alternative provider; swapping it in means replacing
// only this file (same sendEmail interface) — see CHECKLIST.md.
// Keys come from env only (RESEND_API_KEY, EMAIL_FROM). Never commit them.

const { Resend } = require('resend');

let resend = null;
function getClient() {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
}

async function sendEmail({ to, subject, text, html }) {
  const client = getClient();
  if (!client) return { ok: false, error: 'Email provider not configured (RESEND_API_KEY missing)' };
  if (!process.env.EMAIL_FROM) return { ok: false, error: 'EMAIL_FROM is not configured' };
  try {
    const { data, error } = await client.emails.send({
      from: process.env.EMAIL_FROM, to, subject, text, html: html || text,
    });
    if (error) return { ok: false, error: error.message || 'Email provider rejected the request' };
    return { ok: true, providerMessageId: data ? data.id : null };
  } catch (err) {
    return { ok: false, error: err.message || 'Email provider error' };
  }
}

module.exports = { sendEmail };