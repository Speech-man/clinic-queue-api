'use strict';

const express = require('express');
const fs = require('fs');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');

const authRoutes = require('./routes/authRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const availabilityRoutes = require('./routes/availabilityRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const queueRoutes = require('./routes/queueRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { startReminderJob } = require('./jobs/reminders');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, standardHeaders: true, legacyHeaders: false });
const assistantLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false });
app.use('/api/auth/login', loginLimiter);
app.use('/api/assistant/ask', assistantLimiter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/assistant', assistantRoutes);

const openApiPath = path.join(__dirname, '..', 'docs', 'openapi.yaml');
if (fs.existsSync(openApiPath)) {
  const swaggerDocument = YAML.load(openApiPath);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} else {
  console.warn('OpenAPI spec not found at docs/openapi.yaml - /api-docs is disabled');
}

if (process.env.ENABLE_REMINDERS === 'true') startReminderJob();

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;