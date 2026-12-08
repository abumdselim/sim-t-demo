import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { OnboardingWizard } from "@/components/onboarding/wizard"
import { getSession } from "@/server/auth/session"
import { profilesTable } from "@/server/db/queries/profiles"
import { getOrCreateDraft } from "@/server/actions/onboarding"

export const metadata: Metadata = {
  title: "Set up your profile",
  description: "Create your professional profile on Standby.im.",
  robots: { index: false, follow: false },
}

export default async function OnboardingPage() {
  const session = await getSession()
  if (!session) {
    redirect("/sign-in?next=/onboarding")
  }
  if (session.role !== "PROFESSIONAL") {
    redirect("/onboarding/hirer")
  }

  // Already published: the wizard is done — go to the account overview.
  const profile = await profilesTable.getByUserId(session.id)
  if (profile?.publishedAt) {
    redirect("/account")
  }

  const draft = await getOrCreateDraft(session)
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
      <div className="mb-8 space-y-2 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Set up your profile
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Six short steps. Everything saves automatically — leave and come back any
          time.
        </p>
      </div>
      <OnboardingWizard initialDraft={draft} />
    </div>
  )
}
