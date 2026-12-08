"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useState } from "react"
import { BriefcaseBusinessIcon, Loader2Icon, UserRoundSearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FieldError, FormError, FormSuccess } from "./form-messages"
import { OAuthButtons } from "./oauth-buttons"
import { PasswordField } from "./password-field"
import { Turnstile } from "./turnstile"
import { signUpAction, type FormResult } from "@/server/actions/auth"
import { emailSchema } from "@/server/schemas/auth"

type Role = "PROFESSIONAL" | "HIRER"

const roleOptions: ReadonlyArray<{
  value: Role
  title: string
  description: string
}> = [
  {
    value: "PROFESSIONAL",
    title: "I am a professional",
    description:
      "Publish a profile, flip your status to standby, and get found when someone needs your skills now.",
  },
  {
    value: "HIRER",
    title: "I am hiring",
    description:
      "Search the roster, see who is ready right now, and contact them directly on your terms.",
  },
]

function roleDestination(role: Role): string {
  return role === "HIRER" ? "/onboarding/hirer" : "/onboarding"
}

export function SignUpForm({
  oauthEnabled,
}: {
  oauthEnabled: Record<"google" | "linkedin", boolean>
}) {
  const router = useRouter()
  const [role, setRole] = useState<Role | null>(null)
  const [name, setName] = useState("")
  const [nameError, setNameError] = useState<string | undefined>()
  const [email, setEmail] = useState("")
  const [emailError, setEmailError] = useState<string | undefined>()
  const [password, setPassword] = useState("")
  const [passwordError, setPasswordError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | undefined>()
  const [formSuccess, setFormSuccess] = useState<string | undefined>()
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>()
  const [state, setState] = useState<"idle" | "submitting">("idle")

  const handleTurnstileToken = useCallback((token: string | undefined) => {
    setTurnstileToken(token)
  }, [])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setFormError(undefined)
    setFormSuccess(undefined)
    if (!role) return

    // Inline validation with the same rules the server enforces.
    const nameIssue =
      name.trim().length < 2
        ? "Enter your name — it appears on your account."
        : name.trim().length > 80
          ? "Keep the name under 80 characters."
          : undefined
    setNameError(nameIssue)

    const emailParsed = emailSchema.safeParse(email)
    const emailIssue = emailParsed.success
      ? undefined
      : (emailParsed.error.issues[0]?.message ?? "Enter a valid email address.")
    setEmailError(emailIssue)

    const passwordIssue =
      password.length < 10
        ? "Use at least 10 characters."
        : !/[a-zA-Z]/.test(password)
          ? "Include at least one letter."
          : !/[0-9]/.test(password)
            ? "Include at least one number."
            : undefined
    setPasswordError(passwordIssue)

    if (nameIssue || emailIssue || passwordIssue) return

    setState("submitting")
    const result: FormResult = await signUpAction({
      role,
      name: name.trim(),
      email: emailParsed.success ? emailParsed.data : email,
      password,
      turnstileToken,
    })

    if (result.ok) {
      setFormSuccess(result.message)
      router.push(result.redirectTo ?? "/verify-email")
      return
    }
    // Surface the server's field error inline; everything else form-level.
    if ("field" in result && result.field) {
      if (result.field === "email") setEmailError(result.error)
      else if (result.field === "password") setPasswordError(result.error)
      else if (result.field === "name") setNameError(result.error)
      else setFormError(result.error)
    } else if (!result.ok) {
      setFormError(result.error)
    }
    setState("idle")
  }

  if (!role) {
    return (
      <div className="space-y-4" role="radiogroup" aria-label="I am joining as">
        {roleOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={role === option.value}
            onClick={() => setRole(option.value)}
            className="border-border bg-background hover:border-ring hover:bg-muted focus-visible:ring-ring w-full rounded-xl border p-4 text-left outline-none focus-visible:ring-2"
          >
            <span className="flex items-center gap-2.5">
              {option.value === "PROFESSIONAL" ? (
                <UserRoundSearchIcon
                  aria-hidden="true"
                  className="text-primary size-5"
                />
              ) : (
                <BriefcaseBusinessIcon
                  aria-hidden="true"
                  className="text-primary size-5"
                />
              )}
              <span className="font-medium">{option.title}</span>
            </span>
            <span className="text-muted-foreground mt-1.5 block text-sm">
              {option.description}
            </span>
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <OAuthButtons
        enabled={oauthEnabled}
        callbackUrl={roleDestination(role)}
        sectionLabel="Create an account with a provider"
      />

      {oauthEnabled.google || oauthEnabled.linkedin ? (
        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="bg-border h-px flex-1" />
          <span className="text-muted-foreground text-xs">or with email</span>
          <span className="bg-border h-px flex-1" />
        </div>
      ) : null}

      <form onSubmit={submit} noValidate className="space-y-4">
        {formError ? <FormError id="sign-up-error" message={formError} /> : null}
        {formSuccess ? (
          <FormSuccess id="sign-up-success" message={formSuccess} />
        ) : null}

        <p className="text-muted-foreground text-sm">
          Creating an account as{" "}
          <strong className="text-foreground font-medium">
            {role === "HIRER" ? "a hirer" : "a professional"}
          </strong>
          .{" "}
          <button
            type="button"
            className="text-foreground font-medium underline underline-offset-2"
            onClick={() => setRole(null)}
          >
            Change
          </button>
        </p>

        <div>
          <label htmlFor="sign-up-name" className="mb-1.5 block text-sm font-medium">
            Your name
          </label>
          <Input
            id="sign-up-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={nameError ? true : undefined}
            aria-describedby={nameError ? "sign-up-name-error" : undefined}
            placeholder={role === "HIRER" ? "Alex Morgan" : "Amara Okafor"}
            required
          />
          <FieldError id="sign-up-name-error" message={nameError} />
        </div>

        <div>
          <label htmlFor="sign-up-email" className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <Input
            id="sign-up-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? "sign-up-email-error" : undefined}
            placeholder="name@example.com"
            required
          />
          <FieldError id="sign-up-email-error" message={emailError} />
        </div>

        <div>
          <PasswordField
            label="Password"
            autoComplete="new-password"
            errorId="sign-up-password-error"
            describedBy="sign-up-password-hint"
            value={password}
            onChange={setPassword}
            invalid={Boolean(passwordError)}
            placeholder="At least 10 characters"
          />
          <FieldError id="sign-up-password-error" message={passwordError} />
          <p
            id="sign-up-password-hint"
            className="text-muted-foreground mt-1.5 text-sm"
          >
            At least 10 characters, with a letter and a number.
          </p>
        </div>

        <Turnstile onToken={handleTurnstileToken} />

        <Button type="submit" className="w-full" disabled={state === "submitting"}>
          {state === "submitting" ? (
            <>
              <Loader2Icon aria-hidden="true" className="size-4 animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </Button>

        <p className="text-muted-foreground text-center text-xs">
          By creating an account you agree to our{" "}
          <Link href="/terms" className="text-foreground underline underline-offset-2">
            Terms
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="text-foreground underline underline-offset-2"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <p className="text-muted-foreground text-center text-sm">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="text-foreground font-medium underline underline-offset-2"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
