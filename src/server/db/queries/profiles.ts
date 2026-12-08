import { and, asc, eq, gt, isNull, or, sql } from "drizzle-orm"

import { getDb, schema } from "../client"
import { profileInputSchema } from "@/server/schemas"

/**
 * Profile data access, including roster search over the FTS5 indexes.
 */

/** Select shape used for roster cards and profile pages. */
const rosterColumns = {
  id: schema.profiles.id,
  userId: schema.profiles.userId,
  displayName: schema.profiles.displayName,
  headline: schema.profiles.headline,
  profession: schema.profiles.profession,
  country: schema.profiles.country,
  city: schema.profiles.city,
  timezone: schema.profiles.timezone,
  photoUrl: schema.profiles.photoUrl,
  ratePreference: schema.profiles.ratePreference,
  rateAmount: schema.profiles.rateAmount,
  currency: schema.profiles.currency,
  languages: schema.profiles.languages,
  workModes: schema.profiles.workModes,
  publicSlug: schema.profiles.publicSlug,
  completeness: schema.profiles.completeness,
  currentStatus: schema.profiles.currentStatus,
  standbyExpiresAt: schema.profiles.standbyExpiresAt,
  currentStatusUpdatedAt: schema.profiles.currentStatusUpdatedAt,
  publishedAt: schema.profiles.publishedAt,
} as const

const notDeleted = () =>
  and(isNull(schema.profiles.deletedAt), isNull(schema.users.deletedAt))

/**
 * Resolve a unique public slug for the chosen id-name part, appending
 * "-2", "-3", … only on collision. Shared by profile creation and the
 * onboarding publish/retry path.
 */
export async function resolvePublicSlug(
  db: ReturnType<typeof getDb>,
  idNamePart: string,
): Promise<string> {
  let publicSlug = idNamePart
  for (let attempt = 2; attempt < 100; attempt += 1) {
    const [existing] = await db
      .select({ id: schema.profiles.id })
      .from(schema.profiles)
      .where(eq(schema.profiles.publicSlug, publicSlug))
      .all()
    if (!existing) break
    publicSlug = `${idNamePart}-${attempt}`
  }
  return publicSlug
}

export const profilesTable = {
  async getBySlug(slug: string) {
    const db = getDb()
    const [row] = await db
      .select(rosterColumns)
      .from(schema.profiles)
      .innerJoin(schema.users, eq(schema.users.id, schema.profiles.userId))
      .where(and(eq(schema.profiles.publicSlug, slug), notDeleted()))
      .all()
    return row ?? null
  },

  async getByUserId(userId: string) {
    const db = getDb()
    const [row] = await db
      .select(rosterColumns)
      .from(schema.profiles)
      .innerJoin(schema.users, eq(schema.users.id, schema.profiles.userId))
      .where(and(eq(schema.profiles.userId, userId), notDeleted()))
      .all()
    return row ?? null
  },

  /**
   * Create a profile with a unique public slug. If the desired slug is
   * taken, "-2", "-3", … suffixes are tried (the user-chosen
   * id_name_part is preserved verbatim).
   */
  async create(userId: string, input: unknown) {
    const parsed = profileInputSchema.parse(input)
    const db = getDb()
    const now = Date.now()

    const publicSlug = await resolvePublicSlug(db, parsed.idNamePart)

    const id = crypto.randomUUID()
    await db.batch([
      db.insert(schema.profiles).values({
        id,
        userId,
        displayName: parsed.displayName,
        idNamePart: parsed.idNamePart,
        headline: parsed.headline,
        bio: parsed.bio ?? null,
        profession: parsed.profession,
        country: parsed.country,
        city: parsed.city,
        timezone: parsed.timezone,
        ageRange: parsed.ageRange ?? null,
        gender: parsed.gender ?? null,
        photoUrl: parsed.photoUrl ?? null,
        linkedinUrl: parsed.linkedinUrl ?? null,
        website: parsed.website ?? null,
        socialLinks: parsed.socialLinks ?? null,
        ratePreference: parsed.ratePreference ?? null,
        rateAmount: parsed.rateAmount ?? null,
        currency: parsed.currency ?? null,
        languages: parsed.languages ?? null,
        workModes: parsed.workModes ?? null,
        publicSlug,
        completeness: 0,
        currentStatus: "HIRED",
        currentStatusUpdatedAt: now,
        createdAt: now,
        updatedAt: now,
      }),
      ...(parsed.privacy ?? []).map((entry) =>
        db.insert(schema.privacySettings).values({
          id: crypto.randomUUID(),
          profileId: id,
          field: entry.field,
          visibility: entry.visibility,
        }),
      ),
    ])

    return { id, publicSlug }
  },

  /**
   * Update profile fields (and privacy rows) in one atomic batch; the
   * FTS trigger keeps profiles_fts in sync automatically.
   */
  async update(profileId: string, input: unknown) {
    const parsed = profileInputSchema.partial().parse(input)
    const db = getDb()
    const now = Date.now()

    const values: Record<string, unknown> = { updatedAt: now }
    for (const [key, value] of Object.entries(parsed)) {
      if (key === "privacy") continue
      values[key] = value ?? null
    }

    await db.batch([
      db.update(schema.profiles).set(values).where(eq(schema.profiles.id, profileId)),
      ...(parsed.privacy ?? []).map((entry) =>
        db
          .insert(schema.privacySettings)
          .values({
            id: crypto.randomUUID(),
            profileId,
            field: entry.field,
            visibility: entry.visibility,
          })
          .onConflictDoUpdate({
            target: [schema.privacySettings.profileId, schema.privacySettings.field],
            set: { visibility: entry.visibility },
          }),
      ),
    ])
  },

  /** Soft-delete a profile (work history stays intact). */
  async softDelete(profileId: string) {
    const db = getDb()
    await db
      .update(schema.profiles)
      .set({ deletedAt: Date.now(), updatedAt: Date.now() })
      .where(eq(schema.profiles.id, profileId))
  },
}

/* ── Roster search (FTS5 + filters + pagination) ───────────────────── */

export type RosterFilters = {
  q?: string
  profession?: string
  country?: string
  timezone?: string
  status?: "STANDBY" | "HIRED"
  page: number
  pageSize: number
}

export const rosterSearch = {
  /**
   * Roster query: free text (name, headline, bio, profession, city and
   * expertise names via the expertise index), plus structured
   * filters and keyset-friendly pagination.
   */
  async search(filters: RosterFilters, now = Date.now()) {
    const db = getDb()
    const offset = (filters.page - 1) * filters.pageSize

    const conditions = [notDeleted()]

    if (filters.profession) {
      conditions.push(eq(schema.profiles.profession, filters.profession))
    }
    if (filters.country) {
      conditions.push(eq(schema.profiles.country, filters.country))
    }
    if (filters.timezone) {
      conditions.push(eq(schema.profiles.timezone, filters.timezone))
    }
    if (filters.status === "STANDBY") {
      conditions.push(
        and(
          eq(schema.profiles.currentStatus, "STANDBY"),
          or(
            isNull(schema.profiles.standbyExpiresAt),
            gt(schema.profiles.standbyExpiresAt, now),
          ),
        )!,
      )
    } else if (filters.status === "HIRED") {
      conditions.push(eq(schema.profiles.currentStatus, "HIRED"))
    }

    if (filters.q && filters.q.trim().length > 0) {
      // Quote the term to avoid FTS5 query syntax injection, and
      // prefix-match so partial words still hit ("nurs*", "react*").
      const term = `"${filters.q.trim().replaceAll('"', '""')}*"`
      conditions.push(
        or(
          sql`EXISTS (SELECT 1 FROM profiles_fts WHERE profiles_fts.profile_id = ${schema.profiles.id} AND profiles_fts MATCH ${term})`,
          sql`EXISTS (
            SELECT 1 FROM profile_expertises pe
            JOIN expertises_fts ON expertises_fts.expertise_id = pe.expertise_id
            WHERE pe.profile_id = ${schema.profiles.id}
              AND expertises_fts MATCH ${term}
          )`,
        )!,
      )
    }

    const rows = await db
      .select(rosterColumns)
      .from(schema.profiles)
      .innerJoin(schema.users, eq(schema.users.id, schema.profiles.userId))
      .where(and(...conditions))
      .orderBy(asc(schema.profiles.displayName))
      .limit(filters.pageSize)
      .offset(offset)
      .all()

    return rows
  },

  /** Expertise search — for filter typeaheads. */
  async searchExpertises(term: string, limit = 10) {
    const db = getDb()
    const quoted = `"${term.trim().replaceAll('"', '""')}*"`
    return db
      .select({
        id: schema.expertises.id,
        name: schema.expertises.name,
      })
      .from(schema.expertises)
      .where(sql`expertises_fts MATCH ${quoted}`)
      .orderBy(asc(schema.expertises.name))
      .limit(limit)
      .all()
  },

  /**
   * Rebuild profiles_fts from the profiles table. The triggers keep
   * the index in sync per row; this is for bulk repairs (FTS schema
   * changes) and runs from the platform worker's reindex job.
   */
  async rebuildProfileIndex(profileIds?: string[]) {
    const db = getDb()
    if (profileIds && profileIds.length > 0) {
      const ids = profileIds.map((id) => sql`${id}`)
      await db.run(
        sql`INSERT INTO profiles_fts (profile_id, display_name, headline, bio, profession, city)
            SELECT id, display_name, headline, bio, profession, city
            FROM profiles WHERE id IN (${sql.join(ids, sql`, `)})`,
      )
      return
    }
    await db.batch([
      db.run(sql`DELETE FROM profiles_fts`),
      db.run(
        sql`INSERT INTO profiles_fts (profile_id, display_name, headline, bio, profession, city)
            SELECT id, display_name, headline, bio, profession, city FROM profiles`,
      ),
    ])
  },
}
