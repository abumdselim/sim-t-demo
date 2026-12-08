#!/usr/bin/env node
/**
 * E2E helper: issue an email-verification or password-reset token
 * directly into the local D1 (same SHA-256 hashing as
 * src/server/auth/tokens.ts) and print the raw link.
 *
 * Usage: node scripts/issue-token.mjs <email> <purpose:verify|reset>
 */

import { DatabaseSync } from "node:sqlite"
import { createHash } from "node:crypto"
import { readdirSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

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

const [email, purpose = "verify"] = process.argv.slice(2)
if (!email) {
  console.error("usage: node scripts/issue-token.mjs <email> [verify|reset]")
  process.exit(1)
}

const raw = [...crypto.getRandomValues(new Uint8Array(32))]
  .map((b) => b.toString(16).padStart(2, "0"))
  .join("")
const hashed = createHash("sha256").update(raw).digest("hex")
const ttl = purpose === "reset" ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000

db.prepare("DELETE FROM verification_tokens WHERE identifier = ?").run(
  email.toLowerCase(),
)
db.prepare(
  "INSERT INTO verification_tokens (identifier, token, expires) VALUES (?, ?, ?)",
).run(email.toLowerCase(), hashed, Date.now() + ttl)

const page = purpose === "reset" ? "/reset-password" : "/verify-email"
console.log(`http://localhost:4173${page}?token=${raw}`)
