import { and, count, desc, eq, gt, isNull, or, sql } from "drizzle-orm"
import type { BatchItem } from "drizzle-orm/batch"

import { getDb } from "../client"
import { notifications, profiles, statusEvents } from "../schema"
import { setStatusSchema } from "@/server/schemas"

/**
 * Availability status data access.
 *
 * The status_events table is an append-only log; profiles.current_status
 * is the denormalized read model. Every change writes both in ONE
 * atomic D1 batch, so search never reads a torn state.
 */
export const status = {
  /**
   * Record a status change and update the profile's denormalized
   * current status in one atomic batch. Optionally notifies the user
   * (e.g. "your standby signal expires in 24h").
   */
  async set(
    userId: string,
    input: unknown,
  ): Promise<{ statusEventId: string; currentStatus: "STANDBY" | "HIRED" }> {
    const parsed = setStatusSchema.parse(input)
    const db = getDb()
    const now = Date.now()

    const statusEventId = crypto.randomUUID()
    const isStandby = parsed.state === "STANDBY"

    const batch: [BatchItem<"sqlite">, ...BatchItem<"sqlite">[]] = [
      db.insert(statusEvents).values({
        id: statusEventId,
        userId,
        state: parsed.state,
        availableFrom: parsed.availableFrom ?? null,
        hoursPerWeek: parsed.hoursPerWeek ?? null,
        engagementTypes: parsed.engagementTypes ?? null,
        note: parsed.note ?? null,
        confirmedAt: parsed.confirmedAt ?? now,
        expiresAt: parsed.expiresAt ?? null,
        createdAt: now,
      }),
      db
        .update(profiles)
        .set({
          currentStatus: parsed.state,
          standbyExpiresAt: isStandby ? (parsed.expiresAt ?? null) : null,
          currentStatusUpdatedAt: now,
          updatedAt: now,
        })
        .where(eq(profiles.userId, userId)),
    ]

    if (isStandby && parsed.expiresAt) {
      // Remind the user a day before the signal lapses.
      const reminderAt = parsed.expiresAt - 24 * 60 * 60 * 1000
      if (reminderAt > now) {
        batch.push(
          db.insert(notifications).values({
            id: crypto.randomUUID(),
            userId,
            type: "STATUS_EXPIRING",
            title: "Your standby signal expires soon",
            body: "Confirm your status to keep the green signal live.",
            createdAt: now,
          }),
        )
      }
    }

    await db.batch(batch)
    return { statusEventId, currentStatus: parsed.state }
  },

  /** Append-only history for a user, newest first. */
  async history(userId: string, limit = 50) {
    const db = getDb()
    return db
      .select()
      .from(statusEvents)
      .where(eq(statusEvents.userId, userId))
      .orderBy(desc(statusEvents.createdAt))
      .limit(limit)
  },

  /**
   * Lapse every STANDBY signal whose expiresAt has passed: flip the
   * profiles to the quiet HIRED state and queue a notification, all
   * atomically. Runs from the cron trigger (every 5 minutes) and is
   * safe to re-run — it only touches already-expired rows.
   */
  async sweepExpired(now = Date.now()): Promise<number> {
    const db = getDb()

    const lapsed = await db
      .select({ id: profiles.id, userId: profiles.userId })
      .from(profiles)
      .where(
        and(
          eq(profiles.currentStatus, "STANDBY"),
          isNull(profiles.deletedAt),
          sql`${profiles.standbyExpiresAt} IS NOT NULL AND ${profiles.standbyExpiresAt} <= ${now}`,
        ),
      )
      .all()

    if (lapsed.length === 0) return 0

    const batch: [BatchItem<"sqlite">, ...BatchItem<"sqlite">[]] = [
      db
        .update(profiles)
        .set({
          currentStatus: "HIRED",
          standbyExpiresAt: null,
          currentStatusUpdatedAt: now,
          updatedAt: now,
        })
        .where(
          sql`${profiles.id} IN (${sql.join(
            lapsed.map((profile) => sql`${profile.id}`),
            sql`, `,
          )})`,
        ),
      ...lapsed.map((profile) =>
        db.insert(notifications).values({
          id: crypto.randomUUID(),
          userId: profile.userId,
          type: "STATUS_EXPIRING",
          title: "Your standby signal lapsed",
          body: "The standby signal expired. Switch it on again when you have capacity.",
          createdAt: now,
        }),
      ),
    ]

    await db.batch(batch)

    return lapsed.length
  },

  /** Roster truth: standby signals that are confirmed and unexpired. */
  async activeStandbyCount(now = Date.now()) {
    const db = getDb()
    const [row] = await db
      .select({ value: count() })
      .from(profiles)
      .where(
        and(
          eq(profiles.currentStatus, "STANDBY"),
          isNull(profiles.deletedAt),
          or(isNull(profiles.standbyExpiresAt), gt(profiles.standbyExpiresAt, now)),
        ),
      )
      .all()
    return row?.value ?? 0
  },
}
