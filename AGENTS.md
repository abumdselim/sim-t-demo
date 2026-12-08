# AGENTS.md — Standby.im

Standby.im ("Show yourself standby and get hired.") is a global
professional availability network. Professionals anywhere in the world
publish a profile and a live status — **Standby** or **Hired** — and hirers
search the roster and contact them on contract or other terms.

## Read first

1. `docs/agent/MASTER_PROMPT.md` — the project master prompt (verbatim copy
   of the user's charter). It is the highest authority after the user.
2. `docs/agent/PROJECT_STATE.md` — current phase, what exists, what is next.
3. `docs/design/DESIGN_SYSTEM.md` — tokens and component inventory. The
   `signal` green is **reserved for the live standby state only**.
4. `docs/ARCHITECTURE.md` — stack, the two Workers, configuration.
5. `docs/DATA_MODEL.md` — ER diagram, entity explanations, search design.
6. `docs/agent/WORKLOG.md` — append a dated entry for every task.

## Hard rules (short list — the charter is authoritative)

- Never invent facts, numbers, dates, or references; verify commands and
  APIs; use official sources.
- Deliver to `/home/z/my-project/download/` for user-facing artifacts; the
  repo itself lives at the project root.
- Scripts that generate documents or charts are persisted under
  `/home/z/my-project/scripts/`, not run inline.
- **Workers-compatible code only**: no native Node modules, no Prisma,
  no Neon. Bindings are declared in `cloudflare.config.ts` and read
  through `env` from `cloudflare:workers`.
- Transactional email goes through the single `sendEmail()` interface
  (`src/server/email/send-email.ts`) — never import a provider directly.
- Verification before "done": lint, `typecheck`, `build`, then run the
  app (`dev`/`preview`) and look at it. A passing build is not proof.
- The status signal (green) is reserved; `--success` is a separate token.
- Every form is validated on the client **and** the server (Zod schemas
  in `src/server/schemas`).
- Multi-step database changes go through the DAL's atomic
  `db.batch([...])` calls — never fire-and-forget sequences.
- WCAG 2.2 AA is a floor: labels, visible focus, 24px+ targets where
  feasible, `prefers-reduced-motion` respected, meaning never conveyed by
  color alone.

## Commands

```bash
npm run dev          # vite dev on the Workers runtime (workerd)
npm run build        # production build (both Workers)
npm run preview      # serve the built Worker locally
npm run deploy       # deploy to Cloudflare Workers
npm run lint         # ESLint
npm run typecheck    # vinext typegen + tsc --noEmit
npm run format       # Prettier (write)
npm run format:check # Prettier (check)
npm run types        # regenerate .cloudflare/types
npm run db:migrate   # apply migrations to local D1
npm run db:seed      # deterministic local seed (destructive)
```

## Stack pins

See `docs/adr/0003-cloudflare-native-retrofit.md` (current) and
`docs/adr/0001-stack-and-versions.md` (superseded pins). In short:
Next.js 16 API surface via vinext on Cloudflare Workers, React 19.3,
Tailwind CSS 4, shadcn/ui, TypeScript strict, Zod 4, D1 + Drizzle,
R2/KV/Durable Objects/Queues/Cron through `cloudflare.config.ts`.
