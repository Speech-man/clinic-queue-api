'use strict';

const { ClinicInfo } = require('../models');
const { askGroq, FALLBACK_ANSWER } = require('../adapters/groq');

const MEDICAL_WORDS = [
  'diagnos', 'symptom', 'prescrib', 'medication', 'medicine', 'drug',
  'treatment', 'dose', 'dosage', 'pain', 'fever', 'disease', 'illness',
  'infection', 'test result', 'blood test', 'x-ray', 'scan result',
];

function looksMedical(question) {
  const q = question.toLowerCase();
  return MEDICAL_WORDS.some((w) => q.includes(w));
}

async function ask(question) {
  if (looksMedical(question)) {
    return {
      answer: 'I can only help with administrative questions about the clinic, such as services, opening hours, location and appointment rules. For any medical question, please speak to a qualified healthcare professional.',
      source: 'fallback',
    };
  }
  const infos = await ClinicInfo.findAll({ where: { isActive: true }, order: [['topic', 'ASC']] });
  const context = infos.map((i) => `${i.topic}: ${i.approvedAnswer}`).join('\n');
  const result = await askGroq(question, context);
  return { answer: result.answer, source: result.source };
}

module.exports = { ask, FALLBACK_ANSWER };