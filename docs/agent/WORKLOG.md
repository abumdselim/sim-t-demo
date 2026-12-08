# Worklog

Append one entry per task. Newest first.

## 2026-12-08 — Phase 2: Cloudflare retrofit and D1 data layer

**Part A — retrofit (stack change per user's new context):**

- Verified vinext against npm/docs (v1.4.8, targets the Next 16 API
  surface); ran `vinext check` (93%, one `__dirname` finding fixed).
- `vinext init --platform=cloudflare` (no response/data cache, no
  image optimization, no prerender — deliberate, documented in
  ADR-0003); removed the `next` package and Next toolchain scripts;
  upgraded react to 19.3.x.
- Authored the two-Worker architecture in `cloudflare.config.ts`:
  app Worker (DB/FILES/CACHE/REALTIME/QUEUE/ASSETS bindings) +
  platform Worker (`src/worker/index.ts`: RealtimeDO with websocket
  hibernation, queue consumer with dead-letter queue, 5-minute cron
  sweep). Wired via `auxiliaryWorkers` in `vite.config.ts`.
- Typed platform env; generated `.cloudflare/types`; added
  dev/build/preview/deploy/types/db:* scripts; pinned the local D1
  UUID so cf CLI and bindings share the local database.
- Replaced eslint-config-next (requires `next`) with a flat config:
  typescript-eslint + react-hooks v7 + jsx-a11y, with worker/Node
  script globals; fixed the three findings it surfaced.
- Verified end-to-end on workerd: build, `vite dev` and
  `vite preview` serving every route 200, `/api/health` returning
  `database: ok` against the migrated + seeded local D1.

**Part B — data layer:**

- Drizzle schema for D1 (`src/server/db/schema.ts`): all 17 models +
  normalized expertise join table; TEXT+CHECK enums, JSON-in-TEXT,
  UTC-ms INTEGER timestamps, cascade rules, soft delete, search
  indexes (profession/country/timezone/current status/composite
  roster).
- `migrations/0000_init.sql`: drizzle-generated tables + hand-written
  FTS5 tail (`profiles_fts`, `expertises_fts`, 6 sync triggers);
  applied with `cf d1 migrations apply --local`.
- Deterministic realistic seed (`scripts/seed.mjs` → `db/seed.sql`):
  40 talent across 12 professions / 15 countries + 6 hirers with
  offers, conversations, messages, work histories, reviews, reports,
  notifications. Hit and fixed two generator bugs (SQL NULL
  stringification, event tuple arity) and worked around the local D1
  HTTP API's multi-statement flakiness by applying the local sqlite
  file directly through `node:sqlite`.
- Typed DAL (`src/server/db/queries/*`) + Zod schemas
  (`src/server/schemas`): roster FTS search with filters and
  injection-safe term quoting, atomic status batches, guarded offer
  state machine, messaging batches, reviews/reports/notifications.
- Platform worker refactored onto the DAL; added `sendEmail()`
  (single email interface, Resend provider, dev logging).
- Docs: DATA_MODEL.md (ER diagram + explanation), ADR-0003,
  ARCHITECTURE/deployment/PROJECT_STATE/WORKLOG/CHANGELOG/README/
  .env.example updated.
- Verification: lint, `tsc --noEmit`, build, runtime smoke tests, DB
  counts and FTS queries all pass.

## 2026-12-08 — Phase 1: Foundation and design system

- Scaffolded Next.js 15.5.29 + TS strict + Tailwind 4 via
  `create-next-app` (moved into repo root, package renamed `standby-im`).
- Initialized shadcn/ui (current CLI, radix-nova style) and generated 15
  primitives; customized touch targets (buttons 36/40px, inputs ≥36px at
  16px text, larger switch, Avatar xl) and added a Button `loading` state.
- Authored `src/styles/globals.css`: complete light/dark token set,
  reserved signal green (`--signal`, `--signal-strong`), semantic
  success/warning distinct from the signal, Manrope+Inter font tokens,
  display type scale, breathe keyframes, safe-area utilities, global
  reduced-motion rule.
- Built custom primitives: `StatusPill`, `EmptyState`; wired sonner
  Toaster in the root layout.
- Built the app shell: sticky header, mobile Sheet menu, mobile bottom
  nav (safe-area aware), footer, theme toggle, skip link, logo,
  `app/icon.svg`.
- Authored routes: `/`, `/browse`, `/how-it-works`, `/signin`, `/signup`,
  `/terms`, `/privacy`, `/design`, `not-found.tsx`, `error.tsx`; all
  statically prerendered.
- Tooling: Prettier (+tailwindcss plugin), eslint-config-prettier,
  scripts (`typecheck`, `format`), `.editorconfig`, `.env.example`,
  tsconfig/ESLint scope excludes for sandbox dirs.
- Docs baseline (charter §19): AGENTS.md, docs index, PROJECT_OVERVIEW,
  ARCHITECTURE, deployment, DESIGN_PHILOSOPHY, DESIGN_SYSTEM, section
  docs, ADR-0001/0002, verbatim charter copy, PROJECT_STATE, WORKLOG.
- Verification: lint clean, `tsc --noEmit` clean, production build
  passes (13 routes); screenshots at 360/768/1280/1920 in light+dark; no
  horizontal overflow at 360px; slide-over interaction tested.
- Known advisories documented (ADR 0001): postcss bundled in Next 15.5.29
  (build-time only); fix path is Next 16 at the deployment phase.
