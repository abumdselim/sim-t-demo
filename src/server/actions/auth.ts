"use server"

import { headers } from "next/headers"
import { env } from "cloudflare:workers"
import { eq } from "drizzle-orm"

import { getDb, schema } from "@/server/db"
import { hashPassword } from "@/server/auth/password"
import {
  RESET_TOKEN_TTL_MS,
  VERIFICATION_TOKEN_TTL_MS,
  consumeToken,
  issueToken,
} from "@/server/auth/tokens"
import { clientIp, verifyTurnstile } from "@/server/auth/turnstile"
import { enforceRateLimit, rateLimitError } from "@/server/auth/rate-limit"
import { sendEmail } from "@/server/email/send-email"
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signUpSchema,
} from "@/server/schemas/auth"

/**
 * Server actions for the custom auth flows: sign-up with role choice,
 * email verification, and password reset. Sign-in itself goes through
 * the Auth.js REST endpoints (/api/auth/*) from the client.
 *
 * Every action validates input with the shared Zod schemas, applies a
 * KV rate limit per connection, and verifies Turnstile when the
 * server key is configured.
 */

export type FormResult =
  | { ok: true; message?: string; redirectTo?: string }
  | { ok: false; field?: string; error: string }

function appUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
}

async function formIp(): Promise<string | undefined> {
  const store = await headers()
  return clientIp(store)
}

/** Field-level result mapping for the client's inline validation. */
function fieldError(field: string, message: string): FormResult {
  return { ok: false, field, error: message }
}

export async function signUpAction(raw: {
  role: "PROFESSIONAL" | "HIRER"
  name: string
  email: string
  password: string
  turnstileToken?: string
}): Promise<FormResult> {
  const parsed = signUpSchema.safeParse(raw)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return fieldError(
      String(issue?.path[0] ?? ""),
      issue?.message ?? "Check the form and try again.",
    )
  }
  const input = parsed.data

  try {
    const ip = await formIp()
    const limit = await enforceRateLimit("sign-up", ip ?? input.email, 5, 3600)
    if (!limit.allowed) throw rateLimitError("sign-up", limit.retryAfterSeconds)

    const turnstile = await verifyTurnstile(
      env.TURNSTILE_SECRET_KEY,
      input.turnstileToken,
      ip,
    )
    if (!turnstile.ok) return fieldError("turnstile", turnstile.reason)

    const db = getDb()
    const [existing] = await db
      .select({ id: schema.users.id })
      .from(schema.users)
      .where(eq(schema.users.email, input.email))
      .all()

    if (existing) {
      return fieldError(
        "email",
        "An account with this email already exists. Sign in instead, or reset your password.",
      )
    }

    const [user] = await db
      .insert(schema.users)
      .values({
        name: input.name,
        email: input.email,
        passwordHash: await hashPassword(input.password),
        role: input.role,
      })
      .returning({ id: schema.users.id })
      .all()
    void user

    const token = await issueToken(input.email, VERIFICATION_TOKEN_TTL_MS)
    const verifyUrl = `${appUrl()}/verify-email?token=${token}`

    await sendEmail({
      to: input.email,
      subject: "Verify your email — Standby.im",
      text: [
        `Welcome to Standby.im, ${input.name}.`,
        "",
        "Confirm this email address to activate your account:",
        "",
        verifyUrl,
        "",
        "The link works once and expires in 24 hours. If you did not sign up, ignore this email.",
        "",
        "— Standby.im",
      ].join("\n"),
    })

    return {
      ok: true,
      message: `Account created. We sent a verification link to ${input.email} — it expires in 24 hours.`,
      redirectTo: `/verify-email?sent=${encodeURIComponent(input.email)}`,
    }
  } catch (error) {
    if (error instanceof Error && error.name === "RateLimitError") {
      return { ok: false, error: error.message }
    }
    console.error("signUpAction failed", error)
    return {
      ok: false,
      error: "Something went wrong creating the account — please try again.",
    }
  }
}

export async function requestPasswordResetAction(raw: {
  email: string
  turnstileToken?: string
}): Promise<FormResult> {
  const parsed = forgotPasswordSchema.safeParse(raw)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return fieldError(
      String(issue?.path[0] ?? ""),
      issue?.message ?? "Check the form and try again.",
    )
  }
  const input = parsed.data

  try {
    const ip = await formIp()
    const limit = await enforceRateLimit("password-reset", ip ?? input.email, 3, 3600)
    if (!limit.allowed) throw rateLimitError("password reset", limit.retryAfterSeconds)

    const turnstile = await verifyTurnstile(
      env.TURNSTILE_SECRET_KEY,
      input.turnstileToken,
      ip,
    )
    if (!turnstile.ok) return fieldError("turnstile", turnstile.reason)

    const db = getDb()
    const [user] = await db
      .select({ id: schema.users.id, deletedAt: schema.users.deletedAt })
      .from(schema.users)
      .where(eq(schema.users.email, input.email))
      .all()

    // Always answer the same way — never reveal whether the account
    // exists. Only send when it does.
    if (user && !user.deletedAt) {
      const token = await issueToken(input.email, RESET_TOKEN_TTL_MS)
      const resetUrl = `${appUrl()}/reset-password?token=${token}`
      await sendEmail({
        to: input.email,
        subject: "Reset your password — Standby.im",
        text: [
          "Hello,",
          "",
          "Use the link below to choose a new password. It works once and expires in one hour:",
          "",
          resetUrl,
          "",
          "If you did not request a reset, ignore this email and your password stays as it is.",
          "",
          "— Standby.im",
        ].join("\n"),
      })
    }

    return {
      ok: true,
      message: `If an account exists for ${input.email}, a reset link is on its way. It expires in one hour.`,
    }
  } catch (error) {
    if (error instanceof Error && error.name === "RateLimitError") {
      return { ok: false, error: error.message }
    }
    console.error("requestPasswordResetAction failed", error)
    return { ok: false, error: "Something went wrong — please try again in a moment." }
  }
}

export async function resetPasswordAction(raw: {
  token: string
  password: string
  confirmPassword: string
}): Promise<FormResult> {
  const parsed = resetPasswordSchema.safeParse(raw)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return fieldError(
      String(issue?.path[0] ?? ""),
      issue?.message ?? "Check the form and try again.",
    )
  }
  const input = parsed.data

  try {
    const ip = await formIp()
    const limit = await enforceRateLimit(
      "password-reset-consume",
      ip ?? "unknown",
      10,
      3600,
    )
    if (!limit.allowed) throw rateLimitError("password reset", limit.retryAfterSeconds)

    const email = await consumeToken(input.token)
    if (!email) {
      return {
        ok: false,
        error:
          "This reset link is invalid or has expired. Request a new one from the forgot-password page — links last one hour.",
      }
    }

    const db = getDb()
    await db
      .update(schema.users)
      .set({ passwordHash: await hashPassword(input.password), updatedAt: Date.now() })
      .where(eq(schema.users.email, email))

    return {
      ok: true,
      message: "Password updated. You can now sign in with your new password.",
      redirectTo: "/sign-in?reset=1",
    }
  } catch (error) {
    if (error instanceof Error && error.name === "RateLimitError") {
      return { ok: false, error: error.message }
    }
    console.error("resetPasswordAction failed", error)
    return { ok: false, error: "Something went wrong — please try again in a moment." }
  }
}

/**
 * Consume an email-verification token and mark the address verified.
 * Runs server-side from the /verify-email page.
 */
export async function verifyEmailTokenAction(token: string): Promise<FormResult> {
  const email = await consumeToken(token)
  if (!email) {
    return {
      ok: false,
      error:
        "This verification link is invalid or has expired (links last 24 hours). Sign in and request a fresh email, or use a magic link.",
    }
  }

  const db = getDb()
  await db
    .update(schema.users)
    .set({ emailVerified: new Date(), updatedAt: Date.now() })
    .where(eq(schema.users.email, email))

  return {
    ok: true,
    message: "Email verified. Your account is active — sign in to continue.",
    redirectTo: "/sign-in?verified=1",
  }
}
