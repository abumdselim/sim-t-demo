import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { count, eq } from "drizzle-orm"
import { ArrowRightIcon, CircleCheckIcon, MailWarningIcon } from "lucide-react"

import { getSession } from "@/server/auth/session"
import { getDb, schema } from "@/server/db"
import { computeCompleteness } from "@/lib/profile-completeness"

export const metadata: Metadata = {
  title: "Your account",
  description: "Your Standby.im account overview.",
  robots: { index: false, follow: false },
}

function Stat({
  label,
  value,
  hint,
}: {
  label: string
  value: React.ReactNode
  hint?: string
}) {
  return (
    <div className="border-border bg-card rounded-xl border p-4">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
      {hint ? <p className="text-muted-foreground mt-1 text-xs">{hint}</p> : null}
    </div>
  )
}

export default async function AccountPage() {
  const session = await getSession()
  if (!session) {
    redirect("/sign-in?next=/account")
  }

  const isProfessional = session.role === "PROFESSIONAL"
  const db = getDb()

  const [hirerProfile] = !isProfessional
    ? await db
        .select()
        .from(schema.hirerProfiles)
        .where(eq(schema.hirerProfiles.userId, session.id))
        .all()
    : []

  const [profile] = isProfessional
    ? await db
        .select()
        .from(schema.profiles)
        .where(eq(schema.profiles.userId, session.id))
        .all()
    : []

  const expertiseCount = profile
    ? ((
        await db
          .select({ value: count() })
          .from(schema.profileExpertises)
          .where(eq(schema.profileExpertises.profileId, profile.id))
          .all()
      )[0]?.value ?? 0)
    : 0
  const experienceCount = profile
    ? ((
        await db
          .select({ value: count() })
          .from(schema.experiences)
          .where(eq(schema.experiences.profileId, profile.id))
          .all()
      )[0]?.value ?? 0)
    : 0
  const certificateCount = profile
    ? ((
        await db
          .select({ value: count() })
          .from(schema.certificates)
          .where(eq(schema.certificates.profileId, profile.id))
          .all()
      )[0]?.value ?? 0)
    : 0

  const completeness =
    profile && isProfessional
      ? computeCompleteness({
          displayName: profile.displayName,
          headline: profile.headline,
          bio: profile.bio,
          photoUrl: profile.photoUrl,
          profession: profile.profession,
          city: profile.city,
          country: profile.country,
          timezone: profile.timezone,
          expertiseCount,
          experienceCount,
          certificateCount,
          rateComplete: profile.ratePreference !== null,
          languagesCount: profile.languages?.length ?? 0,
          workModesCount: profile.workModes?.length ?? 0,
        })
      : 0

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
      <div className="mb-8 space-y-2">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Your account
        </h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          {session.email} · {isProfessional ? "Professional account" : "Hirer account"}
        </p>
      </div>

      {!session.emailVerified ? (
        <div className="border-warning/40 bg-warning/10 rounded-xl border p-4 sm:p-5">
          <p className="flex items-start gap-2.5 text-sm">
            <MailWarningIcon
              aria-hidden="true"
              className="text-warning mt-0.5 size-5 shrink-0"
            />
            <span>
              Your email is not verified yet. Check your inbox for the verification link
              — unverified accounts cannot be contacted by hirers.{" "}
              <Link
                href="/verify-email"
                className="text-foreground font-medium underline underline-offset-2"
              >
                Verification help
              </Link>
            </span>
          </p>
        </div>
      ) : (
        <div className="border-success/30 bg-success/5 rounded-xl border p-4 sm:p-5">
          <p className="flex items-start gap-2.5 text-sm">
            <CircleCheckIcon
              aria-hidden="true"
              className="text-success mt-0.5 size-5 shrink-0"
            />
            <span>
              <span className="font-medium">Email verified.</span> Your account is fully
              active.
            </span>
          </p>
        </div>
      )}

      {isProfessional ? (
        <section aria-labelledby="account-profile" className="mt-8">
          <h2 id="account-profile" className="text-lg font-semibold">
            Your profile
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Stat
              label="Completeness"
              value={`${completeness}%`}
              hint={profile?.publishedAt ? undefined : "Finish the wizard to publish"}
            />
            <Stat
              label="Status"
              value={
                profile
                  ? profile.currentStatus === "STANDBY"
                    ? "Standby"
                    : "Hired / quiet"
                  : "—"
              }
            />
            <Stat
              label="Visibility"
              value={profile?.publishedAt ? "On the roster" : "Not published"}
            />
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {profile?.publishedAt ? (
              <Link
                href={`/p/${profile.publicSlug}`}
                className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium outline-none focus-visible:ring-2"
              >
                View public profile
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            ) : (
              <Link
                href="/onboarding"
                className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium outline-none focus-visible:ring-2"
              >
                {profile ? "Resume profile setup" : "Start profile setup"}
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            )}
            <Link
              href="/browse"
              className="border-border bg-background hover:bg-muted focus-visible:ring-ring inline-flex h-10 items-center justify-center rounded-lg border px-5 text-sm font-medium outline-none focus-visible:ring-2"
            >
              Open the roster
            </Link>
          </div>
        </section>
      ) : (
        <section aria-labelledby="account-hiring" className="mt-8">
          <h2 id="account-hiring" className="text-lg font-semibold">
            Hiring
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Stat
              label="Account type"
              value={
                hirerProfile?.kind === "COMPANY"
                  ? "Company"
                  : hirerProfile
                    ? "Individual"
                    : "—"
              }
            />
            <Stat
              label="Roster access"
              value="Search and contact"
              hint="Free while Standby.im is in its founding phase"
            />
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            {!hirerProfile?.completedAt ? (
              <Link
                href="/onboarding/hirer"
                className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring inline-flex h-10 items-center justify-center gap-2 rounded-lg px-5 text-sm font-medium outline-none focus-visible:ring-2"
              >
                Finish hirer setup
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            ) : null}
            <Link
              href="/browse"
              className="border-border bg-background hover:bg-muted focus-visible:ring-ring inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-5 text-sm font-medium outline-none focus-visible:ring-2"
            >
              Find standby talent
            </Link>
          </div>
        </section>
      )}
    </div>
  )
}
