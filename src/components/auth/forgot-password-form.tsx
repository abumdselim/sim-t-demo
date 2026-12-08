"use client"

import Link from "next/link"
import { useCallback, useState } from "react"
import { Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FieldError, FormError, FormSuccess } from "./form-messages"
import { Turnstile } from "./turnstile"
import { requestPasswordResetAction } from "@/server/actions/auth"
import { emailSchema } from "@/server/schemas/auth"

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | undefined>()
  const [formSuccess, setFormSuccess] = useState<string | undefined>()
  const [state, setState] = useState<"idle" | "submitting">("idle")
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>()

  const handleTurnstileToken = useCallback((token: string | undefined) => {
    setTurnstileToken(token)
  }, [])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setFormError(undefined)
    setFormSuccess(undefined)

    const parsed = emailSchema.safeParse(email)
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? "Enter a valid email address.")
      return
    }
    setEmailError(undefined)
    setEmail(parsed.data)

    setState("submitting")
    const result = await requestPasswordResetAction({
      email: parsed.data,
      turnstileToken,
    })
    if (result.ok) {
      setFormSuccess(result.message)
    } else {
      setFormError(result.error)
    }
    setState("idle")
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {formError ? <FormError id="forgot-error" message={formError} /> : null}
      {formSuccess ? <FormSuccess id="forgot-success" message={formSuccess} /> : null}

      <div>
        <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium">
          Email
        </label>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? "forgot-email-error" : "forgot-email-hint"}
          placeholder="name@example.com"
          required
        />
        <FieldError id="forgot-email-error" message={emailError} />
        {!emailError ? (
          <p id="forgot-email-hint" className="text-muted-foreground mt-1.5 text-sm">
            We only send a reset link if this address has an account.
          </p>
        ) : null}
      </div>

      <Turnstile onToken={handleTurnstileToken} />

      <Button type="submit" className="w-full" disabled={state === "submitting"}>
        {state === "submitting" ? (
          <>
            <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />
            Sending…
          </>
        ) : (
          "Send reset link"
        )}
      </Button>

      <p className="text-muted-foreground text-center text-sm">
        Remembered it after all?{" "}
        <Link
          href="/sign-in"
          className="text-foreground font-medium underline underline-offset-2"
        >
          Back to sign in
        </Link>
      </p>
    </form>
  )
}
