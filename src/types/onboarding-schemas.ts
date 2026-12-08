import { z } from "zod"

/**
 * Field-level schemas for onboarding draft pieces — shared by the
 * client wizard (inline validation) and the server step schemas.
 */

const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/

export const draftExpertiseSchema = z.object({
  name: z.string().trim().min(1, "Name the skill.").max(60),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"], {
    message: "Pick a level for the skill.",
  }),
  years: z
    .number({ message: "Enter the years of experience." })
    .int()
    .min(0, "Years cannot be negative.")
    .max(60, "Years of experience looks too high — please check."),
})

export const draftExperienceSchema = z
  .object({
    company: z.string().trim().min(1, "Name the company or client.").max(80),
    role: z.string().trim().min(1, "Name the role.").max(80),
    start: z.string().regex(monthRegex, "Use the YYYY-MM format."),
    end: z.string().regex(monthRegex).nullable(),
    description: z.string().trim().max(1000).default(""),
  })
  .refine((value) => value.end === null || value.end >= value.start, {
    message: "The end month cannot be before the start month.",
    path: ["end"],
  })

export const certificateDraftSchema = z.object({
  title: z.string().trim().min(2, "Name the certificate.").max(120),
  issuer: z.string().trim().min(1, "Name the issuer.").max(80),
  year: z
    .number({ message: "Enter the year it was issued." })
    .int()
    .min(1960, "That year is too early.")
    .max(2100, "That year is in the future."),
})

export const draftAvailabilitySchema = z.object({
  state: z.enum(["STANDBY", "HIRED"]),
  availableFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .default(null),
  hoursPerWeek: z
    .number()
    .int()
    .min(1, "At least 1 hour per week.")
    .max(80, "No more than 80 hours per week.")
    .nullable()
    .default(null),
  engagementTypes: z
    .array(z.enum(["CONTRACT", "FREELANCE", "PART_TIME", "FULL_TIME", "ONE_OFF"]))
    .max(5)
    .default([]),
  note: z.string().trim().max(500).default(""),
  expiresAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .default(null),
})

export const draftRateSchema = z.object({
  preference: z
    .enum(["HOURLY", "DAILY", "WEEKLY", "MONTHLY", "ONE_OFF", "NEGOTIABLE"])
    .nullable()
    .default(null),
  amount: z.number().int().positive().max(100_000_000).nullable().default(null),
  currency: z
    .string()
    .regex(/^[A-Z]{3}$/, "Use a 3-letter currency code.")
    .nullable()
    .default(null),
})
