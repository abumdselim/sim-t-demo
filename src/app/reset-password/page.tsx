import type { Metadata } from "next"

import { ResetPasswordForm } from "@/components/auth/reset-password-form"

export const metadata: Metadata = {
  title: "Set a new password",
  description: "Choose a new password for your Standby.im account.",
  robots: { index: false, follow: false },
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
      <div className="mb-8 space-y-2 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Choose a new password
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Pick something you have not used elsewhere.
        </p>
      </div>

      <div className="bg-card border-border rounded-xl border p-5 shadow-sm sm:p-6">
        {token ? (
          <ResetPasswordForm token={token} />
        ) : (
          <p className="text-muted-foreground text-sm" role="alert">
            This page needs a reset link from your email. If you followed the link from
            an email and see this, the link was incomplete — request a fresh one from
            the forgot-password page.
          </p>
        )}
      </div>
    </div>
  )
}
