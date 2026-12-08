import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2Icon, MailCheckIcon } from "lucide-react"

import { verifyEmailTokenAction } from "@/server/actions/auth"

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Confirm your email address to activate your Standby.im account.",
  robots: { index: false, follow: false },
}

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; sent?: string }>
}) {
  const { token, sent } = await searchParams

  // State 1: the user just signed up / requested a link — waiting for
  // them to click it (no token in the URL yet).
  if (!token) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
        <div className="bg-card border-border rounded-xl border p-6 text-center shadow-sm sm:p-8">
          <MailCheckIcon aria-hidden="true" className="text-primary mx-auto size-10" />
          <h1 className="font-display mt-4 text-2xl font-semibold tracking-tight">
            Check your inbox
          </h1>
          <p className="text-muted-foreground mt-2 text-sm sm:text-base">
            {sent
              ? `We sent a verification link to ${sent}. Click it to activate your account — the link expires in 24 hours.`
              : "Follow the verification link we emailed you to activate your account. Links expire in 24 hours."}
          </p>
          <p className="text-muted-foreground mt-4 text-sm">
            Nothing arrived? Check your spam folder, or{" "}
            <Link
              href="/sign-in"
              className="text-foreground font-medium underline underline-offset-2"
            >
              try a sign-in link
            </Link>{" "}
            instead.
          </p>
        </div>
      </div>
    )
  }

  // State 2: the email link was clicked — consume the token.
  const result = await verifyEmailTokenAction(token)

  if (result.ok) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
        <div className="bg-card border-border rounded-xl border p-6 text-center shadow-sm sm:p-8">
          <CheckCircle2Icon
            aria-hidden="true"
            className="text-success mx-auto size-10"
          />
          <h1 className="font-display mt-4 text-2xl font-semibold tracking-tight">
            Email verified
          </h1>
          <p className="text-muted-foreground mt-2 text-sm sm:text-base">
            Your account is active. Sign in to continue — professionals go straight into
            the profile wizard, hirers into the two-step setup.
          </p>
          <Link
            href="/sign-in?verified=1"
            className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring mt-5 inline-flex h-10 items-center justify-center rounded-lg px-5 text-sm font-medium outline-none focus-visible:ring-2"
          >
            Sign in
          </Link>
        </div>
      </div>
    )
  }

  // State 3: invalid or expired token.
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
      <div className="border-destructive/40 bg-destructive/5 rounded-xl border p-6 sm:p-8">
        <h1 className="font-display text-xl font-semibold tracking-tight">
          This link is not valid
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">{result.error}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Link
            href="/sign-in"
            className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring inline-flex h-10 flex-1 items-center justify-center rounded-lg px-5 text-sm font-medium outline-none focus-visible:ring-2"
          >
            Go to sign in
          </Link>
          <Link
            href="/sign-up"
            className="border-border bg-background hover:bg-muted focus-visible:ring-ring inline-flex h-10 flex-1 items-center justify-center rounded-lg border px-5 text-sm font-medium outline-none focus-visible:ring-2"
          >
            Create a new account
          </Link>
        </div>
      </div>
    </div>
  )
}
