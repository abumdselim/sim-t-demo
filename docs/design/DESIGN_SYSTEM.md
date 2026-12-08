# Design system reference

Source of truth: `src/styles/globals.css`. Review surface: `/design`.
This document maps tokens to intent; change the CSS file, then this file,
then the design page — in that order.

## Color tokens (oklch)

| Token                                  | Light                      | Dark                           | Intent                      |
| -------------------------------------- | -------------------------- | ------------------------------ | --------------------------- |
| `--background`                         | `oklch(0.984 0.003 255)`   | `oklch(0.175 0.02 262)`        | Cool paper / navy-black     |
| `--foreground`                         | `oklch(0.245 0.035 262)`   | `oklch(0.93 0.008 250)`        | Deep navy ink               |
| `--card` / `--popover`                 | white                      | `oklch(0.215–0.225 0.024 262)` | Raised surfaces             |
| `--primary`                            | `oklch(0.5 0.16 258)`      | `oklch(0.65 0.155 254)`        | Confident blue accent       |
| `--primary-foreground`                 | near-white                 | dark ink                       | On primary                  |
| `--secondary` / `--muted` / `--accent` | `0.935–0.955 L` cool greys | `0.25–0.29 L`                  | Quiet surfaces, hover fills |
| `--muted-foreground`                   | `oklch(0.5 0.022 260)`     | `oklch(0.72 0.015 255)`        | Secondary text              |
| `--border` / `--input`                 | `oklch(0.905 0.008 255)`   | `white / 12–16%`               | Lines, control borders      |
| `--ring`                               | = primary                  | = primary                      | Focus                       |
| `--destructive`                        | `oklch(0.55 0.2 27)`       | `oklch(0.65 0.19 25)`          | Error                       |
| `--success`                            | `oklch(0.52 0.11 152)`     | `oklch(0.58 0.13 152)`         | Confirmations — calm green  |
| `--warning`                            | `oklch(0.78 0.14 75)`      | `oklch(0.75 0.13 75)`          | Caution                     |
| `--signal`                             | `oklch(0.72 0.17 152)`     | `oklch(0.78 0.18 152)`         | **RESERVED: standby dot**   |
| `--signal-strong`                      | `oklch(0.45 0.12 152)`     | `oklch(0.85 0.16 152)`         | **RESERVED: standby text**  |

**Reservation rule:** `--signal` and `--signal-strong` may only be used to
communicate the live standby state (`StatusPill`, directory status
indicators). `--success` exists separately for confirmations.

## Typography

- Display/headings: **Manrope** (`font-display`), weights 600–800.
- Body/UI: **Inter** (`font-sans`), base 16px. Both self-hosted via
  `next/font/google` in `src/app/layout.tsx`.
- Scale: `text-display-lg` 52/1.04/-0.03em · `text-display-md` 40/1.08 ·
  `text-display-sm` 30/1.15 · then Tailwind's `text-base/sm/xs`.
- 4px spacing scale (`--spacing: 0.25rem`); radii family on an 8px base
  (`--radius: 0.5rem`); three elevation tokens (`shadow-elev-1/2/3`).

## Motion

- `animate-breathe` — the standby pulse (2.6s, stops under reduced motion
  via the global media rule **and** `motion-reduce:animate-none`).
- Everything else: short transitions on interactive state only.

## Component inventory (all in `src/components/ui/`)

| Component             | File                                    | Notes                                                                                   |
| --------------------- | --------------------------------------- | --------------------------------------------------------------------------------------- |
| Button                | `button.tsx`                            | customized: 36/40px heights, `loading` prop (spinner + `aria-busy`), `asChild`          |
| Input / Textarea      | `input.tsx` / `textarea.tsx`            | 36px+ height, 16px text at all widths (no iOS zoom), `aria-invalid` styling             |
| Select                | `select.tsx`                            | Radix; trigger ≥36px                                                                    |
| Checkbox / Switch     | `checkbox.tsx` / `switch.tsx`           | enlarged switch (36×20 default, 28×16 sm)                                               |
| Badge                 | `badge.tsx`                             | as generated (nova)                                                                     |
| Avatar                | `avatar.tsx`                            | sizes sm/default/lg/**xl (added)**, group + count                                       |
| Card                  | `card.tsx`                              | `size` prop, footer band                                                                |
| Tabs / Dialog / Sheet | `tabs.tsx` / `dialog.tsx` / `sheet.tsx` | Radix overlays; Sheet powers the mobile menu                                            |
| Toast                 | `sonner.tsx`                            | wired in root layout, `top-center`                                                      |
| Skeleton              | `skeleton.tsx`                          | as generated                                                                            |
| Pagination            | `pagination.tsx`                        | link-based (SEO-ready for the roster)                                                   |
| Label / Separator     | `label.tsx` / `separator.tsx`           | as generated                                                                            |
| **StatusPill**        | `status-pill.tsx`                       | signature component; `status` + `size` + optional `meta`; text + dot (never color-only) |
| **EmptyState**        | `empty-state.tsx`                       | icon, title, description, one action                                                    |

## App shell

`src/components/layout/`: `site-header` (sticky, blur), `mobile-menu`
(Sheet), `mobile-bottom-nav` (fixed, `pb-safe`), `site-footer`,
`theme-toggle`, `skip-link`, `logo`. Root layout wires ThemeProvider
(class strategy), skip link → `#main-content`, Toaster.

## Customization rules

- Tokens live only in `src/styles/globals.css` (`:root` + `.dark`).
- Primitives are edited in place in `src/components/ui/` (shadcn is
  copy-paste ownership, not a black box).
- Every new state must appear on `/design` — an undocumented state does
  not exist.
