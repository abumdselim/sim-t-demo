# Project overview

## What Standby.im is

A global professional availability network. Anyone, in any profession,
anywhere in the world can create a profile and publish a live status:

- **Standby** — "I have capacity and can take work now."
- **Hired** — "I am currently engaged; find me later."

Hirers search the roster, see the live status, and contact professionals
directly to agree contract or other terms. The status signal is the
product: a green dot that only means capacity, never interest.

## Users

1. **Professionals** (supply): nurses, fitters, designers, consultants —
   anyone with a skill and variable availability. They need one honest,
   always-current place to say "I'm free this week."
2. **Hirers** (demand): clinics, workshops, studios, agencies, and teams
   who need someone with a specific skill on short notice and want to skip
   cold outreach to people who cannot take the work.

## MVP scope (from the 10-phase plan)

| Phase | Content                                                                                                               | Status                                 |
| ----- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| 1     | Foundation: scaffold, design system, primitives, app shell, /design review page                                       | **Done**                               |
| 2     | Cloudflare retrofit (vinext, two Workers, bindings) + D1 data layer (schema, FTS search, seed, typed DAL)             | **Done**                               |
| 3+    | Auth, profiles, search and directory, status engine, messaging/requests, payments decision, legal, PWA and deployment | Planned — see `agent/PROJECT_STATE.md` |

The exact contents of later phases are defined by the user's next prompts.

## Principles

1. **The signal is sacred.** Standby means capacity. Every design and
   copy decision protects that meaning; the reserved signal green exists
   so nothing else competes with it.
2. **Calm, corporate, trustworthy.** Deep navy ink, one blue accent,
   generous whitespace, no hype patterns (no fake countdowns, no
   icon-card clichés).
3. **Direct connection.** Standby.im never sits between the professional
   and the hirer's working relationship.
4. **Mobile first.** The roster is used between jobs, on phones, in a
   hurry — 360px is a first-class viewport, not an afterthought.
5. **Plain copy.** Realistic English, concrete numbers where they exist,
   no lorem ipsum, no invented metrics.
