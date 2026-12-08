import { and, eq, gt } from "drizzle-orm"

import { getDb, schema } from "@/server/db"

/**
 * Verification and password-reset tokens.
 *
 * Tokens are random 32-byte strings delivered by email; only a
 * SHA-256 hash is stored (verification_tokens, Auth.js adapter shape).
 * Consumption is single-use: the row is deleted on read.
 *
 * TTLs: email verification 24h, password reset 1h.
 */

const encoder = new TextEncoder()

export const VERIFICATION_TOKEN_TTL_MS = 24 * 60 * 60 * 1000
export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value))
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

function randomToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("")
}

/**
 * Store a hashed token for `identifier` (the email) and return the
 * raw token for the email link. Old unconsumed tokens for the same
 * identifier are removed first, so at most one live token per purpose.
 */
export async function issueToken(identifier: string, ttlMs: number): Promise<string> {
  const db = getDb()
  const raw = randomToken()
  const hashed = await sha256Hex(raw)
  const expires = new Date(Date.now() + ttlMs)

  await db.batch([
    db
      .delete(schema.verificationTokens)
      .where(eq(schema.verificationTokens.identifier, identifier)),
    db.insert(schema.verificationTokens).values({ identifier, token: hashed, expires }),
  ])

  return raw
}

/**
 * Consume a token: returns the identifier (email) when the token is
 * valid and unexpired, otherwise null. Single-use by construction —
 * the hashed token itself is the lookup key, so the email link only
 * needs to carry the raw token.
 *
 * Note: tokens are per-identifier single-issue (issueToken clears the
 * identifier's previous tokens), so a password reset invalidates a
 * pending magic link for the same email — a deliberate, conservative
 * policy given the shared table shape.
 */
export async function consumeToken(raw: string): Promise<string | null> {
  const db = getDb()
  const hashed = await sha256Hex(raw)

  const [row] = await db
    .select()
    .from(schema.verificationTokens)
    .where(
      and(
        eq(schema.verificationTokens.token, hashed),
        gt(schema.verificationTokens.expires, new Date()),
      ),
    )
    .all()

  if (!row) return null
  await db
    .delete(schema.verificationTokens)
    .where(eq(schema.verificationTokens.token, hashed))
  return row.identifier
}
