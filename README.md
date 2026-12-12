# Healthcare Appointment and Queue Management API

Backend-only REST API for a small clinic: patient accounts, clinic services,
provider availability, appointment bookings, cancellations and daily waiting
queues, with transactional email notifications and a Groq-powered
administrative information assistant.

## Collaborators

- Babarinde Elijah Temitope - Matric Number: BAD/2026/TC-9/0009
- David Ikechukwu - Matric Number: BAD/2026/TC-9/0070

Fictional data only. This system is an operational scheduling tool, not a
clinical system. It does not diagnose conditions, recommend medication,
provide treatment advice or store clinical records. Never use real patient
records with it.

## Stack

- JavaScript / Node.js, Express.js
- PostgreSQL and Sequelize ORM
- bcrypt and jsonwebtoken for JWT authentication and role-based access
- express-validator, dotenv, helmet, cors, express-rate-limit
- Resend for transactional email
- Groq API for the administrative information assistant only
- node-cron for appointment reminders
- Swagger / OpenAPI documentation
- Jest and Supertest for integration tests

## Setup

Clone the repository and install dependencies:

    git clone https://github.com/Speech-man/clinic-queue-api.git
    cd clinic-queue-api
    npm install

Copy the example environment file and edit the copy with your own values.
Never commit the real .env file or any API keys.

Windows PowerShell:

    Copy-Item .env.example .env

macOS or Linux:

    cp .env.example .env

Set the database values, JWT_SECRET, RESEND_API_KEY, EMAIL_FROM,
GROQ_API_KEY and GROQ_MODEL in .env. Keys belong in .env only.

Create the databases in PostgreSQL, then run migrations and the fictional
demo seeder:

    npm run db:migrate
    npm run db:seed

Run the server:

    npm run dev
    npm start

The server runs on port 3000 by default. Health check:
http://localhost:3000/api/health

Swagger UI: http://localhost:3000/api-docs

Postman collection: import docs/clinic-queue-api.postman_collection.json into Postman.

Set ENABLE_REMINDERS=true in .env to start the appointment reminder job.
It is off by default.

## Tests

Tests need a running PostgreSQL test database. Set DB_NAME_TEST in .env,
create that database, then run:

    npm test

The integration tests cover health, registration, duplicate email, login,
appointment booking, double-booking rejection, queue creation and status
update, and the assistant medical fallback.

## Endpoints

Base URL: http://localhost:3000

- GET /api/health - health check
- POST /api/auth/register - register a patient
- POST /api/auth/login - log in and receive a JWT
- GET /api/auth/me - current user, Bearer token required
- GET /api/services - list services
- POST /api/services - create a service, staff/admin only
- PATCH /api/services/:id - update a service, staff/admin only
- GET /api/availability - list availability slots
- POST /api/availability - create a slot, staff/admin only
- PATCH /api/availability/:id - update a slot, staff/admin only
- POST /api/appointments - book an appointment, Bearer token required
- GET /api/appointments - list appointments, patients see only their own
- GET /api/appointments/:id - get one appointment, owner or staff
- PATCH /api/appointments/:id/cancel - cancel an appointment
- PATCH /api/appointments/:id/status - update status, staff/admin only
- GET /api/queue - list the daily queue
- POST /api/queue - add a booked appointment to the queue, staff/admin only
- PATCH /api/queue/:id/status - update queue status, staff/admin only
- POST /api/assistant/ask - ask an administrative question

List endpoints return data with pagination details. Errors return an error
message with the appropriate HTTP status code.

## Booking and queue safety

Booking runs in a database transaction. The availability slot is locked,
checked, booked and marked as booked together, so the same slot cannot be
booked twice. A second booking attempt for a taken slot returns 409.

Queue numbers are assigned in sequence for each queue date inside a
transaction, backed by a unique database index on queue date and queue
number.

Confirmation and cancellation emails are sent after the appointment change
is saved. If email fails, the appointment remains saved and the failure is
recorded in NotificationLogs.

## AI assistant rules

The assistant answers only administrative questions about services, opening
hours, location and appointment rules, using approved clinic information.
Medical questions receive a safe fallback directing the person to a
qualified healthcare professional. No patient records or sensitive personal
information are sent to Groq.

## Project structure

    src/
      app.js
      server.js
      adapters/
      config/
      controllers/
      db/migrations/
      db/seeders/
      jobs/
      middleware/
      models/
      routes/
      services/
      utils/
      validators/
    docs/
      openapi.yaml
    scripts/
      createAdmin.js
    tests/
      app.test.js

## Create an administrator

Set ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env, then run:

    node scripts/createAdmin.js

The administrator password must contain at least 12 characters. Do not
commit real administrator credentials.