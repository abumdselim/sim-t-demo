# ADR 0001 — Stack and version pins

- Status: Accepted (2026-12-08)
- Context: The project charter pins the stack: Next.js 15 App Router,
  TypeScript strict, Tailwind CSS, shadcn/ui, Prisma + PostgreSQL (Neon),
  Auth.js, Zod, deployable to Cloudflare. Phase 1 needed a working,
  verified scaffold.

## Decision

- Scaffolded with `create-next-app@15.5.29` (pinned), Tailwind CSS v4
  (CSS-first tokens), React 19.1, shadcn/ui initialized with the current
  CLI (radix-nova style, `radix-ui` unified package), Zod 4.6.7,
  next-themes 0.4.6, sonner 2.0.x. Prettier + prettier-plugin-tailwindcss
  - eslint-config-prettier added as dev tooling. `package-lock.json` is
    committed.
- Deviations from "brand-new shadcn defaults" are deliberate: compact
  nova sizes were raised to 36/40px touch targets, inputs render 16px
  text at all breakpoints (iOS focus zoom), Switch enlarged.

## Consequences and known trade-offs

1. **Next 15.5.29 bundled postcss advisories** (GHSA-qx2v-qp2m-jg93,
   GHSA-6g55-p6wh-862q): build-time CSS parsing of our own stylesheets
   only — no untrusted CSS enters the pipeline at runtime. The fix path
   is Next 16.5.1, a breaking major. Decision: stay on the pinned 15
   line for phase correctness, revisit at the deployment phase when the
   OpenNext/Workers toolchain is chosen (that tooling decision may move
   us to 16 deliberately).
2. The current shadcn CLI emits imports from the `cn` package and a
   `shadcn/tailwind.css` import; both are kept as generated (documented in
   ARCHITECTURE).
3. `cn`/`shadcn`/`zod`/`sonner` sit in `dependencies` — harmless
   build-time/runtime mix for an App Router bundle; can be re-split later
   if bundling demands it.
