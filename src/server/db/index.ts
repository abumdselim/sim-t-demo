/**
 * Typed data-access layer (DAL) for Standby.im.
 *
 * Every query module:
 * - validates input with the Zod schemas in `@/server/schemas` —
 *   the same schemas will back client forms and route handlers, so
 *   client and server validation cannot drift;
 * - writes through Drizzle over the D1 binding;
 * - uses `db.batch([...])` (atomic on D1) for every multi-step
 *   change, so the append-only status log, the denormalized profile
 *   state, and notifications stay in lockstep.
 *
 * Server-only. Never import from client components.
 */

export { getDb, schema } from "./client"
export { profilesTable, rosterSearch } from "./queries/profiles"
export { status } from "./queries/status"
export { offers } from "./queries/offers"
export { conversations, notifications, reviews } from "./queries/messaging"
