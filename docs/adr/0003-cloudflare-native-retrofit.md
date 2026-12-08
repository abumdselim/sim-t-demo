# ADR 0003 — Cloudflare-native retrofit (vinext, D1, R2/KV/DO)

- Status: Accepted (2026-12-08), supersedes the deployment path in ADR 0001
- Context: The user moved the project to a Cloudflare-native stack:
  Next.js on Workers via vinext, D1 + Drizzle, R2, KV, Durable Objects,
  Queues, Cron, bindings in a typed config, Workers-compatible code
  only (no Prisma/Neon/native Node).

## Decision

1. **vinext** (Cloudflare's Vite reimplementation of the Next 16 API
   surface) replaces the Next toolchain. `vinext check` reported 93%
   compatibility; the one finding (`__dirname` in eslint.config.mjs)
   was fixed. The `next` package is fully removed — `next/*` imports
   are served by vinext, types by `vinext/types` (via the generated
   `next-env.d.ts`).
2. **Two Workers.** The app cannot export DO classes/queue/cron
   handlers (its entrypoint is vinext's), so a platform Worker
   (`standby-im-platform`) owns them — the same pattern as vinext's
   own Response Store. Both build together via the Cloudflare Vite
   plugin's `auxiliaryWorkers`.
3. **Bindings live in `cloudflare.config.ts`** (typed `cf/config`
   builders), not wrangler.jsonc: vinext's Cloudflare integration
   replaced the wrangler config with this typed, programmatic format
   (Cloudflare's current recommendation). The wrangler.jsonc
   equivalents (DB/FILES/CACHE/REALTIME, queue producer + consumer,
   cron) are all declared there. Local dev runs workerd through the
   same plugin (`vite dev` / `vite preview`) that `wrangler dev`
   uses — verified by smoke-testing every route in the preview
   runtime, plus `/api/health` against the seeded D1.
4. **D1 + Drizzle** with a pinned local database UUID so the cf CLI
   (migrations) and the app bindings address the same local database.
   FTS5 virtual tables + triggers are hand-written in the migration
   tail (Drizzle has no FTS DSL).
5. **Lint without `next`:** eslint-config-next requires the `next`
   package, so linting uses typescript-eslint + react-hooks + jsx-a11y
   flat config (with worker/script globals), which also enforces
   WCAG-relevant rules.
6. **Email** goes through one `sendEmail()` interface (Resend
   provider; logs in dev without a key), consumed by the queue
   consumer.

## Consequences

- Local-first verification: build, preview (workerd), migrations,
  seed, and health checks all run without a Cloudflare account.
- Deploy-time actions for the user (documented in
  docs/deployment.md): `cf auth login`, create the D1/KV/Queue
  resources or rely on provisioning, replace the local D1 UUID with
  the created database's id, set `RESEND_API_KEY`, `npm run deploy`.
- The stack change resolves ADR 0001's open Next-16 question: we are
  on the Next 16 API surface through vinext, which sidesteps the
  bundled-postcss advisories of the `next` package entirely.
