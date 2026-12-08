import { bindings, defineConfig, defineWorker } from "cf/config"

import type { PlatformJob } from "./src/worker/types"

/**
 * Standby.im runs as two Workers that build and deploy together:
 *
 * - "standby-im" — the Next.js app (vinext fetch handler). Its env
 *   carries the product bindings: DB, FILES, CACHE, REALTIME, QUEUE.
 * - "standby-im-platform" — the platform Worker: the Realtime
 *   Durable Object class, the queue consumer, and the cron trigger.
 *   The app cannot export these (its entrypoint is vinext's), so they
 *   live in an auxiliary Worker bound back into the app as REALTIME.
 *
 * Bindings are read through the env object:
 *   import { env } from "cloudflare:workers"
 * Typed declarations are generated to .cloudflare/types (see
 * `npm run types` / vite dev / vite build).
 */

/**
 * Local development keys the D1 simulation by database id; the same
 * UUID is passed to `cf d1 migrations apply <id> --local`. At first
 * real deployment, create the database (`cf d1 create standby-im-db`)
 * and replace this UUID with the created database's id.
 */
const databaseName = "standby-im-db"
const databaseId = "373a913b-15f8-4c35-98e4-59c707e52130"
const platformWorkerName = "standby-im-platform"
const queueName = "standby-im-jobs"
const deadLetterQueueName = "standby-im-jobs-dlq"

/**
 * Platform Worker: Durable Object export, queue consumer, cron.
 * Declared in the shape the Cloudflare Vite plugin expects for
 * auxiliary Workers (binding literals kept const-narrow so the
 * inferred type matches the plugin's parsed WorkerConfig).
 */
export const platformWorker = {
  name: platformWorkerName,
  entrypoint: "./src/worker/index.ts",
  compatibilityDate: "2026-12-08",
  env: {
    // Cron sweeps and queue jobs read/write the same D1 database.
    DB: { type: "d1", name: databaseName, id: databaseId } as const,
    // Some jobs enqueue follow-up work.
    QUEUE: { type: "queue", name: queueName } as const,
    // Transactional email (sendEmail interface, Resend provider).
    RESEND_API_KEY: { type: "secret" } as const,
  },
  triggers: [
    // Consume application jobs in small batches; failures retry then
    // land in the dead-letter queue.
    {
      type: "queue",
      name: queueName,
      deadLetterQueue: deadLetterQueueName,
      maxBatchSize: 10,
      maxBatchTimeout: 5,
      maxRetries: 3,
    } as const,
    // Every 5 minutes: lapse expired standby signals so the roster
    // never shows a stale green light.
    { type: "scheduled", schedule: "*/5 * * * *" } as const,
  ],
  exports: {
    RealtimeDO: { type: "durable-object", storage: "sqlite" } as const,
  },
}

export default defineConfig({
  worker: defineWorker({
    name: "standby-im",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-08",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),

      /** D1 (SQLite) — the product database, accessed via Drizzle ORM. */
      DB: bindings.d1({ name: databaseName, id: databaseId }),

      /** R2 — file storage (photos, certificates); Cloudflare Images later. */
      FILES: bindings.r2({ name: "standby-im-files" }),

      /**
       * KV — application cache and rate-limit counters. Locally this
       * binding is simulated; on first deployment create the
       * namespace (`cf kv namespaces create standby-im-cache`) and set
       * its id: bindings.kv({ id: "…" }).
       */
      CACHE: bindings.kv(),

      /** Realtime channels — the RealtimeDO class from the platform Worker. */
      REALTIME: bindings.durableObject({
        worker: platformWorkerName,
        exportName: "RealtimeDO",
      }),

      /** Producer for background jobs (email, sweeps, reindexing). */
      QUEUE: bindings.queue<PlatformJob>({ name: queueName }),

      // ── Auth and transactional email secrets (see .dev.vars) ─────
      /** Session signing key for Auth.js (@auth/core). */
      AUTH_SECRET: bindings.secret(),
      /** Cloudflare Turnstile server-side check (sign-up / sign-in). */
      TURNSTILE_SECRET_KEY: bindings.secret(),
      /** Transactional email (sendEmail interface, Resend provider). */
      RESEND_API_KEY: bindings.secret(),
      /** From-address override, e.g. "Standby.im <mail@standby.im>". */
      EMAIL_FROM: bindings.text("Standby.im <no-reply@standby.im>"),
      // OAuth providers stay optional: unset bindings read as
      // undefined, so the buttons are not rendered until configured.
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      LINKEDIN_CLIENT_ID: bindings.secret(),
      LINKEDIN_CLIENT_SECRET: bindings.secret(),
    },
  }),
})
