# App shell

Files: `src/components/layout/*`, wired in `src/app/layout.tsx`.

## Structure

- **Header** (`site-header.tsx`, client): sticky, `h-14`, `bg-background/80`
  - backdrop blur, bottom border. Desktop: logo, primary links
    (`aria-current` for active), theme toggle, ghost "Sign in", primary
    "Get started". Mobile: logo, theme toggle, hamburger → slide-over.
- **Mobile menu** (`mobile-menu.tsx`): Radix Sheet, right side, 320px.
  Links carry their one-line descriptions; every link closes the sheet on
  click; title/description are sr-only so the dialog is announced.
- **Bottom navigation** (`mobile-bottom-nav.tsx`): fixed, `<md` only,
  four items (Find talent, How it works, Sign in) plus "Get started" as a
  filled pill. Active state via `usePathname` + `aria-current="page"`.
  `pb-safe` adds `env(safe-area-inset-bottom)` for notched devices.
- **Footer** (`site-footer.tsx`): brand + tagline, Product and Legal link
  columns, copyright band. Carries `pb-24 md:pb-0` so content clears the
  fixed bottom nav on phones.
- **Skip link** (`skip-link.tsx`): hidden until focused; jumps to
  `#main-content` (which is `tabIndex={-1}` so focus lands properly).
- **Theme toggle** (`theme-toggle.tsx`): `next-themes` class strategy,
  system default; explicit light/dark switch; renders a placeholder until
  mounted to avoid hydration mismatch.
- **Logo** (`logo.tsx`): blue accent dot + Manrope wordmark. The dot is
  deliberately blue — signal green stays reserved for the status.

## Decisions

- The mobile bottom nav duplicates the header actions rather than
  inventing different ones: thumbs do the same things the mouse does.
- The header hides desktop nav below `md` instead of shrinking it — the
  bottom nav plus sheet cover small screens.
- Safe-area support is a utility (`pb-safe` / `pt-safe` in globals.css),
  applied where chrome meets the screen edge, with
  `viewport-fit: cover` set in the root viewport export.
