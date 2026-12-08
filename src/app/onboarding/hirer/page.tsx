import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { eq } from "drizzle-orm"

import { HirerOnboarding } from "@/components/onboarding/hirer-onboarding"
import { getSession } from "@/server/auth/session"
import { getDb, schema } from "@/server/db"

export const metadata: Metadata = {
  title: "Hirer setup",
  description: "Tell professionals who is hiring.",
  robots: { index: false, follow: false },
}

export default async function HirerOnboardingPage() {
  const session = await getSession()
  if (!session) {
    redirect("/sign-in?next=/onboarding/hirer")
  }
  if (session.role !== "HIRER") {
    redirect("/onboarding")
  }

  const db = getDb()
  const [existing] = await db
    .select()
    .from(schema.hirerProfiles)
    .where(eq(schema.hirerProfiles.userId, session.id))
    .all()

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
      <div className="mb-8 space-y-2 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Two quick steps, then you can hire
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          This is what professionals see when you reach out — no profile to build.
        </p>
      </div>

      {existing?.completedAt ? (
        <div className="bg-card border-border mx-auto w-full max-w-lg rounded-xl border p-6 text-center shadow-sm">
          <p className="text-muted-foreground text-sm">
            Your hirer setup is complete. You can head straight to the roster.
          </p>
        </div>
      ) : (
        <HirerOnboarding
          name={session.name}
          existing={
            existing
              ? {
                  kind: existing.kind,
                  companyName: existing.companyName,
                  website: existing.website,
                }
              : null
          }
        />
      )}
    </div>
  )
}
