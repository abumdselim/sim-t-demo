/**
 * The single transactional-email interface for Standby.im.
 *
 * Everything that sends email goes through sendEmail() — never import
 * a provider directly from feature code. The default provider is
 * Resend; swapping providers (e.g. a different vendor or an internal
 * relay) means changing this module only.
 *
 * Without RESEND_API_KEY (local development) the message is logged
 * instead of sent, so flows are observable without an account.
 */

type EmailEnv = {
  /** Resend API key; declared as a secret binding on the platform Worker. */
  RESEND_API_KEY?: string
}

export async function sendEmail(
  env: EmailEnv,
  to: string,
  subject: string,
  text: string,
): Promise<void> {
  const apiKey = env.RESEND_API_KEY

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
    body: JSON.stringify({
      from: "Standby.im <no-reply@standby.im>",
      to: [to],
      subject,
      text,
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(
      `sendEmail: Resend responded ${response.status}: ${detail.slice(0, 200)}`,
    )
  }
}
