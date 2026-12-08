import { defineConfig } from "drizzle-kit"

/**
 * Drizzle Kit configuration for Cloudflare D1 (SQLite).
 *
 * - `db:generate` produces plain SQL files in ./migrations.
 * - `db:migrate` applies them to the local D1 simulation
 *   (`cf d1 migrations apply standby-im-db --local`).
 *
 * FTS5 virtual tables and triggers (profile/expertise search) are not
 * expressible in the Drizzle schema DSL; they are appended by hand to
 * the generated migration files — see docs/DATA_MODEL.md before
 * regenerating.
 */
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/server/db/schema.ts",
  out: "./migrations",
  strict: true,
  verbose: true,
})
