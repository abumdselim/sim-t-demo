"use server"

import { eq } from "drizzle-orm"
import { env } from "cloudflare:workers"
import type { BatchItem } from "drizzle-orm/batch"

import { getDb, schema } from "@/server/db"
import { profilesTable } from "@/server/db/queries/profiles"
import { expertiseTable } from "@/server/db/queries/expertise"
import { status } from "@/server/db/queries/status"
import { getSession } from "@/server/auth/session"
import { uploadFile, deleteFile } from "@/server/files"
import {
  onboardingDraftSchema,
  publishDraftSchema,
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  step5Schema,
} from "@/server/schemas/onboarding"
import { computeCompleteness } from "@/lib/profile-completeness"
import { emptyDraft, type OnboardingDraft } from "@/types/onboarding"

/**
 * Professional onboarding autosave.
 *
 * The wizard writes each step to a KV draft (`onboarding:<userId>`,
 * 30-day expiry) — no half-written profile rows. Publish validates the
 * whole draft, then writes the profile, its children, and the first
 * status event in atomic D1 batches, and only then removes the draft,
 * so an interrupted publish can be retried without duplicates.
 */

const DRAFT_TTL_SECONDS = 30 * 24 * 60 * 60
const draftKey = (userId: string) => `onboarding:${userId}`

export type StepSaveResult =
  | { ok: true; completeness: number; savedAt: number }
  | { ok: false; error: string; field?: string }

export async function readDraft(userId: string): Promise<OnboardingDraft | null> {
  const raw = await env.CACHE.get(draftKey(userId))
  if (!raw) return null
  try {
    return onboardingDraftSchema.parse(JSON.parse(raw))
  } catch (error) {
    console.warn("onboarding draft parse failed — starting fresh", error)
    return null
  }
}

/** Server-side read for the /onboarding page; starts a draft if none. */
export async function getOrCreateDraft(user: {
  id: string
  name: string | null
  email: string
}): Promise<OnboardingDraft> {
  const existing = await readDraft(user.id)
  if (existing) return existing
  return emptyDraft(user)
}

async function writeDraft(userId: string, draft: OnboardingDraft): Promise<void> {
  draft.updatedAt = Date.now()
  await env.CACHE.put(draftKey(userId), JSON.stringify(draft), {
    expirationTtl: DRAFT_TTL_SECONDS,
  })
}

function stepValidators() {
  return {
    1: step1Schema,
    2: step2Schema,
    3: step3Schema,
    4: step4Schema,
    5: step5Schema,
  } as const
}

/** Autosave one wizard step. Validates, merges into the draft, stores. */
export async function saveOnboardingStepAction(
  step: 1 | 2 | 3 | 4 | 5,
  data: unknown,
): Promise<StepSaveResult> {
  const session = await getSession()
  if (!session) return { ok: false, error: "Please sign in to save your progress." }

  const validators = stepValidators()
  const validator = validators[step]
  if (!validator) return { ok: false, error: "This step cannot be saved." }

  const parsed = validator.safeParse(data)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return {
      ok: false,
      error: issue?.message ?? "Check the values on this step.",
      field: issue ? String(issue.path[0] ?? "") : undefined,
    }
  }

  const draft =
    (await readDraft(session.id)) ??
    emptyDraft({ name: session.name, email: session.email })
  Object.assign(draft, parsed.data)
  draft.step = Math.max(draft.step, step)

  // Completeness from whatever is filled so far (the wizard shows it live).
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

  await writeDraft(session.id, draft)
  return { ok: true, completeness, savedAt: Date.now() }
}

/** Live availability check for the chosen profile address. */
export async function checkIdNamePartAction(value: string): Promise<{
  available: boolean
  suggestion?: string
}> {
  const session = await getSession()
  if (!session) return { available: false }

  const normalized = value.trim().toLowerCase()
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized) || normalized.length < 2) {
    return { available: false }
  }

  const db = getDb()
  const [taken] = await db
    .select({ id: schema.profiles.id })
    .from(schema.profiles)
    .where(eq(schema.profiles.idNamePart, normalized))
    .all()

  if (!taken) return { available: true }

  // Find a free suffix to suggest.
  for (let attempt = 2; attempt < 100; attempt += 1) {
    const candidate = `${normalized}-${attempt}`
    const [existing] = await db
      .select({ id: schema.profiles.id })
      .from(schema.profiles)
      .where(eq(schema.profiles.idNamePart, candidate))
      .all()
    if (!existing) return { available: false, suggestion: candidate }
  }
  return { available: false }
}

/** Photo upload for step 4; replaces the previous draft photo. */
export async function uploadPhotoAction(
  formData: FormData,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const session = await getSession()
  if (!session) return { ok: false, error: "Please sign in first." }

  const file = formData.get("file")
  if (!(file instanceof File)) {
    return { ok: false, error: "Choose an image file to upload." }
  }

  const result = await uploadFile(session.id, "photo", file)
  if (!result.ok) return result

  const draft =
    (await readDraft(session.id)) ??
    emptyDraft({ name: session.name, email: session.email })
  if (draft.photoUrl && draft.photoUrl !== result.url) {
    await deleteFile(draft.photoUrl)
  }
  draft.photoUrl = result.url
  await writeDraft(session.id, draft)
  return result
}

/* ── Publish ──────────────────────────────────────────────────────── */

function monthToMs(month: string, endOfDay: boolean): number {
  const [year, monthIndex] = month.split("-").map(Number) as [number, number]
  return endOfDay
    ? Date.UTC(year, monthIndex, 1) - 1 // last millisecond of the month
    : Date.UTC(year, monthIndex - 1, 1)
}

function dateToMs(date: string): number {
  return Date.parse(`${date}T00:00:00.000Z`)
}

/** Publish the draft: profile + children + first status event. */
export async function publishProfileAction(): Promise<
  { ok: true; slug: string; completeness: number } | { ok: false; error: string }
> {
  const session = await getSession()
  if (!session) return { ok: false, error: "Please sign in first." }

  const draft = await readDraft(session.id)
  if (!draft) {
    return {
      ok: false,
      error: "Your draft has expired — please fill the wizard again.",
    }
  }

  const parsed = publishDraftSchema.safeParse(draft)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return {
      ok: false,
      error: `Step ${issue ? (issue.path[0] === "availability" ? "5" : "1") : ""} needs attention: ${issue?.message ?? "incomplete data"}. Go back and check it, then publish again.`,
    }
  }
  const data = parsed.data

  try {
    const db = getDb()
    const now = Date.now()

    const completeness = computeCompleteness({
      displayName: data.displayName,
      headline: data.headline,
      bio: data.bio || null,
      photoUrl: data.photoUrl,
      profession: data.profession,
      city: data.city,
      country: data.country,
      timezone: data.timezone,
      expertiseCount: data.expertises.length,
      experienceCount: data.experiences.length,
      certificateCount: data.certificates.length,
      rateComplete:
        data.rate.preference === "NEGOTIABLE"
          ? data.rate.currency !== null
          : data.rate.amount !== null && data.rate.currency !== null,
      languagesCount: data.languages.length,
      workModesCount: data.workModes.length,
    })

    // Reuse the profile row when a retry finds one (create is not
    // idempotent; updates are).
    const existing = await profilesTable.getByUserId(session.id)
    let profileId: string
    let slug: string

    const profileValues = {
      displayName: data.displayName,
      headline: data.headline,
      bio: data.bio || null,
      profession: data.profession,
      country: data.country,
      city: data.city,
      timezone: data.timezone,
      photoUrl: data.photoUrl,
      ratePreference: data.rate.preference,
      rateAmount: data.rate.amount,
      currency: data.rate.currency,
      languages: data.languages,
      workModes: data.workModes,
    }

    if (existing) {
      profileId = existing.id
      slug = existing.publicSlug
      await db
        .update(schema.profiles)
        .set({ ...profileValues, idNamePart: data.idNamePart, updatedAt: now })
        .where(eq(schema.profiles.id, profileId))
    } else {
      const created = await profilesTable.create(session.id, {
        displayName: data.displayName,
        idNamePart: data.idNamePart,
        headline: data.headline,
        bio: data.bio,
        profession: data.profession,
        country: data.country,
        city: data.city,
        timezone: data.timezone,
        photoUrl: data.photoUrl ?? undefined,
        ratePreference: data.rate.preference ?? undefined,
        rateAmount: data.rate.amount ?? undefined,
        currency: data.rate.currency ?? undefined,
        languages: data.languages,
        workModes: data.workModes,
      })
      profileId = created.id
      slug = created.publicSlug
    }

    // Publish state + children in one atomic batch. Experiences and
    // certificates replace whatever exists (retry-safe).
    const batch: [BatchItem<"sqlite">, ...BatchItem<"sqlite">[]] = [
      db
        .update(schema.profiles)
        .set({
          publishedAt: now,
          onboardingStep: 6,
          completeness,
          updatedAt: now,
        })
        .where(eq(schema.profiles.id, profileId)),
      db.delete(schema.experiences).where(eq(schema.experiences.profileId, profileId)),
      db
        .delete(schema.certificates)
        .where(eq(schema.certificates.profileId, profileId)),
      ...data.experiences.map((entry) =>
        db.insert(schema.experiences).values({
          id: crypto.randomUUID(),
          profileId,
          company: entry.company,
          role: entry.role,
          start: monthToMs(entry.start, false),
          end: entry.end ? monthToMs(entry.end, true) : null,
          description: entry.description || null,
        }),
      ),
      ...data.certificates.map((entry) =>
        db.insert(schema.certificates).values({
          id: crypto.randomUUID(),
          profileId,
          title: entry.title,
          issuer: entry.issuer,
          year: entry.year,
          verificationStatus: "UNVERIFIED",
        }),
      ),
    ]
    await db.batch(batch)

    // Expertise links (catalogue upsert + link replace).
    await expertiseTable.linkExpertises(
      profileId,
      data.expertises.map((entry) => ({
        name: entry.name,
        level: entry.level,
        years: entry.years,
      })),
    )

    // First status event (and the denormalized profile state) atomically.
    await status.set(session.id, {
      state: data.availability.state,
      availableFrom: data.availability.availableFrom
        ? dateToMs(data.availability.availableFrom)
        : undefined,
      hoursPerWeek: data.availability.hoursPerWeek ?? undefined,
      engagementTypes: data.availability.engagementTypes.length
        ? data.availability.engagementTypes
        : undefined,
      note: data.availability.note || undefined,
      confirmedAt: now,
      expiresAt: data.availability.expiresAt
        ? dateToMs(data.availability.expiresAt)
        : undefined,
    })

    // Only now remove the draft — an interrupted publish can retry.
    await env.CACHE.delete(draftKey(session.id))

    return { ok: true, slug, completeness }
  } catch (error) {
    console.error("publishProfileAction failed", error)
    return {
      ok: false,
      error:
        "Publishing failed — nothing was lost. Your answers are saved; please try again.",
    }
  }
}
