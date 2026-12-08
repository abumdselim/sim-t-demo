import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { env } from "cloudflare:workers"

import { SignUpForm } from "@/components/auth/sign-up-form"
import { getSession } from "@/server/auth/session"

export const metadata: Metadata = {
  title: "Create your account",
  description: "Join Standby.im as a professional or as a hirer.",
  robots: { index: false, follow: false },
}

export default async function SignUpPage() {
  const session = await getSession()
  if (session) {
    redirect("/account")
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
      <div className="mb-8 space-y-2 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Join Standby.im
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Choose how you want to use the network.
        </p>
      </div>

      <div className="bg-card border-border rounded-xl border p-5 shadow-sm sm:p-6">
        <SignUpForm
          oauthEnabled={{
            google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
            linkedin: Boolean(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET),
          }}
        />
      </div>
    </div>
  )
}
