# Worklog

Append one entry per task. Newest first.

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
