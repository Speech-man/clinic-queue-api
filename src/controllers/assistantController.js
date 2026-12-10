'use strict';

const assistantService = require('../services/assistantService');

async function ask(req, res, next) {
  try {
    const result = await assistantService.ask(req.body.question);
    return res.json(result);
  } catch (err) { return next(err); }
}

module.exports = { ask };