import { Auth, type AuthConfig } from "@auth/core"
import { DrizzleAdapter } from "@auth/drizzle-adapter"
import Credentials from "@auth/core/providers/credentials"
import type { EmailConfig } from "@auth/core/providers/email"
import Google from "@auth/core/providers/google"
import LinkedIn from "@auth/core/providers/linkedin"
import { env as workerEnv } from "cloudflare:workers"
import { eq } from "drizzle-orm"

import { getDb, schema } from "@/server/db"
import { clientIp, verifyTurnstile } from "./turnstile"
import { enforceRateLimit, RateLimitError, rateLimitError } from "./rate-limit"
import { verifyPassword } from "./password"

/**
 * Auth.js (@auth/core) configuration, mounted at /api/auth/* by the
 * route handler. Runs directly on workerd — no next-auth wrapper
 * (vinext's compatibility check flags next-auth as relying on Next.js
 * API route internals; the framework-agnostic core is the supported
 * path on Workers).
 *
 * Session strategy is JWT: @auth/core requires it for the Credentials
 * provider, and it keeps session reads to one WebCrypto verify plus an
 * indexed user lookup (see getSession()).
 *
 * Providers are included only when their secrets are configured, so
 * local development works without OAuth apps; in production the
 * secrets are set and both buttons appear.
 */

export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60

const appUrl = () => process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"

export function getAuthConfig(): AuthConfig {
  const secure = appUrl().startsWith("https://")

  const providers: AuthConfig["providers"] = [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        turnstileToken: { label: "Bot check", type: "text" },
      },
      async authorize(credentials, request) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase()
        const password = String(credentials?.password ?? "")
        const turnstileToken = credentials?.turnstileToken
          ? String(credentials.turnstileToken)
          : undefined

        if (!email || !password) return null

        const ip = request?.headers ? clientIp(request.headers) : undefined
        const limit = await enforceRateLimit("sign-in", ip ?? email, 10, 300)
        if (!limit.allowed) throw rateLimitError("sign-in", limit.retryAfterSeconds)

        const turnstile = await verifyTurnstile(
          workerEnv.TURNSTILE_SECRET_KEY,
          turnstileToken,
          ip,
        )
        if (!turnstile.ok) throw new Error(turnstile.reason)

        const db = getDb()
        const [user] = await db
          .select()
          .from(schema.users)
          .where(eq(schema.users.email, email))
          .all()

        if (!user || !user.passwordHash || user.deletedAt) return null

        const valid = await verifyPassword(password, user.passwordHash)
        if (!valid) return null

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
        }
      },
    }),

    // The email provider is constructed inline instead of importing
    // @auth/core's Email(): that module imports nodemailer (Node-only)
    // even when a custom sendVerificationRequest is provided, which
    // cannot bundle for workerd. The object shape is the same.
    {
      id: "email",
      type: "email",
      name: "Email",
      from: `Standby.im <${workerEnv.EMAIL_FROM ?? "no-reply@standby.im"}>`,
      maxAge: 24 * 60 * 60,
      async sendVerificationRequest({ identifier, url }) {
        const { sendEmail } = await import("@/server/email/send-email")
        await sendEmail({
          to: identifier,
          subject: "Your Standby.im sign-in link",
          text: [
            "Hello,",
            "",
            "Use the link below to sign in to Standby.im. It works once and expires in 24 hours:",
            "",
            url,
            "",
            "If you did not request this, you can ignore this email — your account stays untouched.",
            "",
            "— Standby.im",
          ].join("\n"),
        })
      },
    } as EmailConfig,
  ]

  if (workerEnv.GOOGLE_CLIENT_ID && workerEnv.GOOGLE_CLIENT_SECRET) {
    providers.push(
      Google({
        clientId: workerEnv.GOOGLE_CLIENT_ID,
        clientSecret: workerEnv.GOOGLE_CLIENT_SECRET,
      }),
    )
  }
  if (workerEnv.LINKEDIN_CLIENT_ID && workerEnv.LINKEDIN_CLIENT_SECRET) {
    providers.push(
      LinkedIn({
        clientId: workerEnv.LINKEDIN_CLIENT_ID,
        clientSecret: workerEnv.LINKEDIN_CLIENT_SECRET,
      }),
    )
  }

  return {
    // The route handler mounts the core at /api/auth/*; without this,
    // the core defaults to parsing /auth/* and rejects every request.
    basePath: "/api/auth",
    adapter: DrizzleAdapter(getDb(), {
      usersTable: schema.users,
      accountsTable: schema.accounts,
      sessionsTable: schema.sessions,
      verificationTokensTable: schema.verificationTokens,
    }),
    providers,
    secret: workerEnv.AUTH_SECRET,
    trustHost: true,
    useSecureCookies: secure,
    session: { strategy: "jwt", maxAge: SESSION_MAX_AGE_SECONDS },
    pages: {
      signIn: "/sign-in",
      verifyRequest: "/verify-email",
      error: "/sign-in",
    },
    // Warn loudly in dev when the secret is missing rather than
    // silently minting unsigned sessions.
    logger: {
      error(error) {
        console.error("[auth:error]", error)
      },
      warn(code) {
        console.warn("[auth:warn]", code)
      },
      debug() {},
    },
  }
}

export { Auth, RateLimitError }
