import { z } from "zod"

import {
  certificateDraftSchema,
  draftAvailabilitySchema,
  draftExperienceSchema,
  draftExpertiseSchema,
  draftRateSchema,
} from "@/types/onboarding-schemas"

/**
 * Per-step validation for the onboarding wizard autosave. Every save
 * is validated here before it reaches the KV draft; the publish-time
 * schema (below) re-validates the complete draft strictly.
 */

export const onboardingDraftSchema = z.object({
  version: z.literal(1),
  step: z.number().int().min(1).max(6),
  updatedAt: z.number().int().positive(),
  displayName: z.string().trim().max(80).default(""),
  headline: z.string().trim().max(120).default(""),
  bio: z.string().trim().max(2000).default(""),
  profession: z.string().trim().max(80).default(""),
  expertises: z.array(draftExpertiseSchema).max(12).default([]),
  city: z.string().trim().max(60).default(""),
  country: z.string().trim().max(60).default(""),
  timezone: z.string().trim().max(60).default(""),
  experiences: z.array(draftExperienceSchema).max(12).default([]),
  certificates: z.array(certificateDraftSchema).max(12).default([]),
  photoUrl: z.string().max(300).nullable().default(null),
  idNamePart: z
    .string()
    .trim()
    .max(64)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message: "Lowercase letters, numbers and single hyphens only.",
    })
    .default("member"),
  availability: draftAvailabilitySchema,
  rate: draftRateSchema,
  languages: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  workModes: z
    .array(z.enum(["REMOTE", "HYBRID", "ON_SITE", "RELOCATION"]))
    .max(4)
    .default([]),
})

export type OnboardingDraftValidated = z.infer<typeof onboardingDraftSchema>

/** Step 1 — profession & expertise (plus headline/bio identity text). */
export const step1Schema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Enter the name shown on your profile.")
    .max(80),
  headline: z
    .string()
    .trim()
    .min(10, "Write a one-line headline of at least 10 characters.")
    .max(120),
  bio: z.string().trim().max(2000).optional().default(""),
  profession: z
    .string()
    .trim()
    .min(2, "Name your profession, e.g. Registered Nurse.")
    .max(80),
  expertises: z.array(draftExpertiseSchema).max(12),
})

/** Step 2 — location & timezone. */
export const step2Schema = z.object({
  city: z.string().trim().min(2, "Enter your city.").max(60),
  country: z.string().trim().min(2, "Select or enter your country.").max(60),
  timezone: z.string().trim().min(3, "Pick your timezone.").max(60),
})

/** Step 3 — experience & certificates. */
export const step3Schema = z.object({
  experiences: z.array(draftExperienceSchema).max(12),
  certificates: z.array(certificateDraftSchema).max(12),
})

/** Step 4 — photo & ID-name part. */
export const step4Schema = z.object({
  photoUrl: z.string().max(300).nullable(),
  idNamePart: z
    .string()
    .trim()
    .min(2, "Pick the address part of your public profile URL.")
    .max(64)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      message:
        "Lowercase letters, numbers and single hyphens only — e.g. amara-okafor.",
    }),
})

/** Step 5 — availability & rate. */
export const step5Schema = z
  .object({
    availability: draftAvailabilitySchema,
    rate: draftRateSchema,
    languages: z
      .array(z.string().trim().min(1, "Language names cannot be empty.").max(40))
      .max(12),
    workModes: z.array(z.enum(["REMOTE", "HYBRID", "ON_SITE", "RELOCATION"])).max(4),
  })
  .refine(
    (value) =>
      value.availability.state === "HIRED" ||
      (value.availability.availableFrom !== null &&
        value.availability.availableFrom !== ""),
    {
      message: "A standby signal needs the date you are available from.",
      path: ["availability", "availableFrom"],
    },
  )
  .refine(
    (value) => value.rate.preference !== "NEGOTIABLE" || value.rate.currency !== null,
    { message: "Pick the currency you quote in.", path: ["rate", "currency"] },
  )
  .refine(
    (value) =>
      value.rate.preference === null ||
      value.rate.preference === "NEGOTIABLE" ||
      (value.rate.amount !== null && value.rate.currency !== null),
    {
      message: "Add your rate amount and currency, or choose 'Prefer to negotiate'.",
      path: ["rate", "amount"],
    },
  )

/** Publish-time validation of the complete draft. */
export const publishDraftSchema = z
  .object({
    displayName: z.string().trim().min(2).max(80),
    headline: z.string().trim().min(10).max(120),
    bio: z.string().trim().max(2000),
    profession: z.string().trim().min(2).max(80),
    expertises: z.array(draftExpertiseSchema).max(12),
    city: z.string().trim().min(2).max(60),
    country: z.string().trim().min(2).max(60),
    timezone: z.string().trim().min(3).max(60),
    experiences: z.array(draftExperienceSchema).max(12),
    certificates: z.array(certificateDraftSchema).max(12),
    photoUrl: z.string().max(300).nullable(),
    idNamePart: z
      .string()
      .trim()
      .min(2)
      .max(64)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    availability: draftAvailabilitySchema,
    rate: draftRateSchema,
    languages: z.array(z.string().trim().min(1).max(40)).max(12),
    workModes: z.array(z.enum(["REMOTE", "HYBRID", "ON_SITE", "RELOCATION"])).max(4),
  })
  .refine(
    (value) =>
      value.availability.state === "HIRED" ||
      (value.availability.availableFrom !== null &&
        value.availability.availableFrom !== ""),
    { message: "A standby signal needs the date you are available from." },
  )
