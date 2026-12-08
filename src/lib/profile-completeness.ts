/**
 * Profile completeness (0–100), shared by the onboarding wizard's
 * progress display and the stored profile value.
 *
 * Weights reflect what a hirer needs to trust and contact a profile:
 * identity and signal first, proof second, extras last.
 */

export type CompletenessInput = {
  displayName: string | null
  headline: string | null
  bio: string | null
  photoUrl: string | null
  profession: string | null
  city: string | null
  country: string | null
  timezone: string | null
  expertiseCount: number
  experienceCount: number
  certificateCount: number
  rateComplete: boolean
  languagesCount: number
  workModesCount: number
}

type Weight = {
  field: keyof CompletenessInput
  points: number
  met: (value: CompletenessInput[keyof CompletenessInput]) => boolean
}

const present = (value: unknown) =>
  typeof value === "string" ? value.trim().length > 0 : value !== null

const weights: readonly Weight[] = [
  { field: "displayName", points: 10, met: present },
  { field: "headline", points: 15, met: present },
  { field: "profession", points: 10, met: present },
  { field: "photoUrl", points: 10, met: present },
  { field: "expertiseCount", points: 10, met: (v) => Number(v) >= 1 },
  { field: "experienceCount", points: 10, met: (v) => Number(v) >= 1 },
  { field: "rateComplete", points: 10, met: Boolean },
  { field: "timezone", points: 5, met: present },
  { field: "city", points: 5, met: present },
  { field: "languagesCount", points: 5, met: (v) => Number(v) >= 1 },
  { field: "workModesCount", points: 5, met: (v) => Number(v) >= 1 },
  { field: "bio", points: 5, met: present },
  { field: "certificateCount", points: 5, met: (v) => Number(v) >= 1 },
]

export function computeCompleteness(input: CompletenessInput): number {
  let score = 0
  for (const weight of weights) {
    if (weight.met(input[weight.field])) score += weight.points
  }
  return score
}
