# Changelog

All notable changes to Standby.im. Format based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.1.0] — 2026-12-08

### Added — Phase 1: Foundation and design system

- Next.js 15.5.29 scaffold (App Router, Turbopack, TypeScript strict,
  ESLint 9, Prettier, absolute imports, `/src` structure).
- Design-token foundation in `src/styles/globals.css`: full light and
  dark themes, reserved signal green for the standby state, semantic
  destructive/success/warning, Manrope + Inter type, 4px spacing scale,
  8px radius family, elevation levels, breathe animation, safe-area
  utilities, reduced-motion support.
- UI primitives: Button (with loading state), Input, Textarea, Select,
  Checkbox, Switch, Badge, Avatar (sm/default/lg/xl), Card, Tabs, Dialog,
  Sheet, Toaster, Skeleton, Pagination, Label, Separator, plus custom
  StatusPill and EmptyState.
- App shell: sticky header, mobile slide-over menu, mobile bottom
  navigation, footer with legal links, theme toggle, skip-to-content.
- Routes: home, `/browse` (empty state), `/how-it-works`, `/signin`,
  `/signup`, `/terms` (draft), `/privacy` (draft), `/design` (noindexed
  review page), branded 404 and error pages.
- Documentation baseline: architecture, design system, ADRs, project
  state, worklog, verbatim charter copy.
