# Design philosophy — "The live roster"

## The concept

Standby.im is a roster you can trust at a glance. Its design language is
**institutional, not promotional**: deep navy ink on cool paper, one
confident blue accent, and a single reserved green signal. The page should
feel like a well-kept register — quiet typography, calm spacing, no
selling — so that the one green dot a hirer is scanning for carries all
the urgency on the screen.

The signature moment is the **breathing standby dot**: a small, slow,
steady pulse (2.6s ease-in-out). It reads as "alive" without shouting,
and it stops completely under `prefers-reduced-motion`.

## Rules that follow from the concept

1. **The signal is reserved.** The `--signal-*` tokens appear only where a
   live standby state is shown: `StatusPill` and the directory status
   indicators. Logos, illustrations, marketing accents — everything else
   uses the blue accent. `--success` is a deliberately different, calmer
   green so confirmations never masquerade as availability.
2. **Calm over clever.** Subtle elevation (three levels), 8px radius
   family, cool-neutral greys. No glassmorphism sweeps, no gradients for
   their own sake. A faint backdrop blur on the sticky header and bottom
   nav is the only glass touch.
3. **Meaning is never color-only.** Status pills always carry the word
   ("Standby" / "Hired"); errors pair a message with `aria-invalid` and
   `aria-describedby`; icons are `aria-hidden` with text present.
4. **Touch first.** Buttons are 36px+ (40px large), inputs are 16px text
   at every breakpoint (prevents iOS focus zoom), controls keep generous
   hit areas, and the bottom navigation respects `env(safe-area-inset-*)`.
5. **Type: two faces, one voice.** Manrope (display/headings, tight and
   steady) + Inter (body/UI, 16px base). Display sizes are fluid tokens
   (`text-display-lg/-md/-sm`), headings balance their line breaks.
6. **Motion budget.** One ambient animation (the breathe), functional
   transitions from Radix overlays, and a global reduced-motion safety
   net in `globals.css`.
7. **Dark mode is a first-class theme**, not an inversion: navy-black
   surfaces, brighter accent and signal, elevation carried by deeper
   shadows. It is selectable via the header toggle and defaults to the
   system preference.

## What this philosophy forbids

- Fake urgency (countdowns, "3 people are viewing"), fake metrics, fake
  testimonials.
- Icon-card cliché rows as the primary section structure.
- Any second use of signal green, anywhere, for any reason.
