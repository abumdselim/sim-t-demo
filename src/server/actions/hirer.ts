"use server"

import { eq } from "drizzle-orm"

import { getDb, schema } from "@/server/db"
import { getSession } from "@/server/auth/session"

/**
 * Hirer onboarding (2 steps): company/individual choice, then company
 * details. Writes the hirer_profiles row in one insert and marks it
 * complete.
 */

export type HirerOnboardingInput = {
  kind: "INDIVIDUAL" | "COMPANY"
  companyName: string
  website: string
}

export type HirerOnboardingResult =
  { ok: true } | { ok: false; field?: string; error: string }

export async function hirerOnboardingAction(
  input: HirerOnboardingInput,
): Promise<HirerOnboardingResult> {
  const session = await getSession()
  if (!session) {
    return { ok: false, error: "Please sign in first." }
  }
  if (session.role !== "HIRER") {
    return { ok: false, error: "This setup is for hirer accounts." }
  }

  const kind = input.kind === "COMPANY" ? "COMPANY" : "INDIVIDUAL"
  const companyName = input.companyName.trim()
  const website = input.website.trim()

  if (kind === "COMPANY" && companyName.length < 2) {
    return {
      ok: false,
      field: "companyName",
      error: "Enter the company name — it appears on your messages to professionals.",
    }
  }
  if (companyName.length > 120) {
    return {
      ok: false,
      field: "companyName",
      error: "Keep the company name under 120 characters.",
    }
  }
  if (website.length > 0 && !/^https?:\/\/.+\..+/.test(website)) {
    return {
      ok: false,
      field: "website",
      error:
        "Enter the website as a full URL, like https://company.example — or leave it empty.",
    }
  }

  try {
    const db = getDb()
    const now = Date.now()

    const [existing] = await db
      .select({ id: schema.hirerProfiles.id })
      .from(schema.hirerProfiles)
      .where(eq(schema.hirerProfiles.userId, session.id))
      .all()

    if (existing) {
      await db
        .update(schema.hirerProfiles)
        .set({
          kind,
          companyName: kind === "COMPANY" ? companyName : null,
          website: website || null,
          completedAt: now,
          updatedAt: now,
        })
        .where(eq(schema.hirerProfiles.id, existing.id))
    } else {
      await db.insert(schema.hirerProfiles).values({
        id: crypto.randomUUID(),
        userId: session.id,
        kind,
        companyName: kind === "COMPANY" ? companyName : null,
        website: website || null,
        completedAt: now,
        createdAt: now,
        updatedAt: now,
      })
    }

    return { ok: true }
  } catch (error) {
    console.error("hirerOnboardingAction failed", error)
    return {
      ok: false,
      error: "Something went wrong saving your details — please try again.",
    }
  }
}
