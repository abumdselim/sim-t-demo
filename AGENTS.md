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
4. `docs/ARCHITECTURE.md` — stack, versions, structure, data classification.
5. `docs/agent/WORKLOG.md` — append a dated entry for every task.

## Hard rules (short list — the charter is authoritative)

- Never invent facts, numbers, dates, or references; verify commands and
  APIs; use official sources.
- Deliver to `/home/z/my-project/download/` for user-facing artifacts; the
  repo itself lives at the project root.
- Scripts that generate documents or charts are persisted under
  `/home/z/my-project/scripts/`, not run inline.
- Verification before "done": lint, `tsc --noEmit`, `next build`, then a
  visual check of what changed. A passing build is not proof the UI is
  right — look at it.
- The status signal (green) is reserved; `--success` is a separate token.
- Every form is validated on the client **and** the server (Zod schemas).
- WCAG 2.2 AA is a floor: labels, visible focus, 24px+ targets where
  feasible, `prefers-reduced-motion` respected, meaning never conveyed by
  color alone.

## Commands

```bash
npm run dev          # develop (Turbopack)
npm run build        # production build
npm run start        # serve the production build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run format       # Prettier (write)
npm run format:check # Prettier (check)
```

## Stack pins

See `docs/adr/0001-stack-and-versions.md`. In short: Next 15.5.29, React
19.1, Tailwind CSS 4, shadcn/ui (radix-nova style), TypeScript strict,
Zod 4. Deployment target is Cloudflare via OpenNext (wiring lands in a
later phase).
