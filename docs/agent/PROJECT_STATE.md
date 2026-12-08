# Project state

Updated: 2026-12-08 · Phase 2 (Cloudflare retrofit + data layer)
complete.

## What exists now (verified this phase)

**Part A — Cloudflare-native retrofit:**

- **vinext** (Next 16 API surface on Vite 8, Cloudflare's recommended
  path) replaces the Next toolchain; the `next` package is removed.
  `vinext check`: 93% → one finding fixed.
- **Two Workers** declared in `cloudflare.config.ts`: the app
  (`standby-im`) with bindings DB (D1), FILES (R2), CACHE (KV),
  REALTIME (Durable Object), QUEUE (producer); and the platform
  (`standby-im-platform`) exporting `RealtimeDO` (SQLite-backed,
  websocket hibernation), the queue consumer (email / sweeps /
  reindex), and the 5-minute cron trigger.
- Env typings generated to `.cloudflare/types` (app env via
  `cloudflare:workers`; platform env declared structurally).
- Scripts: `dev` (vite dev on workerd), `build`, `preview` (built
  Worker in workerd), `deploy`, `types`, `db:*` (generate / migrate /
  migrate:remote / seed / studio), plus lint / typecheck / format.
- Verified: all routes 200 under `vite dev` and `vite preview`;
  `/api/health` returns `database: ok` against the seeded local D1.

**Part B — Data layer:**

- Drizzle schema (`src/server/db/schema.ts`): 17 models + the
  expertise join table — Auth.js-compatible users/accounts/sessions,
  profiles (with denormalized current status + standby expiry),
  status events, offers (guarded state machine), conversations,
  messages, work history, reviews (unique per offer), reports,
  notifications, verification badges, privacy settings. TEXT+CHECK
  enums, JSON-in-TEXT, UTC-ms INTEGER timestamps, cascades, soft
  delete, search indexes.
- `migrations/0000_init.sql` (drizzle-generated + hand-written FTS5
  tail: `profiles_fts`, `expertises_fts` + 6 sync triggers), applied
  locally via `cf d1 migrations apply`.
- Realistic deterministic seed: 40 talent across 12 professions / 15
  countries (+6 hirers, offers, conversations, messages, reviews,
  reports, notifications) in `scripts/seed.mjs` → `db/seed.sql`.
- Typed DAL (`src/server/db/queries/*`) + Zod input schemas
  (`src/server/schemas`): roster FTS search with filters, atomic
  status batches (event + profile + notification), offer state
  machine, messaging batches, review/report/notification access.
- `sendEmail()` — the single email interface (Resend provider, dev
  logging) used by the queue consumer.
- ER explanation: `docs/DATA_MODEL.md`.

**Carried from phase 1:** design system, primitives, app shell, all
pages (home, /browse empty state, /how-it-works, auth entry, legal
drafts, /design), docs baseline.

## Pre-launch states still in place

`/signin` and `/signup` still show the "accounts open soon" panels
(auth phase); `/browse` still shows the empty state (search/profile
UI phase — the data layer is ready behind it); legal pages are still
drafts for counsel.

## Next steps

Per the user's phase plan (prompt 3 of 10 next). Likely: Auth.js
wiring on the D1/Drizzle tables (extend `src/server/env.ts` +
`.dev.vars` with AUTH_SECRET), profile creation on the typed DAL,
roster UI on `rosterSearch.search`.

## Open decisions carried forward

- KV namespace id + real D1 database id at deploy time (see
  docs/deployment.md).
- Monetisation undecided (Terms §5 stays vague until decided).
- Legal entity name/contact address not yet provided.
