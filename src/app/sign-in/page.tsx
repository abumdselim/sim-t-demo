import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { env } from "cloudflare:workers"

import { SignInForm } from "@/components/auth/sign-in-form"
import { getSession } from "@/server/auth/session"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Standby.im account.",
  robots: { index: false, follow: false },
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const { next } = await searchParams
  const session = await getSession()

  // Already signed in: go straight to the right destination.
  if (session) {
    redirect(next ?? "/account")
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
      <div className="mb-8 space-y-2 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Sign in to Standby.im
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Show yourself standby, or find the people who are.
        </p>
      </div>

      <div className="bg-card border-border rounded-xl border p-5 shadow-sm sm:p-6">
        <SignInForm
          oauthEnabled={{
            google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
            linkedin: Boolean(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET),
          }}
        />
      </div>
    </div>
  )
}
