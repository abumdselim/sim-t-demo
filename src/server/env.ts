import { z } from "zod"

/**
 * Server-side environment validation.
 *
 * Only validates what the foundation needs today. Each later phase
 * (auth, database, email, Cloudflare) extends this schema, so a
 * missing variable fails fast at boot instead of at runtime.
 *
 * The zod dependency is deliberately not installed yet — it arrives
 * with the first phase that needs runtime parsing (auth or database).
 * Until then this module documents the contract and keeps a single
 * home for environment variables.
 */

export const serverEnvSchema = z.object({
  /** Runtime mode. Next.js provides this. */
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  /**
   * Canonical public URL (no trailing slash). Used for metadata and
   * later for auth redirects. Optional locally; required in production.
   */
  NEXT_PUBLIC_APP_URL: z.url().optional(),
})

export type ServerEnv = z.infer<typeof serverEnvSchema>

/**
 * Validate the environment on the server. Returns the parsed env or
 * throws a descriptive error — call this at the entry points that
 * need it; never in client components.
 */
export function getServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  })

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n")
    throw new Error(`Invalid server environment:\n${issues}`)
  }

  return parsed.data
}
