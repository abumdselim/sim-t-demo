# Standby.im — Start Report

**Charter §3.8 · Mode A (New) · Scale: Medium (SaaS MVP) · 2026-12-08**
**No code changed — awaiting your approval (charter §3.8 STOP).**

---

## 0. Role

I am operating as your one-person software company. This turn the CTO / PM / architect / creative-director seats are active for scoping; engineering and QA activate on approval. Every fast-moving stack fact below was verified today against official docs and the npm registry — nothing below is from memory.

## 1. Capabilities (charter §3.1)

**Available in this sandbox:**
- File read/write, git, full shell. Node 24.23.0, npm 11.21.3.
- npm registry reachable (verified — live version lookups below).
- Web search + official-docs fetching (used for §4).
- A headless-browser skill for responsive screenshots (will confirm at P0; screenshots at 320→1920 px each UI phase).

**Not available here without you:**
- **No live database**: no Postgres, Docker, or psql in the sandbox. The sandbox `.env` `DATABASE_URL` is a placeholder pointing at a nonexistent local SQLite file (`db/custom.db` absent). Risk if left: local dev crashes. I will replace it with your Neon connection string. Without it, DB roundtrip tests and migrations stay **unverified** (I'll hand you exact commands).
- **Cloudflare deploys**: `wrangler` runs via npx, but deploying needs your Cloudflare account token.
- **Email**: needs a Resend API key + standby.im DNS (SPF/DKIM) setup.
- **Real devices**: none. Responsive checks are emulated; you get a real-device checklist at each UI gate.

## 2. Mode, scale, coverage ledger (§3.2–3.4)

**Mode A — New.** Evidence: the repo contains exactly 4 project files and zero product code:

```
.env              # 1 key (DATABASE_URL — placeholder, see §1)
.gitignore        # ignores skills/, node_modules/
download/README.md# sandbox scaffold
upload/0 MASTER.md# the charter (read in full)
```

**Scale — Medium** (web app / SaaS MVP → full §19 doc set and process).

**Coverage ledger:** 4/4 accounted — `upload/0 MASTER.md` read in full; `.gitignore` read in full; `download/README.md` read in full (sandbox scaffold, 1 line); `.env` **keys only** (values are secrets — not read or copied). `skills/` = sandbox tooling, inventoried only, not product code. Totals match inventory.

## 3. Product, users, business goal

**Standby.im — "Show yourself standby and get hired."** A global professional availability network. Any professional, anywhere, publishes a profile plus a live status — **I'm Standby** (available now) or **Hired** — and hirers search and hire them on contract or other terms.

**The wedge:** every job board and professional network shows what people have *done*, never whether they're available *right now*. Standby.im turns availability into a first-class, live, searchable, shareable signal. Profile = credibility. Status = urgency. Search = demand. The status light is the product.

**Users:**
- **Professionals (supply side):** freelancers, contractors, consultants, people between roles — any profession, worldwide. Pains: feast-famine cycles, slow pipelines, cold-outreach noise. Job-to-be-done: signal readiness once; be found by hirers who need someone now.
- **Hirers (demand side):** startups, agencies, SMEs, project owners covering a gap, a leave, or a surge. Pains: job posts take weeks; agency markups are steep. Job-to-be-done: find capable people who are free *now*.
- **Admin (us):** moderation, reports, listing quality.

**Business goal:** become the fastest matching layer between immediate contract demand and immediately available professionals.

**MVP success criteria (functional):** a professional goes from signup to a published, shareable, live-status profile in one short session; a hirer finds and contacts a standby professional in one session; status changes propagate to public pages and OG immediately; installable PWA; WCAG 2.2 AA; zero invented stats/testimonials anywhere.

**Cold-start strategy (supply first):** public, SEO'd profile pages (`standby.im/@handle`) with a live status badge worth sharing in email signatures, LinkedIn, and X — hirers get pulled in organically. The full directory is browsable **without an account** (contacting requires a free hirer account), so day-1 value is a searchable roster. Monetization deferred (Q4).

## 4. Stack verification (official docs + npm registry, 2026-12-08)

| # | Decision | Verified fact (source) | Consequence |
|---|----------|------------------------|--------------|
| 1 | Cloudflare adapter | Cloudflare's default Next.js path is now **vinext**, but it is **beta** and reimplements the **Next.js 16** API surface; OpenNext is the documented fallback (developers.cloudflare.com) | Your pin is Next 15 → use **@opennextjs/cloudflare**; revisit vinext once GA and we move to Next 16 |
| 2 | Next.js 15 support | OpenNext: "All minor and patch versions of Next.js 16 and the **latest minor of Next.js 15** are supported" (opennext.js.org) | Pin **next 15.5.29** (latest 15.5.x — the supported minor). Next's latest is 16.5.1; your pin stays 15 |
| 3 | Auth | Auth.js v5 is still `next-auth@beta` (5.0.0-beta.32); "The Auth.js project is now part of Better Auth", with an official migration guide (authjs.dev) | Decision **Q1** below. Recommended: **Better Auth** — actively maintained successor; your pinned Auth.js remains viable if you prefer |
| 4 | ORM on Workers | Prisma's official edge path is **Prisma 7 + `@prisma/adapter-neon` (HTTP)**; migrations run off-Workers against the DB; **3 MB compressed** bundle limit on the Workers free plan (prisma.io docs; OpenNext docs agree: 3 MB free / 10 MB paid) | Pin **Prisma 7.10.1**. Prisma 8 is at RC **and** Better Auth's Prisma adapter supports 7 only → stay on 7. Expect the Workers **Paid** plan at launch; the P0 smoke deploy measures the real bundle |
| 5 | Better Auth + Prisma | Official adapter `@better-auth/prisma-adapter`, targets Prisma 7 + PostgreSQL (better-auth.com) | Compatible with the stack. Magic-link / email-verification / OAuth provider APIs get re-verified in P0 before any auth code is written |

**Version pins (npm registry, today):** next 15.5.29 · @opennextjs/cloudflare 1.20.20 · prisma + @prisma/client + @prisma/adapter-neon 7.10.1 · better-auth 1.7.30 (or next-auth 5.0.0-beta.32) · tailwindcss 4.3.5 · zod 4.6.7 · resend 6.43.0 · wrangler 4.172.0.

## 5. Proposal (charter §3.5)

### 5.1 MVP scope

**In:**
- **Auth:** email magic link + Google OAuth (final mix per Q1); mandatory email verification before publishing.
- **Profile:** handle (`standby.im/@handle`), name, headline, profession (taxonomy), up to 10 skills, bio, optional rate range + ISO currency, country/city, timezone (local time shown to hirers), languages, links (website/LinkedIn/GitHub/portfolio), optional avatar URL; publish/unpublish.
- **Live status:** one-click toggle **I'm Standby / Hired**; status history; "standby since" display; email confirmation on change; status on public page, OG image, and directory.
- **Public profile:** status-first layout, `schema.org/Person` markup, share/OG, per-profile noindex option.
- **Directory (`/browse`):** keyword search (headline, profession, skills, name); filters (status — default standby-only, profession, country, rate band); sort (newest standby, recently updated, newest); pagination; anonymous browsing allowed.
- **Hirer flow:** free hirer account; contact request (message + contact details) behind Turnstile + rate limits; relayed by email to the professional's registered address; professional replies from their own inbox; contact log both sides; decline/block.
- **Trust & safety:** email verification, profile reporting, admin moderation queue, DB-backed rate limits, safe error messages.
- **Platform:** light/dark tokens, installable PWA (manifest, icons, offline fallback), 404/500 pages, sitemap/robots, Terms/Privacy **drafts** (marked for your counsel), full §19 doc set.
- **Quality gates every phase:** lint, `tsc --noEmit`, unit tests for critical logic, production build, responsive screenshots 320→1920, WCAG spot audits.

**Out (deliberately later):** in-app inbox/chat, payments/booking/escrow, availability calendar, org/team hirer accounts, verified-credential badges, reviews, saved-search alerts, avatar file upload (R2), i18n, analytics, public API, native apps.

### 5.2 Phases (each ends deployable + docs updated)

| Phase | Delivers | Gate |
|-------|----------|------|
| **P0 Foundation** | Charter copied verbatim to `docs/agent/MASTER_PROMPT.md`; `AGENTS.md`; docs baseline (§19); Next 15.5 strict-TS scaffold; Tailwind 4 + shadcn/ui; Zod env validation; Prisma 7 + Neon adapter wiring; auth skeleton; design tokens (both themes); base layout/nav/footer; CI (lint/types/build); `wrangler.jsonc` + OpenNext; **smoke deploy with DB roundtrip before any feature work** | Deployed app reads from Neon |
| **P1 Identity & profiles** | Full auth (magic link + Google per Q1), email verification; profile create/edit with shared client+server Zod; handle reservation; public profile page; dashboard | Signup → published profile end-to-end |
| **P2 Live status** | Toggle + history + on-demand revalidation ("available since"); email confirmation; status in OG | Toggle visible on public page + OG immediately (automated test) |
| **P3 Directory & search** | `/browse` with filters/sort/pagination; profession landing pages (SEO); sitemap/robots; empty/loading/error states | Server-rendered search at 320 px; Lighthouse mobile pass |
| **P4 Contact & trust** | Hirer accounts; contact requests (Turnstile + rate limits + email relay); contact log; report flow; admin moderation queue; legal drafts | Abuse paths tested (limits enforced, unverified can't publish, blocked can't contact) |
| **P5 PWA + release** | Service worker + offline fallback + install UX; performance pass (LCP/INP/CLS); WCAG 2.2 AA audit; §12 release audit; feature/deployment/design docs complete; CHANGELOG | §17 Definition-of-Done checklist green |

### 5.3 Architecture

- **Rendering:** marketing pages static; `/browse` + profile pages ISR with **on-demand `revalidateTag` on every status/profile change** (freshness is the product), 60 s fallback TTL; dashboard dynamic.
- **Data flow:** Server Components query a server-only Prisma module; mutations via Server Actions only; one Zod schema per action, shared by the client form and server handler (`features/<domain>/schemas.ts`); a thin typed action wrapper (auth + parse + safe errors) — no extra dependency.
- **Authz:** session checked server-side per action and per object; roles from DB; admin routes role-gated; UI hiding is never the control.
- **Search (MVP):** Postgres `ILIKE` + array-contains + composite/GIN indexes; keyset pagination; no external search service.
- **Email:** a mail service module wrapping Resend; templates for magic link, verification, contact request, status confirmation; dev mode logs clearly labeled (never active in prod).
- **PWA:** manifest + hand-rolled minimal service worker (app shell + offline fallback page); iOS splash + install instructions.
- **OG images:** static branded OG baseline; dynamic per-profile OG via `next/og` **only if** verified under OpenNext during P2 (else static stays).
- **Theming:** CSS-variable tokens, light/dark, no-flash bootstrap, system preference + manual toggle persisted in a cookie.
- **Monorepo:** no — single deployable app; no shared packages yet (justified).

### 5.4 Data model (draft, Prisma 7 / Postgres)

- **User** — id, email (unique), emailVerified, name, role `PROFESSIONAL|HIRER|ADMIN`, image, timestamps.
- Auth tables per chosen library (session/account/verification; generated by its CLI into the Prisma schema).
- **Profile** — id, userId (unique FK), handle (unique), headline, bio, profession, skills String[] (GIN), country, city, timezone, rateMin?, rateMax?, currency, languages String[], links Json (validated), avatarUrl?, status `STANDBY|HIRED`, statusUpdatedAt, isPublished, timestamps. Indexes: `(status, statusUpdatedAt)`, `(profession)`, `(country)`, GIN(skills).
- **AvailabilityEvent** — id, profileId FK, status, createdAt. Index `(profileId, createdAt)`. Powers "standby since" and history.
- **ContactRequest** — id, profileId FK, senderUserId FK, message (length-capped), status `NEW|REPLIED|DECLINED`, createdAt, respondedAt. Indexes `(profileId, createdAt)`, `(senderUserId, createdAt)` (rate limits + logs).
- **SavedProfile** — hirerUserId + profileId composite PK, createdAt (hirer bookmarks).
- **Report** — id, reporterUserId, profileId, reason, details, status `OPEN|RESOLVED|DISMISSED`, createdAt, resolvedAt.
- Professions taxonomy, currencies, rate bands: constants in `src/content/` — not DB tables.

### 5.5 Repository structure (charter §5, adapted to Next.js conventions)

```
src/
  app/                 # routes only: (marketing) (auth) (app) admin/ api/ robots sitemap manifest
  features/            # auth/ profiles/ status/ search/ contact/ admin/ — components, actions.ts, schemas.ts, types.ts
  components/{ui,layout}
  server/              # db/ auth/ services/ mail/ — server-only
  lib/  config/  content/  styles/  types/
prisma/                # schema.prisma + migrations (tool convention; queries live in src/server/db)
public/                # icons, manifest, sw.js, og images
docs/  scripts/  tests/ .github/workflows/
AGENTS.md README.md CHANGELOG.md .env.example .gitignore .editorconfig package.json
```

Product repo at `/home/z/my-project` root (git already initialized); `.gitignore` extended so sandbox dirs (`upload/`, `download/`, `skills/`) stay out of the product repo.

### 5.6 Design direction (needs your pick — charter §7.2)

**One-line concept — "The live roster":** Standby.im feels like a calm, institutional roster of ready professionals; one steady green signal means *available now*, and everything else stays quiet so the signal carries.

| Direction | Feel | Key choices |
|-----------|------|-------------|
| **A. Roster / Signal (recommended)** | Corporate, trustworthy, calm — exactly your brief | Graphite/slate neutrals + generous space; availability green reserved **only** for the standby state; humanist sans UI + confident serif display headlines + tabular numerals; directory rows read like a departure board (name · role · location · rate · status); motion minimal — only the status dot "breathes" (respects reduced-motion) |
| **B. Ledger / Institutional** | Formal financial-services air | Paper tones, deep navy + amber signal, serif-led, more traditional and conservative |
| **C. Operations console** | Utilitarian, data-dense internal tool | Mono-led, gray + green, strongest status metaphor, least warmth for a global professional audience |

Recommendation: **A**. It passes the charter swap test — the roster + steady green standby signal is Standby.im's own; another business's logo and text would not fit. No purple-blue gradients, glow blobs, centered-hero-and-three-icon-cards clichés, emoji icons, or invented social proof. Full tokens, states, and motion rules land in `docs/design/` at P0.

### 5.7 Copy plan

Voice: plain, respectful, confident — zero hype. Canonical status labels: **"I'm Standby" / "Hired"** (I read "Im Standby" as the apostrophe form — confirm). Every surface written, no lorem ipsum: home (both audiences), how-it-works, browse, profile, auth screens, dashboard, contact flow, all emails, empty/error/edge states, legal **drafts**, metadata, OG, 404/500. Errors follow what-happened + how-to-fix, no blame. SEO: per-page titles/descriptions, `schema.org` Person + WebSite SearchAction + BreadcrumbList, sitemap, clean URLs.

### 5.8 Deployment & environments

- **Target:** Cloudflare Workers + Static Assets via `@opennextjs/cloudflare`; `wrangler.jsonc` with `nodejs_compat` + current compatibility date.
- **Environments:** local (`.dev.vars` + Neon branch), staging (Neon branch, preview), prod (Neon branch). Isolated data per environment.
- **Migrations:** `prisma migrate deploy` as an explicit pre-deploy step — prod runs get your explicit approval each time (charter §16).
- **Secrets:** `wrangler secret put` in prod; `.env.example` documents all vars; nothing secret in the repo.
- **Hardening:** CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`; private source maps; Turnstile per environment.
- **Rollback & recovery:** `wrangler rollback` + migration recovery steps documented in `docs/deployment.md`.
- **Cost watch:** Workers Paid plan expected at launch (3 MB free-plan compressed bundle vs Prisma weight — measured at the P0 smoke deploy, before you commit to a plan).

### 5.9 Security & privacy (charter §11–§12)

Server-enforced authn/authz on every action and object; HttpOnly + Secure + SameSite session cookies; Zod server-side on every input; rate limits in DB (auth: per-IP + per-email; contact: per-user per-day; toggle: per-user); Turnstile on signup + contact; safe error messages (no stack traces, no raw DB errors); **data classification** recorded in `ARCHITECTURE.md` — public (directory/profiles) / authorized-user (own dashboard, contact log) / server-only (emails, rate counters, internal IDs); `NEXT_PUBLIC_*` audit at every phase; nothing sensitive in logs, `robots.txt` hides nothing; minimal personal data collected; unpublish + account deletion with cascade (GDPR-friendly).

### 5.10 Risks (ranked)

| Rank | Risk | Mitigation |
|------|------|------------|
| Critical | Worker bundle size vs Prisma (3 MB free compressed / 10 MB paid) | Measure at P0 smoke deploy **before feature work**; budget for Workers Paid; alert if > 5 MB |
| Critical | Adapter-stack freshness (vinext beta; OpenNext feature gaps possible) | Pin versions; OpenNext is Cloudflare's documented path for Next 15; `npx vinext check` + OpenNext known-issues reviewed at P0; smoke deploy first |
| High | Auth library flux (Auth.js → Better Auth transition) | Decide now (Q1); isolate all auth behind `src/server/auth` so a future swap is contained |
| High | Email deliverability (magic links + contact relay) | SPF/DKIM/DMARC on standby.im + Resend domain verification at P1; deliverability is a launch blocker |
| High | Open-signup abuse (fake profiles, contact spam) | Email verification to publish, Turnstile, rate limits, report + moderation queue from day 1 |
| Medium | Status freshness vs caching bugs | Automated test: toggle → public page + OG revalidate; short fallback TTL |
| Medium | Directory SEO at scale | Sitemap pagination, crawl-budget-aware profession pages |
| Medium | `next/og` support under OpenNext | Verified in P2; static OG fallback decided then |
| Low | iOS PWA quirks (no install prompt API) | In-UI install instructions |
| Low | `.im` TLD perception | The domain *is* the brand ("standby.im" = "I'm standby"); calm corporate design carries trust |

### 5.11 Beyond MVP (roadmap)

In-app messaging inbox → availability calendar/scheduling → org hirer accounts → payments/booking → verification badges → saved-search alerts → R2 avatar uploads → i18n → public API. Order revisited after launch data.

## 6. Decisions needed (answer once — I never re-ask)

| # | Question | Recommendation | Default if you don't answer |
|---|----------|----------------|------------------------------|
| Q1 | **Auth library** — your context pins Auth.js; its own docs now steer to Better Auth (§4 row 3). | **Better Auth 1.7.30** (active successor, official Prisma 7 adapter) | **Keep your pin: Auth.js 5.0.0-beta.32** — I won't change your stated stack without your yes |
| Q2 | Email provider | Resend | Resend |
| Q3 | Contact model | Contact form → email relay + stored log (no in-app inbox in MVP) | Email relay |
| Q4 | Monetization at MVP | None — free both sides, no pricing pages | None |
| Q5 | Design direction | A. Roster / Signal | A |

**Decisions I've already made (change any):** English-only UI for MVP; avatars via initials + optional URL (no file upload — R2 later); platform is a discovery + contact layer only, contracting/payments happen off-platform; repo at workspace root with sandbox dirs gitignored; status label spelled "I'm Standby".

## 7. Plan once approved (first working sessions)

**Session 1 (P0):** verbatim charter copy → `docs/agent/MASTER_PROMPT.md`; `AGENTS.md`; docs baseline (§19.1); scaffold (all files in §5.5); tokens; Prisma schema v1 (§5.4); env validation; CI; `wrangler.jsonc`; **smoke deploy + DB roundtrip**. **Session 2 (P0 close → P1):** auth complete + profile CRUD + public page. Then one phase per session roughly (§5.2).

**Verification at every phase:** `npm run lint` · `npx tsc --noEmit` · `npm test` (vitest, critical logic + every fixed bug) · `npm run build` · responsive screenshots 320/375/430/768/1024/1440/1920 · WCAG spot audit · staging deploy where credentials allow. If you provide no Neon URL / CF token, P0 still completes with build + tests passing locally; DB roundtrip and deploy get marked **unverified** with the exact commands for you to run.

## 8. New environment variables (planned — exact names locked at P0 once Q1 is decided)

| Variable | Purpose | Where set |
|----------|---------|-----------|
| `DATABASE_URL` | Neon Postgres connection (replaces the sandbox placeholder) | `.env` local · `.dev.vars` · `wrangler secret` |
| `AUTH_SECRET` (Auth.js) or `BETTER_AUTH_SECRET` | Session/token signing | `.env` · `wrangler secret` |
| `NEXT_PUBLIC_APP_URL` (+ provider-required URL var) | Canonical app URL for links, OAuth, sitemap | all environments |
| `RESEND_API_KEY` | Transactional email | `.dev.vars` · `wrangler secret` |
| `EMAIL_FROM` | Verified sender address | all environments |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` | Bot protection (signup, contact) | all environments |

## 9. Approvals requested

1. **Scope + phases** (§5.1–5.2) — approve / amend.
2. **Q1–Q5** — answer, or reply **"Proceed with recommendations"** (uses Better Auth, Resend, email relay, no monetization, Direction A), or **"Proceed with defaults"** (keeps Auth.js as pinned).
3. **Design direction** A / B / C.
4. **Repo location** at workspace root (§5.5) — yes/no.

On approval I start **P0 immediately**; the next thing you receive is the P0 Task Report (charter §18).
