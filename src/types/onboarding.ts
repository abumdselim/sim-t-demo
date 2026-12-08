import type {
  EngagementType,
  ExpertiseLevel,
  RatePreference,
  WorkMode,
} from "@/server/db/schema"

/**
 * The professional onboarding wizard draft. Autosaved to the CACHE KV
 * namespace per user (30-day expiry) and converted to a real profile
 * on publish — no half-written rows in the profiles table.
 */

export type ExpertiseDraft = {
  name: string
  level: ExpertiseLevel
  years: number
}

export type ExperienceDraft = {
  company: string
  role: string
  /** "YYYY-MM" */
  start: string
  /** "YYYY-MM" or null for "current" */
  end: string | null
  description: string
}

export type CertificateDraft = {
  title: string
  issuer: string
  year: number
}

export type AvailabilityDraft = {
  state: "STANDBY" | "HIRED"
  /** "YYYY-MM-DD" */
  availableFrom: string | null
  hoursPerWeek: number | null
  engagementTypes: EngagementType[]
  note: string
  /** "YYYY-MM-DD" */
  expiresAt: string | null
}

export type RateDraft = {
  preference: RatePreference | null
  amount: number | null
  currency: string | null
}

export type OnboardingDraft = {
  version: 1
  /** Highest wizard step the user reached (1–6). */
  step: number
  updatedAt: number
  displayName: string
  headline: string
  bio: string
  profession: string
  expertises: ExpertiseDraft[]
  city: string
  country: string
  timezone: string
  experiences: ExperienceDraft[]
  certificates: CertificateDraft[]
  photoUrl: string | null
  idNamePart: string
  availability: AvailabilityDraft
  rate: RateDraft
  languages: string[]
  workModes: WorkMode[]
}

export const ONBOARDING_STEPS = [
  { number: 1, title: "Profession & expertise" },
  { number: 2, title: "Location & timezone" },
  { number: 3, title: "Experience & certificates" },
  { number: 4, title: "Photo & name" },
  { number: 5, title: "Availability & rate" },
  { number: 6, title: "Review & publish" },
] as const

export function emptyDraft(user: {
  name: string | null
  email: string
}): OnboardingDraft {
  const slugBase =
    (user.name ?? user.email.split("@")[0] ?? "member")
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-+|-+$/g, "")
      .slice(0, 48) || "member"

  return {
    version: 1,
    step: 1,
    updatedAt: Date.now(),
    displayName: user.name ?? "",
    headline: "",
    bio: "",
    profession: "",
    expertises: [],
    city: "",
    country: "",
    timezone: "",
    experiences: [],
    certificates: [],
    photoUrl: null,
    idNamePart: slugBase,
    availability: {
      state: "HIRED",
      availableFrom: null,
      hoursPerWeek: null,
      engagementTypes: [],
      note: "",
      expiresAt: null,
    },
    rate: { preference: null, amount: null, currency: null },
    languages: [],
    workModes: [],
  }
}
