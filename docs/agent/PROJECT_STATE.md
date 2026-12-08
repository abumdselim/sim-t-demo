# Project state

Updated: 2026-12-08 · Phase 1 of the 10-phase plan complete.

## What exists now (verified)

- **Scaffold**: Next.js 15.5.29 (App Router, Turbopack), React 19.1,
  TypeScript strict, Tailwind CSS 4, shadcn/ui (radix-nova), ESLint 9 +
  Prettier, absolute `@/*` imports, `src/{app,components,lib,server,styles,types}`.
- **Design system**: full light/dark token set in `src/styles/globals.css`
  (navy ink, blue accent, reserved signal green, semantic
  destructive/success/warning), Manrope + Inter via next/font, 4px
  spacing scale, 8px radius family, three elevations, breathe animation,
  safe-area utilities, global reduced-motion net.
- **Primitives** (`src/components/ui/`): Button (+loading), Input,
  Textarea, Select, Checkbox, Switch, Badge, Avatar (incl. xl),
  Card, Tabs, Dialog, Sheet, Toaster (sonner), Skeleton, Pagination,
  Label, Separator — plus custom **StatusPill** and **EmptyState**.
- **App shell**: sticky header, mobile slide-over menu, mobile bottom
  navigation (safe-area aware), footer with legal links, theme toggle,
  skip link, logo, branded `app/icon.svg`.
- **Routes** (all static): `/` (foundation home), `/browse` (real
  empty state), `/how-it-works`, `/signin` + `/signup` (honest
  pre-launch panels, noindexed), `/terms` + `/privacy` (clearly marked
  drafts), `/design` (noindexed review page), `not-found`, `error`.
- **Verification**: `npm run lint` clean, `tsc --noEmit` clean,
  `next build` succeeds (13 static routes), screenshots taken at
  360/768/1280/1920 in light and dark; no horizontal overflow at 360px;
  slide-over menu interaction tested.

## Deliberate pre-launch states (to be replaced by later phases)

| Route                | Current state                     | Replaced by                    |
| -------------------- | --------------------------------- | ------------------------------ |
| `/signin`, `/signup` | "accounts open soon" panel        | auth phase                     |
| `/browse`            | empty state ("roster is opening") | search/database phase          |
| `/terms`, `/privacy` | drafts for counsel                | legal phase                    |
| Home                 | foundation-quality landing        | marketing phase (if scheduled) |

## Next steps

Defined by the user's next prompt (phase 2 of 10). Likely candidates per
the plan: Auth.js wiring, Prisma/Neon schema, profile creation. When the
database phase lands, extend `src/server/env.ts` with its variables and
update `.env.example`.

## Open decisions carried forward

- Next 15→16 move at the deployment phase (ADR 0001).
- Monetisation undecided; Terms §5 intentionally vague until decided.
- Legal entity name/contact address not yet provided by the user.
