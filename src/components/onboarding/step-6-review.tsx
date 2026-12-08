"use client"

import Link from "next/link"

import { computeCompleteness } from "@/lib/profile-completeness"
import type { OnboardingDraft } from "@/types/onboarding"

/** Step 6 — review everything, jump back to fix, then publish. */

function Row({
  label,
  value,
  step,
  onJump,
}: {
  label: string
  value: React.ReactNode
  step: number
  onJump: (step: number) => void
}) {
  const isEmpty =
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim().length === 0)
  return (
    <div className="border-border flex items-start justify-between gap-3 border-b py-2.5 last:border-b-0">
      <dt className="text-muted-foreground shrink-0 text-sm">{label}</dt>
      <dd className="text-right text-sm">
        {isEmpty ? (
          <button
            type="button"
            className="text-destructive underline underline-offset-2"
            onClick={() => onJump(step)}
          >
            Not filled — add it
          </button>
        ) : (
          value
        )}
      </dd>
    </div>
  )
}

export function Step6Review({
  draft,
  onJump,
}: {
  draft: OnboardingDraft
  onJump: (step: number) => void
}) {
  const completeness = computeCompleteness({
    displayName: draft.displayName || null,
    headline: draft.headline || null,
    bio: draft.bio || null,
    photoUrl: draft.photoUrl,
    profession: draft.profession || null,
    city: draft.city || null,
    country: draft.country || null,
    timezone: draft.timezone || null,
    expertiseCount: draft.expertises.length,
    experienceCount: draft.experiences.length,
    certificateCount: draft.certificates.length,
    rateComplete:
      draft.rate.preference === "NEGOTIABLE"
        ? draft.rate.currency !== null
        : draft.rate.amount !== null && draft.rate.currency !== null,
    languagesCount: draft.languages.length,
    workModesCount: draft.workModes.length,
  })

  const rateValue =
    draft.rate.preference === "NEGOTIABLE"
      ? `Negotiable${draft.rate.currency ? ` (${draft.rate.currency})` : ""}`
      : draft.rate.amount && draft.rate.currency
        ? `${draft.rate.amount.toLocaleString("en-US")} ${draft.rate.currency} / ${draft.rate.preference?.toLowerCase() ?? ""}`
        : null

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">Ready to publish</p>
        <p className="text-muted-foreground text-sm" aria-live="polite">
          Profile {completeness}% complete
        </p>
      </div>

      <dl className="border-border rounded-lg border px-4">
        <Row label="Name" value={draft.displayName} step={1} onJump={onJump} />
        <Row label="Headline" value={draft.headline} step={1} onJump={onJump} />
        <Row label="Profession" value={draft.profession} step={1} onJump={onJump} />
        <Row
          label="Skills"
          value={
            draft.expertises.length > 0
              ? draft.expertises
                  .map(
                    (entry) =>
                      `${entry.name} (${entry.level.toLowerCase()}, ${entry.years}y)`,
                  )
                  .join(", ")
              : null
          }
          step={1}
          onJump={onJump}
        />
        <Row
          label="Location"
          value={draft.city || draft.country ? `${draft.city}, ${draft.country}` : null}
          step={2}
          onJump={onJump}
        />
        <Row
          label="Timezone"
          value={draft.timezone ? draft.timezone.replaceAll("_", " ") : null}
          step={2}
          onJump={onJump}
        />
        <Row
          label="Experience"
          value={
            draft.experiences.length > 0
              ? `${draft.experiences.length} position${draft.experiences.length === 1 ? "" : "s"}`
              : null
          }
          step={3}
          onJump={onJump}
        />
        <Row
          label="Certificates"
          value={
            draft.certificates.length > 0 ? `${draft.certificates.length} listed` : null
          }
          step={3}
          onJump={onJump}
        />
        <Row
          label="Photo"
          value={draft.photoUrl ? "Added" : null}
          step={4}
          onJump={onJump}
        />
        <Row
          label="Profile address"
          value={draft.idNamePart ? `standby.im/p/${draft.idNamePart}` : null}
          step={4}
          onJump={onJump}
        />
        <Row
          label="Status"
          value={
            draft.availability.state === "STANDBY"
              ? `Standby${draft.availability.availableFrom ? ` from ${draft.availability.availableFrom}` : ""}`
              : "Hired / quiet"
          }
          step={5}
          onJump={onJump}
        />
        <Row label="Rate" value={rateValue} step={5} onJump={onJump} />
        <Row
          label="Languages"
          value={draft.languages.join(", ") || null}
          step={5}
          onJump={onJump}
        />
        <Row
          label="Work modes"
          value={draft.workModes.join(", ").toLowerCase() || null}
          step={5}
          onJump={onJump}
        />
      </dl>

      <p className="text-muted-foreground text-sm">
        Publishing puts you on the public roster at{" "}
        <span className="text-foreground font-medium">
          standby.im/p/{draft.idNamePart || "your-name"}
        </span>
        . You can edit everything afterwards from your account. See our{" "}
        <Link href="/privacy" className="text-foreground underline underline-offset-2">
          privacy policy
        </Link>{" "}
        for what is public and what stays private.
      </p>
    </div>
  )
}
