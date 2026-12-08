/**
 * Cloudflare Turnstile server-side verification for sign-up and
 * sign-in forms.
 *
 * The widget only renders when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set
 * at build time; server verification only runs when
 * TURNSTILE_SECRET_KEY is present (declared as a secret binding). In
 * local development without keys, verification is skipped and logged —
 * production always has both keys, so the check is always on there.
 */

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

export type TurnstileResult = { ok: true } | { ok: false; reason: string }

export async function verifyTurnstile(
  secretKey: string | undefined,
  token: string | undefined,
  ip?: string,
): Promise<TurnstileResult> {
  if (!secretKey) {
    console.warn(
      "turnstile: TURNSTILE_SECRET_KEY not set — skipping verification (dev only)",
    )
    return { ok: true }
  }
  if (!token) {
    return {
      ok: false,
      reason:
        "Missing bot-protection token — please complete the challenge and try again.",
    }
  }

  const body = new URLSearchParams({ secret: secretKey, response: token })
  if (ip) body.set("remoteip", ip)

  const response = await fetch(VERIFY_URL, { method: "POST", body })
  if (!response.ok) {
    return {
      ok: false,
      reason:
        "The bot-protection service is unavailable — please try again in a moment.",
    }
  }

  const result = (await response.json()) as {
    success: boolean
    "error-codes"?: string[]
  }
  if (!result.success) {
    console.warn("turnstile rejected:", result["error-codes"])
    return {
      ok: false,
      reason: "The bot-protection check failed — please try the challenge again.",
    }
  }
  return { ok: true }
}

/** Client IP from Workers request headers (best effort). */
export function clientIp(headers: Headers): string | undefined {
  return (
    headers.get("cf-connecting-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    undefined
  )
}
