import { decode } from "@auth/core/jwt"
import { cookies } from "next/headers"
import { eq } from "drizzle-orm"

import { getDb, schema } from "@/server/db"

/**
 * Session reader for server components, server actions, and route
 * handlers.
 *
 * Auth.js issues an encrypted JWT in the session cookie (strategy:
 * "jwt" — required by the Credentials provider). Reading a session is
 * one WebCrypto decrypt plus an indexed user lookup, so pages always
 * see fresh role/verification state.
 */

const SECURE_COOKIE = "__Secure-authjs.session-token"
const COOKIE = "authjs.session-token"

export type SessionUser = {
  id: string
  name: string | null
  email: string
  image: string | null
  role: "PROFESSIONAL" | "HIRER"
  emailVerified: boolean
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies()
  const token = store.get(SECURE_COOKIE)?.value ?? store.get(COOKIE)?.value
  if (!token) return null

  const { env } = await import("cloudflare:workers")
  const secret = env.AUTH_SECRET
  if (!secret) return null

  let payload: { sub?: string; email?: string } | null = null
  try {
    payload = await decode({
      token,
      secret,
      salt: token.startsWith("__Secure-") ? SECURE_COOKIE : COOKIE,
    })
  } catch (error) {
    console.warn("session decode failed", error)
    return null
  }

  if (!payload?.sub) return null

  const db = getDb()
  const [user] = await db
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, payload.sub))
    .all()

  if (!user || user.deletedAt) return null

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    role: user.role,
    emailVerified: user.emailVerified !== null,
  }
}
