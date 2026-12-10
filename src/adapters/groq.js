'use strict';

// Groq adapter — administrative information assistant only (proposal §5.2).
// Never send patient records, appointment histories, passwords or any
// sensitive personal information to Groq. Only the user's question and
// the approved ClinicInfo text (passed in as `context`) are sent.
// GROQ_MODEL is an env var; the exact model is still to be confirmed
// (see CHECKLIST.md). Default below is a placeholder choice, not a
// commitment — change GROQ_MODEL in .env, not in code, to switch models.

const Groq = require('groq-sdk');

const FALLBACK_ANSWER = 'Sorry, the assistant is unavailable right now. For opening hours, services and how to cancel an appointment, please contact the clinic directly. For any medical question, please speak to a qualified healthcare professional.';

const SYSTEM_PROMPT = [
  'You are an administrative information assistant for a small clinic.',
  'Answer ONLY using the approved clinic information provided.',
  'Only answer questions about clinic services, opening hours, location, appointment rules and administrative procedures.',
  'Do NOT diagnose symptoms, interpret test results, recommend drugs, or give treatment instructions.',
  'If a question is medical, say you cannot help with medical questions and direct the person to a qualified healthcare professional.',
  'If the approved information does not cover the question, say so and suggest contacting the clinic directly.',
  'Keep answers short and factual.',
].join(' ');

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Groq request timed out')), ms)),
  ]);
}

async function askGroq(question, context) {
  if (!process.env.GROQ_API_KEY) {
    return { answer: FALLBACK_ANSWER, source: 'fallback', reason: 'Groq not configured' };
  }
  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const completion = await withTimeout(groq.chat.completions.create({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Approved clinic information:\n${context || 'None provided.'}\n\nQuestion: ${question}` },
      ],
      temperature: 0,
      max_tokens: 500,
    }), 15000);
    const answer = completion.choices && completion.choices[0]
      && completion.choices[0].message && completion.choices[0].message.content;
    if (!answer) return { answer: FALLBACK_ANSWER, source: 'fallback', reason: 'Empty Groq response' };
    return { answer: answer.trim(), source: 'groq' };
  } catch (err) {
    // Rate limits, timeouts and outages all get the same safe fallback.
    return { answer: FALLBACK_ANSWER, source: 'fallback', reason: err.message || 'Groq error' };
  }
}

module.exports = { askGroq, FALLBACK_ANSWER };