# Architecture

## Stack (verified installed, see lockfile)

| Layer              | Choice                                                 | Version     |
| ------------------ | ------------------------------------------------------ | ----------- |
| Framework          | Next.js (App Router, Turbopack)                        | 15.5.29     |
| UI runtime         | React                                                  | 19.1.0      |
| Language           | TypeScript (strict)                                    | 5.x         |
| Styling            | Tailwind CSS (CSS-first config)                        | 4.x         |
| Components         | shadcn/ui (radix-nova style, radix-ui unified package) | 4.24.x      |
| Icons              | lucide-react                                           | 1.89.x      |
| Theming            | next-themes (class strategy)                           | 0.4.6       |
| Validation         | Zod                                                    | 4.6.7       |
| Toasts             | sonner                                                 | 2.0.x       |
| Lint / format      | ESLint 9 (flat config) + Prettier + tailwindcss plugin | current     |
| Database (planned) | PostgreSQL on Neon via Prisma                          | later phase |
| Auth (planned)     | Auth.js                                                | later phase |
| Deploy (planned)   | Cloudflare via OpenNext                                | later phase |

Pinned versions and the reasoning live in `adr/0001-stack-and-versions.md`.

## Folder structure

```
src/
  app/            # routes (App Router): pages, layout, icon.svg, error/not-found
  components/
    ui/           # primitives (shadcn-generated + customized + StatusPill, EmptyState)
    layout/       # app shell: header, mobile menu, bottom nav, footer, theme toggle, skip link, logo
    marketing/    # page-level composites (PreLaunchPanel)
    design/       # /design review page sections
  lib/            # site config, shared utilities
  server/         # server-only modules (env validation; db/auth arrive later)
  styles/         # globals.css — the design-token source of truth
  types/          # shared domain types (AvailabilityStatus)
docs/             # charter copy, architecture, design system, ADRs, state
```

## Rendering strategy

Everything is statically prerendered today (`○ Static` for all routes):
the foundation has no server data. Pages that gain data (roster search,
profiles) will choose per-route rendering in their own phases; the design
system and app shell impose no global dynamic boundary.

## Data model (planned — written down now so the tokens are stable)

Core entities for later phases: `Profile` (profession, skills, rate,
region), `AvailabilityStatus` (enum: `standby | hired`, with timestamp —
the type already exists in `src/types/index.ts`), `Hirer`, `ContactRequest`.
Schema lands with the database phase; nothing here is implemented yet.

## Environment and configuration

`src/server/env.ts` is the single validated entry point for server
environment variables (Zod schema, fail-fast). Current variables: see
`.env.example`. Client-exposed values must be `NEXT_PUBLIC_*`; everything
else stays server-only.

## Known trade-offs

- Next 15.5.29 ships a bundled postcss with two known advisories
  (build-time CSS parsing; no untrusted CSS enters the pipeline). The fix
  requires Next 16 — see `adr/0001-stack-and-versions.md` for the decision
  to stay pinned and revisit at the deployment phase.
- `cn` and `shadcn` appear in `dependencies` because the current shadcn
  CLI generates imports from the `cn` package and `shadcn/tailwind.css`;
  both are build-time concerns and harmless here.
