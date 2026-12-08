#!/usr/bin/env node
/**
 * E2E test helper: create a test user in the local D1 database with a
 * PBKDF2 password hash produced by the REAL app code
 * (src/server/auth/password.ts, imported directly — Node 24 strips
 * types natively and provides WebCrypto). Also prints helper queries.
 *
 * Usage: node scripts/create-test-user.mjs <email> <password> <role>
 */

import { DatabaseSync } from "node:sqlite"
import { readdirSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { hashPassword } from "../src/server/auth/password.ts"

const here = dirname(fileURLToPath(import.meta.url))
const stateDir = join(
  here,
  "..",
  ".cloudflare",
  "state",
  "v3",
  "d1",
  "miniflare-D1DatabaseObject",
)
const dbFile = readdirSync(stateDir).filter(
  (n) => n.endsWith(".sqlite") && n !== "metadata.sqlite",
)[0]
const db = new DatabaseSync(join(stateDir, dbFile))

const [email, password, role = "PROFESSIONAL"] = process.argv.slice(2)
if (!email || !password) {
  console.error("usage: node scripts/create-test-user.mjs <email> <password> [role]")
  process.exit(1)
}

const passwordHash = await hashPassword(password)
const now = Date.now()

db.prepare(
  `INSERT INTO users (id, name, email, email_verified, role, password_hash, created_at, updated_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?)
   ON CONFLICT(email) DO UPDATE SET
     password_hash = excluded.password_hash,
     role = excluded.role,
     email_verified = excluded.email_verified,
     deleted_at = NULL,
     updated_at = excluded.updated_at`,
).run(
  crypto.randomUUID(),
  email.split("@")[0].replace(/[.-]/g, " "),
  email.toLowerCase(),
  now,
  role,
  passwordHash,
  now,
  now,
)

const row = db
  .prepare("SELECT id, email, role, email_verified FROM users WHERE email = ?")
  .get(email.toLowerCase())
console.log("user ready:", JSON.stringify(row))
