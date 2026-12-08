# Worklog

Append one entry per task. Newest first.

## 2026-12-08 — Phase 3: Authentication and onboarding

**Auth (ADR-0004):**

- vinext's compatibility check flags the `next-auth` wrapper as
  incompatible — switched to `@auth/core` + `@auth/drizzle-adapter`
  mounted Workers-style at `/api/auth/[...auth]` (typed config,
  `basePath: "/api/auth"`, JWT sessions, `trustHost`, secure cookies).
- Credentials provider with WebCrypto PBKDF2 password hashing
  (self-describing hash strings, constant-time verify); email magic
  link via an inline email provider (avoids @auth/core's nodemailer
  import, which cannot bundle for workerd); Google + LinkedIn OAuth
  included only when their secret bindings are set.
- Turnstile verification on sign-up/sign-in/reset + KV fixed-window
  rate limits (CACHE binding); secure httpOnly cookies (Auth.js
  defaults); server actions inherit Next's origin-based CSRF protection
  and Auth.js has its own CSRF token flow.
- Migration 0001: users.role/password_hash, verification_tokens,
  profiles.published_at + onboarding_step, hirer_profiles; fixed a
  broken drizzle-kit data-copy statement by hand.

**Pages and flows:**

- /sign-in (password + magic-link tabs, OAuth buttons, Turnstile,
  inline validation, clear error copy), /sign-up (role choice cards →
  details), /verify-email (token consume / sent state / invalid link),
  /forgot-password, /reset-password; /signin + /signup now redirect.
- Professional wizard (/onboarding): 6 steps with progress bar,
  autosave to a KV draft (30-day TTL), timezone auto-detect with
  searchable list, photo upload to R2 via /api/files, ID-name-part
  availability check with suffix suggestions, review step with
  jump-to-fix, publish (profile + expertise links + experiences +
  certificates + first status event in atomic D1 batches, draft
  removed last so retries are safe), completeness % everywhere.
- Hirer setup (/onboarding/hirer): 2 steps (individual/company →
  company details) writing hirer_profiles.
- /account overview (verification state, completeness, resume/publish
  links, hirer setup nudge); public profile /p/[slug] (identity card,
  status pill with the reserved signal green, skills, experience,
  certificates, ratings, sign-in-gated contact CTA); session-aware
  header + mobile nav + sign-out.

**Verified in the browser (agent-browser e2e):** credentials sign-in
(right and wrong password), magic link from the dev email log,
verification-link consumption (and single-use rejection), password
reset form → new hash → sign-in with the new password, full wizard
run through publish (profile 100%, STANDBY event, R2 photo serving
via /api/files, expertise/experience rows), hirer signup → verify →
2-step setup → roster. HTTP-level curl checks: CSRF, protected-route
redirects, session cookie issuance, sign-out. Two real bugs found and
fixed: Set-Cookie is not applied on redirect:"manual" browser fetches
(switched to follow + URL-based error detection), and the photo URL
schema rejected relative /api/files paths.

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
