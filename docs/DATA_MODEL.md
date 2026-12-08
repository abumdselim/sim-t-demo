# Data model — Standby.im on Cloudflare D1

Schema source: `src/server/db/schema.ts` · Migration:
`migrations/0000_init.sql` · DAL: `src/server/db/`

## ER diagram

```mermaid
erDiagram
    users ||--o| profiles : "has one (talent)"
    users ||--o{ accounts : "auth identities"
    users ||--o{ sessions : "auth sessions"
    users ||--o{ status_events : "availability log"
    profiles ||--o{ profile_expertises : "skills"
    expertises ||--o{ profile_expertises : "held by"
    profiles ||--o{ certificates : "credentials"
    profiles ||--o{ experiences : "career history"
    profiles ||--o{ verification_badges : "trust"
    profiles ||--o{ privacy_settings : "per-field visibility"
    users ||--o{ offers : "hirer"
    users ||--o{ offers : "talent"
    offers ||--o| conversations : "originates"
    users ||--o{ conversations : "hirer side"
    users ||--o{ conversations : "talent side"
    conversations ||--o{ messages : "contains"
    users ||--o{ messages : "sends"
    offers ||--o| work_histories : "outcome"
    offers ||--o| reviews : "reviewed by hirer"
    users ||--o{ reviews : "author"
    users ||--o{ reviews : "talent reviewed"
    users ||--o{ reports : "reporter"
    users ||--o{ reports : "reported"
    users ||--o{ notifications : "receives"
```

## The shape of the model

### Identity (Auth.js, phase 3)

Auth changes in migration `0001_auth`: users gain `role`
(PROFESSIONAL | HIRER, chosen at sign-up) and `password_hash`
(WebCrypto PBKDF2 strings); `verification_tokens` is the Auth.js
adapter table reused for single-use hashed email-verification and
password-reset tokens; `accounts` token fields carry @auth/core's
snake_case property names (the adapter inserts by property name);
`emailVerified`/`expires` are `timestamp_ms` mode columns so the
adapter sees Date objects.

`users` is the account root — one row per person, whether they publish
availability or hire. `accounts` and `sessions` follow the Auth.js
drizzle-adapter shape (camelCase TS properties, snake_case columns) so
the auth phase can attach the adapter without a migration. Emails are
unique; `users.deleted_at` is the soft delete.

### Talent = user + profile

Every professional has exactly one `profiles` row. `id_name_part` is
the URL-safe name segment the user chose; `public_slug` is the unique
addressable slug (suffix `-2`, `-3`, … only on collision). The
`rate_amount` / `currency` / `rate_preference` triple quotes their
rate (`rate_amount` is whole major units — 450 = 450 USD/day);
`languages`, `work_modes` and `social_links` are JSON text columns
with typed shapes in `schema.ts`.

**Denormalized current status.** `profiles.current_status` +
`standby_expires_at` mirror the latest `status_events` row. This is a
deliberate read-model: the roster filters by current status with an
indexed column scan instead of a latest-event-per-user join, and every
write appends the event and updates the profile **in one atomic D1
batch** (`src/server/db/queries/status.ts`), so the two can never
disagree. Semantics: `HIRED` is the quiet "not signalling" state —
either hired or lapsed; `STANDBY` means confirmed capacity, and the
5-minute cron sweep (`status.sweepExpired`) lapses any standby whose
`expires_at` passed, keeping "green = ready now" honest.

### Expertise (normalized)

`expertises` is the shared catalogue (unique `name`); the join table
`profile_expertises` carries the per-profile `level` and `years`. This
keeps profession-wide skill filters and typeaheads cheap, and powers
expertise search via `expertises_fts`.

### The hiring flow

An `offers` row is a hirer's concrete proposal (rate, currency, start
date, message) with a guarded state machine —
`SENT → {ACCEPTED, DECLINED, COUNTERED, WITHDRAWN}`,
`ACCEPTED → COMPLETED` (enforced in the DAL; the database CHECK keeps
the values legal). A `conversations` row is unique per
(hirer, talent) pair; `messages` belong to one conversation and only
participants may send (enforced in the DAL). `work_histories` records
the engagement that followed an accepted offer, and `reviews` — one
per offer, hirer-authored, only for COMPLETED offers — attaches to
that history. `reports` and `notifications` support moderation and
re-engagement; `verification_badges` and per-field
`privacy_settings` (PUBLIC / MEMBERS / HIDDEN) round out trust and
privacy.

## D1/SQLite conventions

- **Timestamps** — INTEGER Unix epoch **milliseconds** (UTC).
- **Enums** — TEXT columns with CHECK constraints; the TS union types
  in `schema.ts` are the compile-time twin, Zod schemas the input gate.
- **JSON** — TEXT columns Drizzle (de)serializes (`mode: "json"`),
  typed with `.$type<T>()`.
- **Cascades** — children follow their owner: profile → expertise
  links, certificates, experiences, badges, privacy; user → profile,
  auth rows, events, offers, conversations, messages, notifications.
  Offers/conversations keep their history when the other side goes:
  `offer_id` references use `ON DELETE SET NULL`.
- **Soft delete** — `users.deleted_at` and `profiles.deleted_at` hide
  rows from every roster/profile query (the DAL filters both) while
  work history and reviews stay intact for past engagements.

## Search

Two FTS5 virtual tables (declared in the hand-written tail of
`migrations/0000_init.sql`, kept in sync by triggers):

- `profiles_fts` — display_name, headline, bio, profession, city
  (porter + unicode61 tokenizer). One row per profile, keyed by
  `profile_id UNINDEXED`.
- `expertises_fts` — the expertise catalogue, joined through
  `profile_expertises` at query time.

Roster search (`rosterSearch.search`) filters by profession, country,
timezone and current status with indexes, and free text matches
**either** index — so "react" finds a profile through its skills, and
"nurse" through its profession. Query terms are quoted and
prefix-starred (`"nurs*"`), which also keeps FTS5 query syntax out of
user input. Search indexes: `idx_profiles_profession`, `_country`,
`_timezone`, `_current_status` (with `standby_expires_at`), the
composite `_roster` (status + profession + country), plus the unique
`public_slug` and `user_id` lookups.

## Local development

```bash
npm run db:generate   # drizzle-kit generate (schema → migrations/)
npm run db:migrate    # cf d1 migrations apply <db-id> --local
npm run db:seed       # regenerates + applies db/seed.sql (destructive)
node scripts/d1-query.mjs "SELECT ..."   # ad-hoc local query
```

The local D1 lives in `.cloudflare/state` (gitignored), keyed by the
database UUID in `cloudflare.config.ts` — the same database the app
bindings and the cf CLI see. Seed content: 40 talent profiles across
12 professions and 15 countries (plus 6 hirers for offers,
conversations, work history and reviews), deterministic on every run.

**Regenerating the schema:** drizzle-kit overwrites
`migrations/0000_init.sql`; the FTS5 tables and triggers at its tail
are hand-written — re-append them (see the "Full-text search" section)
or add them to the new migration before applying.
