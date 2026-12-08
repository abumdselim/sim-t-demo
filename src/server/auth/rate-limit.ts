import { env } from "cloudflare:workers"

/**
 * Rate limiting on the CACHE KV namespace.
 *
 * Fixed-window counters: `rl:<action>:<identity>:<window-start>` with
 * a TTL of one window. KV is eventually consistent, which is the
 * documented trade-off for KV-backed rate limiting — a counter may
 * briefly lag under concurrent writes, so limits are approximate
 * (they bound abuse; they are not an exact quota).
 */

export type RateLimitResult =
  { allowed: true } | { allowed: false; retryAfterSeconds: number }

const windowStart = (windowSeconds: number) =>
  Math.floor(Date.now() / 1000 / windowSeconds) * windowSeconds

/**
 * Count one attempt against `identity` for `action`. Throws a
 * descriptive error when the limit is exceeded — server actions map
 * that to inline form errors.
 */
export async function enforceRateLimit(
  action: string,
  identity: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const start = windowStart(windowSeconds)
  const key = `rl:${action}:${identity}:${start}`

  const existing = await env.CACHE.get(key)
  const count = existing ? Number.parseInt(existing, 10) + 1 : 1

  if (count > limit) {
    const elapsed = Math.floor(Date.now() / 1000) - start
    return { allowed: false, retryAfterSeconds: Math.max(1, windowSeconds - elapsed) }
  }

  // TTL of two windows keeps the key readable through the whole window.
  await env.CACHE.put(key, String(count), { expirationTtl: windowSeconds * 2 })
  return { allowed: true }
}

export function rateLimitError(action: string, retryAfterSeconds: number): Error {
  const minutes = Math.max(1, Math.round(retryAfterSeconds / 60))
  return new RateLimitError(
    `Too many ${action.replace(/-/g, " ")} attempts from this connection. Please try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`,
  )
}

export class RateLimitError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "RateLimitError"
  }
}
