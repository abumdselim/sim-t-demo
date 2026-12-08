"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useCallback, useState } from "react"
import { Loader2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { FieldError, FormError, FormSuccess } from "./form-messages"
import { OAuthButtons } from "./oauth-buttons"
import { PasswordField } from "./password-field"
import { Turnstile } from "./turnstile"
import { emailSchema } from "@/server/schemas/auth"

type FormState = "idle" | "submitting"

function friendlyCredentialsError(location: string): string {
  try {
    const error = new URL(location).searchParams.get("error")
    if (error === "AccessDenied") {
      return "Too many attempts from this connection. Please wait a few minutes and try again."
    }
    if (error === "Verification") {
      return "The bot check did not pass — please complete it and try again."
    }
  } catch {
    // fall through to the generic copy
  }
  return "Sign-in failed. Check your email and password, then try again."
}

export function SignInForm({
  oauthEnabled,
}: {
  oauthEnabled: Record<"google" | "linkedin", boolean>
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get("next") ?? "/account"
  const verified = searchParams.get("verified") === "1"
  const reset = searchParams.get("reset") === "1"

  const [mode, setMode] = useState<"password" | "magic">("password")
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState<string | undefined>(undefined)
  const [password, setPassword] = useState("")
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined)
  const [formError, setFormError] = useState<string | undefined>(undefined)
  const [formSuccess, setFormSuccess] = useState<string | undefined>(
    verified
      ? "Email verified. Your account is active — sign in to continue."
      : reset
        ? "Password updated. Sign in with your new password."
        : undefined,
  )
  const [state, setState] = useState<FormState>("idle")
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>()

  const handleTurnstileToken = useCallback((token: string | undefined) => {
    setTurnstileToken(token)
  }, [])

  function validateEmail(): string | undefined {
    const parsed = emailSchema.safeParse(email)
    if (!parsed.success) {
      return parsed.error.issues[0]?.message ?? "Enter a valid email address."
    }
    setEmail(parsed.data) // normalized (trimmed, lowercased)
    return undefined
  }

  async function submitPassword(event: React.FormEvent) {
    event.preventDefault()
    setFormError(undefined)
    setFormSuccess(undefined)

    const emailIssue = validateEmail()
    setEmailError(emailIssue)
    const passwordIssue = password.length === 0 ? "Enter your password." : undefined
    setPasswordError(passwordIssue)
    if (emailIssue || passwordIssue) return

    setState("submitting")
    try {
      const csrf = await fetch("/api/auth/csrf").then(
        (r) => r.json() as Promise<{ csrfToken: string }>,
      )
      // Follow the redirect: browsers do not apply Set-Cookie on
      // redirect:"manual" responses, and the cookie is how we stay
      // signed in. Failure surfaces as a redirect to /sign-in?error=.
      const response = await fetch("/api/auth/callback/credentials", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          csrfToken: String(csrf.csrfToken ?? ""),
          email,
          password,
          ...(turnstileToken ? { turnstileToken } : {}),
          callbackUrl: new URL(next, window.location.origin).toString(),
        }),
      })

      if (response.ok && !response.url.includes("error=")) {
        router.push(next)
        router.refresh()
        return
      }
      setFormError(friendlyCredentialsError(response.url))
    } catch {
      setFormError("Network problem — check your connection and try again.")
    } finally {
      setState("idle")
    }
  }

  async function submitMagicLink(event: React.FormEvent) {
    event.preventDefault()
    setFormError(undefined)
    setFormSuccess(undefined)

    const emailIssue = validateEmail()
    setEmailError(emailIssue)
    if (emailIssue) return

    setState("submitting")
    try {
      const csrf = await fetch("/api/auth/csrf").then(
        (r) => r.json() as Promise<{ csrfToken: string }>,
      )
      const response = await fetch("/api/auth/signin/email", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          csrfToken: String(csrf.csrfToken ?? ""),
          email,
          callbackUrl: new URL(next, window.location.origin).toString(),
        }),
      })

      if (response.ok && !response.url.includes("error=")) {
        setFormSuccess(
          `If an account can sign in by link, we just sent one to ${email}. Check your inbox — the link expires in 24 hours.`,
        )
        return
      }
      setFormError("Could not send the sign-in link — please try again in a moment.")
    } catch {
      setFormError("Network problem — check your connection and try again.")
    } finally {
      setState("idle")
    }
  }

  return (
    <div className="space-y-5">
      <OAuthButtons
        enabled={oauthEnabled}
        callbackUrl={next}
        sectionLabel="Sign in with a provider"
      />

      {oauthEnabled.google || oauthEnabled.linkedin ? (
        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="bg-border h-px flex-1" />
          <span className="text-muted-foreground text-xs">or with email</span>
          <span className="bg-border h-px flex-1" />
        </div>
      ) : null}

      <Tabs
        value={mode}
        onValueChange={(value) => setMode(value as "password" | "magic")}
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="magic">Email link</TabsTrigger>
        </TabsList>

        <TabsContent value="password" className="mt-4">
          <form onSubmit={submitPassword} noValidate className="space-y-4">
            {formError ? <FormError id="sign-in-error" message={formError} /> : null}
            {formSuccess ? (
              <FormSuccess id="sign-in-success" message={formSuccess} />
            ) : null}

            <div>
              <label
                htmlFor="sign-in-email"
                className="mb-1.5 block text-sm font-medium"
              >
                Email
              </label>
              <Input
                id="sign-in-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={emailError ? true : undefined}
                aria-describedby={emailError ? "sign-in-email-error" : undefined}
                placeholder="name@example.com"
                required
              />
              <FieldError id="sign-in-email-error" message={emailError} />
            </div>

            <PasswordField
              label="Password"
              autoComplete="current-password"
              errorId="sign-in-password-error"
              value={password}
              onChange={setPassword}
              invalid={Boolean(passwordError)}
              placeholder="Your password"
            />
            <FieldError id="sign-in-password-error" message={passwordError} />

            <Turnstile onToken={handleTurnstileToken} />

            <Button type="submit" className="w-full" disabled={state === "submitting"}>
              {state === "submitting" ? (
                <>
                  <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </Button>

            <p className="text-muted-foreground text-center text-sm">
              Forgot your password?{" "}
              <Link
                href="/forgot-password"
                className="text-foreground font-medium underline underline-offset-2"
              >
                Reset it
              </Link>
            </p>
          </form>
        </TabsContent>

        <TabsContent value="magic" className="mt-4">
          <form onSubmit={submitMagicLink} noValidate className="space-y-4">
            {formError ? <FormError id="magic-error" message={formError} /> : null}
            {formSuccess ? (
              <FormSuccess id="magic-success" message={formSuccess} />
            ) : null}

            <div>
              <label htmlFor="magic-email" className="mb-1.5 block text-sm font-medium">
                Email
              </label>
              <Input
                id="magic-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={emailError ? true : undefined}
                aria-describedby={
                  ["magic-email-error", "magic-email-hint"].filter(Boolean).join(" ") ||
                  undefined
                }
                placeholder="name@example.com"
                required
              />
              <FieldError id="magic-email-error" message={emailError} />
              <p id="magic-email-hint" className="text-muted-foreground mt-1.5 text-sm">
                We send a one-time link — no password needed.
              </p>
            </div>

            <Turnstile onToken={handleTurnstileToken} />

            <Button type="submit" className="w-full" disabled={state === "submitting"}>
              {state === "submitting" ? (
                <>
                  <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />
                  Sending link…
                </>
              ) : (
                "Email me a sign-in link"
              )}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <p className="text-muted-foreground text-center text-sm">
        New to Standby.im?{" "}
        <Link
          href="/sign-up"
          className="text-foreground font-medium underline underline-offset-2"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
