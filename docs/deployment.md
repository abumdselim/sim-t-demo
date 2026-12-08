# Deployment

## Current state

The app runs locally on the real Workers runtime (workerd) with all
bindings simulated in `.cloudflare/state` — verified: `vite build`,
`vite preview` serving every route, `/api/health` querying the
migrated + seeded local D1.

## Deploy checklist (first real deployment)

The Workers, bindings, queue, and cron trigger deploy with
`npm run deploy` (vinext-cloudflare deploy); complete these once:

1. `npx cf auth login` (or set `CLOUDFLARE_API_TOKEN` in CI).
2. Create the resources and record their identifiers:
   - `npx cf d1 create standby-im-db` — then replace the local UUID
     in `cloudflare.config.ts` (`databaseId`) with the created
     database's id, and run `npm run db:migrate:remote`.
   - `npx cf kv namespaces create standby-im-cache` — set the
     returned id: `CACHE: bindings.kv({ id: "…" })`.
   - The R2 bucket and queue are provisioned by name on deploy
     (`standby-im-files`, `standby-im-jobs`).
3. Set secrets (a deploy fails while a declared secret has no value):
   `echo "$KEY" | npx cf workers secrets update RESEND_API_KEY
--worker standby-im-platform --type secret_text`.
4. `NEXT_PUBLIC_APP_URL` — set as a text binding or build variable to
   the production domain.
5. `npm run deploy` — then smoke-test `/api/health` on the deployed
   URL.

## Notes

- Both Workers build together; the platform Worker deploys as part of
  the same `vinext-cloudflare deploy` (auxiliary Workers are included
  in the Build Output).
- Turnstile site/secret keys arrive with the auth phase; they will be
  a text binding + secret, not infrastructure.
- Cache warming and the optional vinext response cache adapters
  (Workers Cache / Response Store) are intentionally off; enabling
  them later is a config change, not an app change.
