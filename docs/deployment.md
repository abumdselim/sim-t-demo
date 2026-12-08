# Deployment

## Current state (foundation phase)

The app runs locally: `npm run build && npm run start` (Node). There is no
deploy wiring yet — no wrangler config, no OpenNext adapter. This is
deliberate: the deployment phase will add Cloudflare wiring once the
database and auth phases have settled the runtime shape (Node runtime
requirements, edge compatibility).

## Target (decided, not yet implemented)

Cloudflare via OpenNext (`@opennextjs/aws`-style adapter adapted for
Workers / `vinxi`-era tooling per the deployment phase's verification).
PostgreSQL is hosted on Neon; Cloudflare Workers connect over HTTP
(neon serverless driver) rather than TCP — that constraint is recorded
here so later phases do not assume `pg` sockets.

## Checklist for the deployment phase

- [ ] Add the OpenNext adapter and wrangler configuration
- [ ] Confirm every route renders on Workers (no Node-only APIs in
      server components)
- [ ] `NEXT_PUBLIC_APP_URL` set to the production domain
- [ ] Preview deploy before production; smoke-test all routes
- [ ] Set real cache headers; keep `/design` noindexed
