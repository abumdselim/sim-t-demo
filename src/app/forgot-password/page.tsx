import type { Metadata } from "next"

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form"

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a password reset link for your Standby.im account.",
  robots: { index: false, follow: false },
}

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-16">
      <div className="mb-8 space-y-2 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Reset your password
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Enter the email on your account and we will send a one-hour reset link.
        </p>
      </div>

      <div className="bg-card border-border rounded-xl border p-5 shadow-sm sm:p-6">
        <ForgotPasswordForm />
      </div>
    </div>
  )
}
