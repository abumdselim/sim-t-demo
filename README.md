# Standby.im

**Show yourself standby and get hired.** A global professional
availability network: publish a profile, flip a live status
(Standby / Hired), and let hirers find you when they need someone ready
right now.

## Stack

Next.js 15 (App Router, Turbopack) · TypeScript strict · Tailwind CSS 4 ·
shadcn/ui · Zod · Prisma + PostgreSQL (Neon) and Auth.js land in later
phases · deploy target: Cloudflare.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional locally; see file for variables
npm run dev                  # http://localhost:3000
```

## Scripts

| Script                 | What it does                   |
| ---------------------- | ------------------------------ |
| `npm run dev`          | Development server (Turbopack) |
| `npm run build`        | Production build               |
| `npm run start`        | Serve the production build     |
| `npm run lint`         | ESLint                         |
| `npm run typecheck`    | `tsc --noEmit`                 |
| `npm run format`       | Prettier (write)               |
| `npm run format:check` | Prettier (check)               |

## Structure

```
src/
  app/         routes (/, /browse, /how-it-works, /design, legal, auth entry)
  components/  ui primitives · layout shell · marketing · design review
  lib/         site config, shared helpers
  server/      server-only modules (validated env)
  styles/      design tokens (globals.css — source of truth)
  types/       domain types (AvailabilityStatus)
docs/          architecture, design system, ADRs, project state, charter
```

## Design system

The review page at **`/design`** renders every token and component state
in both themes. Key rule: the signal green is **reserved for the live
standby state** — see `docs/design/DESIGN_SYSTEM.md` and
`docs/design/DESIGN_PHILOSOPHY.md`.

## Status

Phase 1 (foundation) is complete; the roster itself opens with the
database and search phases. Current truth lives in
`docs/agent/PROJECT_STATE.md`.
