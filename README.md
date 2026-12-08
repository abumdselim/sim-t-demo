# Standby.im

**Show yourself standby and get hired.** A global professional
availability network: publish a profile, flip a live status
(Standby / Hired), and let hirers find you when they need someone
ready right now.

## Stack

Cloudflare-native: Next.js 16 (App Router) on Workers via vinext ·
TypeScript strict · Tailwind CSS 4 · shadcn/ui · Zod · D1 (SQLite) with
Drizzle ORM · R2 files · KV cache and rate limits · Durable Objects
realtime · Queues + Cron background work · Auth.js in a later phase.

## Getting started

```bash
npm install
npm run dev          # vite dev on the Workers runtime (workerd)
```

Local resources (D1, R2, KV, DOs, Queues) are simulated in
`.cloudflare/state` — no Cloudflare account needed.

### Database

```bash
npm run db:migrate   # apply migrations/ to the local D1
npm run db:seed      # deterministic local seed (destructive)
npm run db:generate  # generate SQL from the Drizzle schema
node scripts/d1-query.mjs "SELECT ..."   # ad-hoc local query
```

## Scripts

| Script                                  | What it does                                                |
| --------------------------------------- | ----------------------------------------------------------- |
| `npm run dev`                           | Development server (workerd via the Cloudflare Vite plugin) |
| `npm run build`                         | Production build (both Workers)                             |
| `npm run preview`                       | Serve the built Worker locally                              |
| `npm run deploy`                        | Deploy to Cloudflare Workers                                |
| `npm run lint` / `typecheck` / `format` | Quality gates                                               |
| `npm run types`                         | Regenerate `.cloudflare/types` binding typings              |
| `npm run db:*`                          | Migrations, seed, schema generation, studio                 |

## Structure

```
src/
  app/         routes (/, /browse, /sign-in, /sign-up, /onboarding,
               /account, /p/[slug], /api/auth, /api/files, …)
  components/  ui · layout · auth forms · onboarding wizard
  server/      db (schema + typed DAL) · Zod schemas · auth · sendEmail()
  worker/      platform worker: RealtimeDO, queue consumer, cron sweep
  styles/      design tokens (globals.css — source of truth)
  types/       domain + onboarding types
docs/          architecture, data model (ER), design system, ADRs, state
migrations/    D1 SQL (FTS5 tail hand-written — see docs/DATA_MODEL.md)
```

## Design system

The review page at **`/design`** renders every token and component
state in both themes. Key rule: the signal green is **reserved for
the live standby state** — see `docs/design/`.

## Status

Phase 3 (authentication + onboarding) is complete: sign-up with role
choice, email + password (WebCrypto PBKDF2), magic links, OAuth
buttons when configured, email verification, password reset, the
6-step professional wizard with autosave, and 2-step hirer setup.
Current truth: `docs/agent/PROJECT_STATE.md`.
