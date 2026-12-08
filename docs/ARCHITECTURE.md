# Architecture

## Stack (verified installed, see lockfile)

| Layer                    | Choice                                                               | Version            |
| ------------------------ | -------------------------------------------------------------------- | ------------------ |
| App framework            | Next.js 16 API surface via **vinext** (Vite 8) on Cloudflare Workers | vinext 1.4.x       |
| UI runtime               | React (project-owned)                                                | 19.3.x             |
| Language                 | TypeScript (strict)                                                  | 5.x                |
| Styling                  | Tailwind CSS (CSS-first config)                                      | 4.x                |
| Components               | shadcn/ui (radix-nova style, radix-ui unified package)               | current            |
| Validation               | Zod (client and server)                                              | 4.6.x              |
| Database                 | **D1 (SQLite)** via **Drizzle ORM**                                  | drizzle-orm 0.44.x |
| Auth (planned)           | Auth.js with the D1/Drizzle adapter                                  | later phase        |
| Files                    | R2 (`FILES` binding); Cloudflare Images later                        | —                  |
| Cache / rate limits      | KV (`CACHE` binding)                                                 | —                  |
| Realtime                 | Durable Objects (`REALTIME` → RealtimeDO)                            | —                  |
| Background work          | Queues (`QUEUE`) + Cron Trigger (every 5 min)                        | —                  |
| Toasts / theming / icons | sonner / next-themes / lucide-react                                  | current            |
| Tooling                  | `cf` CLI, Cloudflare Vite plugin v2, ESLint 9 (flat), Prettier       | current            |

No Prisma, no Neon, no Node-only dependencies — everything runs in
workerd. Decisions: `adr/0001` (original pins), `adr/0002` (design
tokens), `adr/0003` (the Cloudflare-native retrofit).

## The two Workers

`cloudflare.config.ts` declares both; the Cloudflare Vite plugin
builds them together (`vite.config.ts` → `auxiliaryWorkers`).

1. **`standby-im`** — the vinext app Worker (entrypoint
   `vinext/server/fetch-handler`). Bindings: `DB` (D1), `FILES` (R2),
   `CACHE` (KV), `REALTIME` (Durable Object), `QUEUE` (producer),
   `ASSETS` (static assets, `runWorkerFirst` keeps middleware in front
   of pages).
2. **`standby-im-platform`** — the platform Worker
   (`src/worker/index.ts`): exports `RealtimeDO` (SQLite-backed
   Durable Object for realtime conversation channels), the queue
   consumer (email, sweeps, reindexing), and the cron trigger
   (5-minute standby-expiry sweep). Bindings: `DB`, `QUEUE`,
   `RESEND_API_KEY` (secret).

Bindings are read through the env object:
`import { env } from "cloudflare:workers"`. Typed declarations are
generated into `.cloudflare/types` (by vite dev/build or
`npm run types`).

## Authentication

`@auth/core` runs directly in `/api/auth/[...auth]/route.ts`
(Workers-style Request → Response; the `next-auth` wrapper is
incompatible with vinext). Sessions are JWTs in a secure httpOnly
cookie; `getSession()` decrypts and loads the fresh user row. Password
hashing is WebCrypto PBKDF2 (self-describing hash strings). Email
verification and password reset store SHA-256-hashed single-use tokens
in `verification_tokens`. Turnstile + KV rate limits wrap the auth
entry points; both degrade gracefully when keys are unset in dev.
Details: `adr/0004-authentication.md`.

## Folder structure

```
src/
  app/            # routes (App Router): pages, /api/health, error/not-found
  components/     # ui primitives · layout shell · marketing · design review
  lib/            # site config, shared helpers
  server/
    db/           # schema.ts · client.ts · queries/ (typed DAL)
    schemas/      # Zod input schemas (client + server validation)
    email/        # the single sendEmail() interface (Resend by default)
    env.ts        # validated server env (non-binding vars)
  styles/         # design tokens (globals.css)
  types/          # shared domain types
  worker/         # platform worker: RealtimeDO, queue consumer, cron
docs/             # architecture, data model, design system, ADRs, state
migrations/       # drizzle-generated SQL (FTS5 tail is hand-written)
scripts/          # seed.mjs, d1-query.mjs
```

## Data layer

See [DATA_MODEL.md](DATA_MODEL.md) for the full ER explanation. In
short: 17 models on D1 with TEXT+CHECK enums, JSON-in-TEXT, UTC
millisecond INTEGER timestamps, cascading FKs, soft delete on users
and profiles, normalized expertise catalogue, two FTS5 indexes kept in
sync by triggers, and a typed DAL whose multi-step writes go through
atomic `db.batch()` calls.

## Rendering and caching

All routes currently render in the Worker on demand (no vinext
response/data cache yet — a deliberate choice for this phase; the
caching adapters can be enabled later without app changes). `/design`,
`/signin`, `/signup` are noindexed; everything else is indexable.

## Environment and configuration

- `cloudflare.config.ts` — bindings and Workers (typed via
  `cf/config` builders).
- `.cloudflare/types` — generated env typings (gitignored;
  `npm run types` regenerates).
- `src/server/env.ts` — Zod-validated non-binding env vars.
- `.dev.vars` — local secrets for the plugin's dev server (AUTH_SECRET,
  RESEND_API_KEY, optional OAuth/Turnstile keys); gitignored (template:
  `.dev.vars.example`).

## Known trade-offs

- The D1 local simulation's HTTP API (cf d1 raw) mishandles some
  multi-statement batches, so the seed script writes the local sqlite
  file directly (see `scripts/seed.mjs`).
- KV binding is simulated locally; on first deployment create the
  namespace and set its id in `cloudflare.config.ts`.
- vinext's build-time route classification reports "Unknown" for
  routes that use request APIs; routes then render on demand, which
  is the intended behavior with caching disabled.
