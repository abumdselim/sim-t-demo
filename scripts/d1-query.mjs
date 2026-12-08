#!/usr/bin/env node
/**
 * Query the local D1 simulation and print rows.
 *
 * Usage: node scripts/d1-query.mjs "SELECT ..."
 *
 * Talks to the same local database as the app bindings
 * (cloudflare.config.ts → .cloudflare/state) via `cf d1 raw --local`.
 * The database id is kept in sync with cloudflare.config.ts.
 */

import { execFileSync } from "node:child_process"

const DATABASE_ID = "373a913b-15f8-4c35-98e4-59c707e52130"

const sql = process.argv[2]
if (!sql) {
  console.error('usage: node scripts/d1-query.mjs "<SQL>"')
  process.exit(1)
}

const output = execFileSync(
  "npx",
  ["cf", "d1", "raw", DATABASE_ID, "--local", "--sql", sql],
  { encoding: "utf-8", maxBuffer: 32 * 1024 * 1024 },
)

const parsed = JSON.parse(output)
const payload = Array.isArray(parsed) ? parsed[0] : parsed

if (payload.errors?.length) {
  console.error("D1 error:", JSON.stringify(payload.errors, null, 2))
  process.exit(1)
}

const { columns, rows } = payload.results ?? { columns: [], rows: [] }
for (const row of rows) {
  console.log(columns.map((column, index) => `${column}=${row[index]}`).join("  "))
}
console.log(`(${rows.length} row${rows.length === 1 ? "" : "s"})`)
