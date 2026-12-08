import { env } from "cloudflare:workers"

/**
 * The single transactional-email interface for Standby.im.
 *
 * Everything that sends email goes through sendEmail() — never import
 * a provider directly from feature code. The default provider is
 * Resend; swapping providers (e.g. a different vendor or an internal
 * relay) means changing this module only.
 *
 * Reads RESEND_API_KEY from the Worker env (both Workers declare it).
 * Without a key (local development) the message is logged instead of
 * sent, so flows are observable without an email account.
 */

export async function sendEmail(params: {
  to: string
  subject: string
  text: string
}): Promise<void> {
  const { to, subject, text } = params
  const apiKey = env.RESEND_API_KEY
  const from = env.EMAIL_FROM ?? "Standby.im <no-reply@standby.im>"

  if (!apiKey) {
    console.info(
      `[send-email:dev] would send email — to: ${to}, subject: ${subject}\n${text}`,
    )
    return
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(
      `sendEmail: Resend responded ${response.status}: ${detail.slice(0, 200)}`,
    )
  }
}
