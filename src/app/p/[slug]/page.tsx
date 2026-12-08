import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { AwardIcon, BriefcaseIcon, GlobeIcon, MapPinIcon } from "lucide-react"

import { StatusPill } from "@/components/ui/status-pill"
import type { AvailabilityStatus } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { profilesTable } from "@/server/db/queries/profiles"
import { expertiseTable } from "@/server/db/queries/expertise"
import { getDb, schema } from "@/server/db"
import { eq } from "drizzle-orm"

/**
 * Public profile page (standby.im/p/<slug>). Published profiles only —
 * the roster phase builds the searchable directory on top of this.
 */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const profile = await profilesTable.getBySlug(slug)
  if (!profile || !profile.publishedAt) {
    return { title: "Profile not found" }
  }
  return {
    title: `${profile.displayName} — ${profile.profession}`,
    description: profile.headline,
  }
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const profile = await profilesTable.getBySlug(slug)

  if (!profile || !profile.publishedAt) {
    notFound()
  }

  const [expertises, experiences, certificates, reviewStats] = await Promise.all([
    expertiseTable.listForProfile(profile.id),
    getDb()
      .select()
      .from(schema.experiences)
      .where(eq(schema.experiences.profileId, profile.id))
      .all(),
    getDb()
      .select()
      .from(schema.certificates)
      .where(eq(schema.certificates.profileId, profile.id))
      .all(),
    getDb()
      .select({ rating: schema.reviews.rating })
      .from(schema.reviews)
      .where(eq(schema.reviews.talentId, profile.userId))
      .all(),
  ])

  const averageRating =
    reviewStats.length > 0
      ? reviewStats.reduce((sum, row) => sum + row.rating, 0) / reviewStats.length
      : null

  const fmtMonth = (ms: number) =>
    new Date(ms).toLocaleDateString("en-US", { month: "short", year: "numeric" })

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-14">
      {/* Identity card */}
      <div className="bg-card border-border rounded-xl border p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            {profile.photoUrl ? (
              <img
                src={profile.photoUrl}
                alt={profile.displayName}
                className="border-border size-20 rounded-full border object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="bg-muted text-muted-foreground flex size-20 items-center justify-center rounded-full text-lg font-semibold"
              >
                {profile.displayName.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div>
              <h1 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                {profile.displayName}
              </h1>
              <p className="text-muted-foreground mt-0.5 text-sm">{profile.headline}</p>
              <p className="text-muted-foreground mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <MapPinIcon aria-hidden="true" className="size-3.5" />
                  {profile.city}, {profile.country}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GlobeIcon aria-hidden="true" className="size-3.5" />
                  {profile.timezone.replaceAll("_", " ")}
                </span>
              </p>
            </div>
          </div>
          <StatusPill
            status={
              (profile.currentStatus === "STANDBY"
                ? "standby"
                : "hired") as AvailabilityStatus
            }
          />
        </div>

        <Separator className="my-4" />

        <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
          <span>
            {profile.ratePreference === "NEGOTIABLE"
              ? `Rate: negotiable${profile.currency ? ` (${profile.currency})` : ""}`
              : profile.rateAmount && profile.currency && profile.ratePreference
                ? `Rate: ${profile.rateAmount.toLocaleString("en-US")} ${profile.currency} / ${profile.ratePreference.toLowerCase()}`
                : "Rate on request"}
          </span>
          {profile.languages && profile.languages.length > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span>Languages: {profile.languages.join(", ")}</span>
            </>
          ) : null}
          {profile.workModes && profile.workModes.length > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{profile.workModes.join(", ").toLowerCase()}</span>
            </>
          ) : null}
          {averageRating !== null ? (
            <>
              <span aria-hidden="true">·</span>
              <span>
                ★ {averageRating.toFixed(1)} from {reviewStats.length} review
                {reviewStats.length === 1 ? "" : "s"}
              </span>
            </>
          ) : null}
        </div>
      </div>

      {/* Skills */}
      {expertises.length > 0 ? (
        <section aria-labelledby="profile-skills" className="mt-6">
          <h2 id="profile-skills" className="mb-3 text-lg font-semibold">
            Skills & expertise
          </h2>
          <ul className="flex flex-wrap gap-2">
            {expertises.map((entry) => (
              <li key={`${entry.name}-${entry.years}`}>
                <Badge variant="secondary">
                  {entry.name} · {entry.level.toLowerCase()} · {entry.years}y
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Experience */}
      {experiences.length > 0 ? (
        <section aria-labelledby="profile-experience" className="mt-8">
          <h2
            id="profile-experience"
            className="mb-3 flex items-center gap-2 text-lg font-semibold"
          >
            <BriefcaseIcon aria-hidden="true" className="size-4" />
            Experience
          </h2>
          <ul className="space-y-3">
            {experiences.map((entry) => (
              <li
                key={entry.id}
                className="border-border bg-card rounded-xl border p-4"
              >
                <p className="font-medium">
                  {entry.role} — {entry.company}
                </p>
                <p className="text-muted-foreground mt-0.5 text-sm">
                  {fmtMonth(entry.start)} –{" "}
                  {entry.end ? fmtMonth(entry.end) : "current"}
                </p>
                {entry.description ? (
                  <p className="mt-2 text-sm">{entry.description}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Certificates */}
      {certificates.length > 0 ? (
        <section aria-labelledby="profile-certificates" className="mt-8">
          <h2
            id="profile-certificates"
            className="mb-3 flex items-center gap-2 text-lg font-semibold"
          >
            <AwardIcon aria-hidden="true" className="size-4" />
            Certificates
          </h2>
          <ul className="space-y-2">
            {certificates.map((entry) => (
              <li
                key={entry.id}
                className="border-border bg-card flex items-center justify-between rounded-xl border p-4"
              >
                <span>
                  <span className="font-medium">{entry.title}</span>
                  <span className="text-muted-foreground"> — {entry.issuer}</span>
                </span>
                <span className="text-muted-foreground text-sm">{entry.year}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Contact gate */}
      <div className="border-border bg-card mt-8 rounded-xl border p-5 text-center shadow-sm sm:p-6">
        <p className="text-sm sm:text-base">
          Want to work with {profile.displayName.split(" ")[0]}? Sign in to send an
          offer or a message — connections happen directly, on your terms.
        </p>
        <Link
          href={`/sign-in?next=${encodeURIComponent(`/p/${profile.publicSlug}`)}`}
          className="bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring mt-4 inline-flex h-10 items-center justify-center rounded-lg px-5 text-sm font-medium outline-none focus-visible:ring-2"
        >
          Sign in to connect
        </Link>
      </div>
    </div>
  )
}
