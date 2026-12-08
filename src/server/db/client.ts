import { drizzle } from "drizzle-orm/d1"
import { env } from "cloudflare:workers"

import * as schema from "./schema"

/**
 * The Drizzle instance for the D1 binding. Works in both Workers —
 * the app Worker and the platform Worker share the DB binding.
 *
 * D1 `batch()` calls are atomic (implicitly transactional), which the
 * data-access layer uses for every multi-step change.
 */
export function getDb() {
  return drizzle(env.DB, { schema })
}

export { schema }
