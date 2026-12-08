import { and, eq, inArray, sql } from "drizzle-orm"

import { getDb, schema } from "../client"

/**
 * Expertise catalogue access: link (or relink) a profile to a set of
 * named skills, creating catalogue entries on demand.
 */
export const expertiseTable = {
  /**
   * Replace a profile's expertise links in one atomic batch:
   * catalogue entries are upserted by name, stale links removed, and
   * fresh links inserted.
   */
  async linkExpertises(
    profileId: string,
    entries: ReadonlyArray<{ name: string; level: string; years: number }>,
  ): Promise<void> {
    const db = getDb()
    const names = [...new Set(entries.map((entry) => entry.name))]

    await db
      .insert(schema.expertises)
      .values(names.map((name) => ({ id: crypto.randomUUID(), name })))
      .onConflictDoNothing()
      .run()

    const rows = await db
      .select({ id: schema.expertises.id, name: schema.expertises.name })
      .from(schema.expertises)
      .where(inArray(schema.expertises.name, names))
      .all()
    const idByName = new Map(rows.map((row) => [row.name, row.id]))

    await db.batch([
      db
        .delete(schema.profileExpertises)
        .where(eq(schema.profileExpertises.profileId, profileId)),
      ...entries
        .map((entry) => {
          const expertiseId = idByName.get(entry.name)
          if (!expertiseId) return null
          return db.insert(schema.profileExpertises).values({
            id: crypto.randomUUID(),
            profileId,
            expertiseId,
            level: entry.level as "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT",
            years: entry.years,
          })
        })
        .filter(
          (statement): statement is NonNullable<typeof statement> => statement !== null,
        ),
    ])
  },

  async listForProfile(profileId: string) {
    const db = getDb()
    return db
      .select({
        name: schema.expertises.name,
        level: schema.profileExpertises.level,
        years: schema.profileExpertises.years,
      })
      .from(schema.profileExpertises)
      .innerJoin(
        schema.expertises,
        eq(schema.expertises.id, schema.profileExpertises.expertiseId),
      )
      .where(and(eq(schema.profileExpertises.profileId, profileId)))
      .all()
  },

  async searchByName(term: string, limit = 8) {
    const db = getDb()
    const prefix = term.trim().replaceAll("%", "").replaceAll("_", "")
    if (prefix.length === 0) return []
    return db
      .select({ name: schema.expertises.name })
      .from(schema.expertises)
      .where(sql`${schema.expertises.name} LIKE ${`${prefix}%`} ESCAPE ''`)
      .limit(limit)
      .all()
  },
}
