
'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Create the ENUM only if it does not already exist.
    await queryInterface.sequelize.query(`
      DO $$
      BEGIN
        CREATE TYPE "enum_Appointments_queueStatus" AS ENUM (
          'not_queued',
          'waiting',
          'called',
          'in_consultation',
          'completed'
        );
      EXCEPTION
        WHEN duplicate_object THEN NULL;
      END
      $$;
    `);

    // Keep the existing queueNumber column if it is already present.
    await queryInterface.sequelize.query(`
      ALTER TABLE "Appointments"
      ADD COLUMN IF NOT EXISTS "queueNumber" INTEGER;
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE "Appointments"
      ADD COLUMN IF NOT EXISTS "queueStatus"
      "enum_Appointments_queueStatus"
      NOT NULL DEFAULT 'not_queued';
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE "Appointments"
      ADD COLUMN IF NOT EXISTS "calledAt" TIMESTAMP WITH TIME ZONE;
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE "Appointments"
      ADD COLUMN IF NOT EXISTS "consultationStartedAt"
      TIMESTAMP WITH TIME ZONE;
    `);

    await queryInterface.sequelize.query(`
      ALTER TABLE "Appointments"
      ADD COLUMN IF NOT EXISTS "consultationEndedAt"
      TIMESTAMP WITH TIME ZONE;
    `);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`
      ALTER TABLE "Appointments"
      DROP COLUMN IF EXISTS "consultationEndedAt",
      DROP COLUMN IF EXISTS "consultationStartedAt",
      DROP COLUMN IF EXISTS "calledAt",
      DROP COLUMN IF EXISTS "queueStatus",
      DROP COLUMN IF EXISTS "queueNumber";
    `);

    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "enum_Appointments_queueStatus";
    `);
  },
};
