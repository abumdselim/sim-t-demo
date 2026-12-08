"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { FieldError, FormError, FormSuccess } from "./form-messages"
import { PasswordField } from "./password-field"
import { resetPasswordAction } from "@/server/actions/auth"

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [passwordError, setPasswordError] = useState<string | undefined>()
  const [confirmPassword, setConfirmPassword] = useState("")
  const [confirmError, setConfirmError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | undefined>()
  const [formSuccess, setFormSuccess] = useState<string | undefined>()
  const [done, setDone] = useState(false)
  const [state, setState] = useState<"idle" | "submitting">("idle")

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setFormError(undefined)
    setFormSuccess(undefined)

    const passwordIssue =
      password.length < 10
        ? "Use at least 10 characters."
        : !/[a-zA-Z]/.test(password)
          ? "Include at least one letter."
          : !/[0-9]/.test(password)
            ? "Include at least one number."
            : undefined
    setPasswordError(passwordIssue)
    const confirmIssue =
      confirmPassword.length === 0
        ? "Repeat the new password."
        : confirmPassword !== password
          ? "The two passwords do not match."
          : undefined
    setConfirmError(confirmIssue)
    if (passwordIssue || confirmIssue) return

    setState("submitting")
    const result = await resetPasswordAction({ token, password, confirmPassword })
    if (result.ok) {
      setDone(true)
      setFormSuccess(result.message)
      setTimeout(() => router.push(result.redirectTo ?? "/sign-in"), 1200)
    } else {
      setFormError(result.error)
    }
    setState("idle")
  }

  if (done) {
    return (
      <div className="space-y-4">
        {formSuccess ? <FormSuccess id="reset-success" message={formSuccess} /> : null}
        <p className="text-muted-foreground text-center text-sm">
          Redirecting you to sign in…
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {formError ? <FormError id="reset-error" message={formError} /> : null}

      <div>
        <PasswordField
          label="New password"
          autoComplete="new-password"
          errorId="reset-password-error"
          describedBy="reset-password-hint"
          value={password}
          onChange={setPassword}
          invalid={Boolean(passwordError)}
          placeholder="At least 10 characters"
        />
        <FieldError id="reset-password-error" message={passwordError} />
        <p id="reset-password-hint" className="text-muted-foreground mt-1.5 text-sm">
          At least 10 characters, with a letter and a number.
        </p>
      </div>

      <div>
        <PasswordField
          label="Repeat the new password"
          autoComplete="new-password"
          errorId="reset-confirm-error"
          value={confirmPassword}
          onChange={setConfirmPassword}
          invalid={Boolean(confirmError)}
          placeholder="Same password again"
        />
        <FieldError id="reset-confirm-error" message={confirmError} />
      </div>

      <Button type="submit" className="w-full" disabled={state === "submitting"}>
        {state === "submitting" ? (
          <>
            <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />
            Updating…
          </>
        ) : (
          "Set new password"
        )}
      </Button>

      <p className="text-muted-foreground text-center text-sm">
        Link expired or used?{" "}
        <Link
          href="/forgot-password"
          className="text-foreground font-medium underline underline-offset-2"
        >
          Request a new one
        </Link>
      </p>
    </form>
  )
}
