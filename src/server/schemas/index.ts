import { z } from "zod"

/**
 * Input schemas for the data-access layer. Every mutation is validated
 * here before it reaches the database; the same schemas will be reused
 * by server actions and route handlers in later phases, and the
 * CHECK constraints in the schema are the database-side backstop.
 */

/* ── Shared primitives ────────────────────────────────────────────── */

export const uuidSchema = z.uuid()

/** Unix epoch milliseconds (UTC). */
export const timestampMsSchema = z.number().int().min(0).max(4_102_444_800_000) // year 2100

export const currencySchema = z
  .string()
  .length(3)
  .regex(/^[A-Z]{3}$/, "use a 3-letter ISO 4217 code")
  .transform((value) => value.toUpperCase())

export const rateTypeSchema = z.enum([
  "HOURLY",
  "DAILY",
  "WEEKLY",
  "MONTHLY",
  "ONE_OFF",
])

export const ratePreferenceSchema = z.enum([
  "HOURLY",
  "DAILY",
  "WEEKLY",
  "MONTHLY",
  "ONE_OFF",
  "NEGOTIABLE",
])

export const workModeSchema = z.enum(["REMOTE", "HYBRID", "ON_SITE", "RELOCATION"])
export const engagementTypeSchema = z.enum([
  "CONTRACT",
  "FREELANCE",
  "PART_TIME",
  "FULL_TIME",
  "ONE_OFF",
])

export const visibilitySchema = z.enum(["PUBLIC", "MEMBERS", "HIDDEN"])

export const socialLinkSchema = z.object({
  platform: z.string().min(1).max(40),
  url: z.url().max(500),
})

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const slugSchema = z
  .string()
  .min(2)
  .max(64)
  .regex(slugRegex, "lowercase letters, numbers and single hyphens only")

/* ── Profiles ──────────────────────────────────────────────────────── */

export const profileInputSchema = z.object({
  displayName: z.string().min(2).max(80),
  idNamePart: slugSchema,
  headline: z.string().min(10).max(120),
  bio: z.string().max(2_000).optional(),
  profession: z.string().min(2).max(80),
  country: z.string().min(2).max(60),
  city: z.string().min(2).max(60),
  timezone: z.string().min(3).max(60), // IANA zone name
  ageRange: z.enum(["18-24", "25-34", "35-44", "45-54", "55-64", "65+"]).optional(),
  gender: z.string().max(40).optional(),
  /** Relative /api/files/<key> route URL or an absolute URL. */
  photoUrl: z.string().min(1).max(500).optional(),
  linkedinUrl: z.url().max(500).optional(),
  website: z.url().max(500).optional(),
  socialLinks: z.array(socialLinkSchema).max(10).optional(),
  ratePreference: z
    .enum(["HOURLY", "DAILY", "WEEKLY", "MONTHLY", "ONE_OFF", "NEGOTIABLE"])
    .optional(),
  rateAmount: z.number().int().positive().max(100_000_000).optional(),
  currency: currencySchema.optional(),
  languages: z.array(z.string().min(2).max(40)).max(12).optional(),
  workModes: z.array(workModeSchema).max(4).optional(),
  privacy: z
    .array(
      z.object({
        field: z.string().min(2).max(40),
        visibility: visibilitySchema,
      }),
    )
    .max(20)
    .optional(),
})

/* ── Availability status ────────────────────────────────────────────── */

export const setStatusSchema = z
  .object({
    state: z.enum(["STANDBY", "HIRED"]),
    availableFrom: timestampMsSchema.optional(),
    hoursPerWeek: z.number().int().min(1).max(80).optional(),
    engagementTypes: z.array(engagementTypeSchema).min(1).max(5).optional(),
    note: z.string().max(500).optional(),
    confirmedAt: timestampMsSchema.optional(),
    expiresAt: timestampMsSchema.optional(),
  })
  .refine((value) => value.state === "HIRED" || value.availableFrom !== undefined, {
    message: "availableFrom is required for a STANDBY signal",
  })
  .refine(
    (value) =>
      value.state === "HIRED" ||
      value.expiresAt === undefined ||
      value.availableFrom === undefined ||
      value.expiresAt >= value.availableFrom,
    { message: "expiresAt must not be before availableFrom" },
  )

/* ── Offers ────────────────────────────────────────────────────────── */

export const createOfferSchema = z.object({
  talentId: uuidSchema,
  message: z.string().min(20).max(4_000),
  rateType: rateTypeSchema,
  amount: z.number().int().positive().max(100_000_000),
  currency: currencySchema,
  startDate: timestampMsSchema.optional(),
})

/** Allowed state transitions for an offer. */
export const offerTransitionSchema = z.enum([
  "ACCEPTED",
  "DECLINED",
  "COUNTERED",
  "WITHDRAWN",
  "COMPLETED",
])

/* ── Conversations and messages ────────────────────────────────────── */

export const sendMessageSchema = z.object({
  conversationId: uuidSchema,
  body: z.string().min(1).max(4_000),
})

/* ── Reviews ───────────────────────────────────────────────────────── */

export const createReviewSchema = z.object({
  offerId: uuidSchema,
  rating: z.number().int().min(1).max(5),
  text: z.string().max(2_000).optional(),
})

/* ── Reports ────────────────────────────────────────────────────────── */

export const createReportSchema = z.object({
  targetUserId: uuidSchema,
  reason: z.enum([
    "SPAM",
    "FAKE_PROFILE",
    "INAPPROPRIATE",
    "OFF_PLATFORM_PAYMENT",
    "OTHER",
  ]),
  details: z.string().max(2_000).optional(),
})

/* ── Search (roster queries) ───────────────────────────────────────── */

export const rosterQuerySchema = z.object({
  /** Free text — matched against profile FTS and expertise FTS. */
  q: z.string().max(120).optional(),
  profession: z.string().max(80).optional(),
  country: z.string().max(60).optional(),
  timezone: z.string().max(60).optional(),
  status: z.enum(["STANDBY", "HIRED"]).optional(),
  /** 1-based page number. */
  page: z.coerce.number().int().min(1).max(500).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
})

export type RosterQuery = z.infer<typeof rosterQuerySchema>
