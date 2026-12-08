# Changelog

All notable changes to Standby.im. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.3.0] — 2026-12-08

### Added — Phase 3: Authentication and onboarding

- **Auth**: Auth.js (`@auth/core` + D1 adapter, JWT sessions) with
  email + password (WebCrypto PBKDF2), magic links, optional Google /
  LinkedIn OAuth, Turnstile on auth forms, KV rate limiting, secure
  cookies, CSRF protection, email verification and password reset.
- **Onboarding**: 6-step professional wizard (progress bar, autosave
  to a 30-day draft, timezone auto-detect, R2 photo upload, ID-name
  part with live availability check, review step) publishing to the
  roster with a completeness score; 2-step hirer setup; incomplete
  onboarding resumes on the next login.
- **Pages**: /sign-in, /sign-up (role choice), /verify-email,
  /forgot-password, /reset-password, /account, public profiles at
  /p/[slug]; old /signin and /signup paths redirect.

## [0.2.0] — 2026-12-08

### Changed — Phase 2: Cloudflare retrofit and D1 data layer

- **Stack**: the app now runs the Next.js 16 API surface via vinext
  (Vite 8) on Cloudflare Workers — the `next` package is removed.
  Bindings (D1, R2, KV, Durable Objects, Queues) are declared in a
  typed `cloudflare.config.ts` and read through the env object;
  local dev and preview run on the real Workers runtime.
- **Platform Worker**: `RealtimeDO` (websocket hibernation), queue
  consumer with dead-letter queue, 5-minute cron sweep of expired
  standby signals; `/api/health` database probe.
- **Data layer**: Drizzle schema for D1 — all 17 models with CHECK
  enums, JSON text columns, UTC-ms integer timestamps, cascades,
  soft delete, search indexes; FTS5 profile and expertise search with
  trigger sync; typed data-access layer with Zod schemas and atomic
  D1 batch writes; deterministic realistic seed (40 talent, 12
  professions, 15 countries) and `db:*` scripts.
- **Email**: single `sendEmail()` interface (Resend provider,
  dev-logging without a key).

## [0.1.0] — 2026-12-08

### Added — Phase 1: Foundation and design system

- Next.js 15.5.29 scaffold (App Router, Turbopack, TypeScript strict,
  ESLint 9, Prettier, absolute imports, `/src` structure).
- Design-token foundation in `src/styles/globals.css`: full light and
  dark themes, reserved signal green for the standby state, semantic
  destructive/success/warning, Manrope + Inter type, 4px spacing scale,
  8px radius family, elevation levels, breathe animation, safe-area
  utilities, reduced-motion support.
- UI primitives: Button (with loading state), Input, Textarea, Select,
  Checkbox, Switch, Badge, Avatar (sm/default/lg/xl), Card, Tabs, Dialog,
  Sheet, Toaster, Skeleton, Pagination, Label, Separator, plus custom
  StatusPill and EmptyState.
- App shell: sticky header, mobile slide-over menu, mobile bottom
  navigation, footer with legal links, theme toggle, skip-to-content.
- Routes: home, `/browse` (empty state), `/how-it-works`, `/signin`,
  `/signup`, `/terms` (draft), `/privacy` (draft), `/design` (noindexed
  review page), branded 404 and error pages.
- Documentation baseline: architecture, design system, ADRs, project
  state, worklog, verbatim charter copy.
