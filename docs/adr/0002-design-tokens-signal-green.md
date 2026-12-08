# ADR 0002 — Design tokens and the reserved signal green

- Status: Accepted (2026-12-08)
- Context: The user's palette spec: deep navy ink, one confident blue
  accent, a signal green reserved **only** for the live standby state,
  neutral greys, and semantic error/warn/success. A naive implementation
  makes success and standby the same green, which dilutes the one signal
  the product sells.

## Decision

1. All tokens are CSS variables in `src/styles/globals.css`, mapped into
   Tailwind v4 via `@theme inline` (light in `:root`, complete dark set
   in `.dark`). No hardcoded colors in components; semantic intent only.
2. `--signal` (vivid) and `--signal-strong` (readable text) are the
   standby tokens; allowed exclusively in `StatusPill` and future
   directory status indicators. The logo dot uses `--primary`, not
   signal green.
3. `--success` is a darker, calmer green (`oklch(0.52 0.11 152)` light)
   so confirmations never compete with the standby pulse.
4. Touch-target corrections are baked into the primitives (36/40px
   buttons, ≥36px inputs at 16px text, larger switch) rather than patched
   ad hoc per screen.
5. Reduced motion is handled twice: a global media rule in globals.css
   (safety net) and `motion-reduce:animate-none` on the standby dot.

## Consequences

- Any new component must pick semantic tokens, never literal colors;
  a reviewer can grep `signal` to enforce the reservation.
- If marketing later wants green accents, the answer is to extend
  `--success` semantics or add a new token — never to reuse `--signal`.
