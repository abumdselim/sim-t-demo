import { and, desc, eq } from "drizzle-orm"

import { getDb, schema } from "../client"
import { createOfferSchema, offerTransitionSchema } from "@/server/schemas"

/**
 * Offers data access. State transitions are guarded: an offer can
 * only move along SENT → {ACCEPTED, DECLINED, COUNTERED, WITHDRAWN},
 * ACCEPTED → COMPLETED.
 */
const allowedTransitions: Record<string, ReadonlySet<string>> = {
  SENT: new Set(["ACCEPTED", "DECLINED", "COUNTERED", "WITHDRAWN"]),
  ACCEPTED: new Set(["COMPLETED"]),
  COUNTERED: new Set(["ACCEPTED", "DECLINED", "WITHDRAWN"]),
}

export const offers = {
  async create(hirerId: string, input: unknown) {
    const parsed = createOfferSchema.parse(input)
    const db = getDb()
    const now = Date.now()
    const id = crypto.randomUUID()

    await db.batch([
      db.insert(schema.offers).values({
        id,
        hirerId,
        talentId: parsed.talentId,
        message: parsed.message,
        rateType: parsed.rateType,
        amount: parsed.amount,
        currency: parsed.currency,
        startDate: parsed.startDate ?? null,
        state: "SENT",
        createdAt: now,
        updatedAt: now,
      }),
      db.insert(schema.notifications).values({
        id: crypto.randomUUID(),
        userId: parsed.talentId,
        type: "OFFER_RECEIVED",
        title: "New offer",
        body: "A hirer sent you an offer — open Standby.im to review it.",
        createdAt: now,
      }),
    ])

    return id
  },

  /**
   * Move an offer to the next state. The talent may accept, decline or
   * counter; the hirer may withdraw or mark completed; the guard
   * rejects illegal jumps (e.g. DECLINED → ACCEPTED).
   */
  async transition(offerId: string, actingUserId: string, to: string) {
    const parsed = offerTransitionSchema.parse(to)
    const db = getDb()
    const now = Date.now()

    const [offer] = await db
      .select()
      .from(schema.offers)
      .where(eq(schema.offers.id, offerId))
      .all()

    if (!offer) throw new Error("offer not found")
    if (offer.hirerId !== actingUserId && offer.talentId !== actingUserId) {
      throw new Error("not a party to this offer")
    }

    const legal = allowedTransitions[offer.state]
    if (!legal || !legal.has(parsed)) {
      throw new Error(`cannot move offer from ${offer.state} to ${parsed}`)
    }

    const notificationType =
      parsed === "ACCEPTED"
        ? "OFFER_ACCEPTED"
        : parsed === "DECLINED"
          ? "OFFER_DECLINED"
          : "SYSTEM"

    await db.batch([
      db
        .update(schema.offers)
        .set({ state: parsed, updatedAt: now })
        .where(eq(schema.offers.id, offerId)),
      db.insert(schema.notifications).values({
        id: crypto.randomUUID(),
        userId: parsed === "WITHDRAWN" ? offer.talentId : offer.hirerId,
        type: notificationType,
        title: `Offer ${parsed.toLowerCase()}`,
        body: `An offer you are part of is now ${parsed.toLowerCase()}.`,
        createdAt: now,
      }),
    ])

    return parsed
  },

  async listForTalent(talentId: string) {
    const db = getDb()
    return db
      .select()
      .from(schema.offers)
      .where(eq(schema.offers.talentId, talentId))
      .orderBy(desc(schema.offers.createdAt))
      .all()
  },

  async listForHirer(hirerId: string) {
    const db = getDb()
    return db
      .select()
      .from(schema.offers)
      .where(eq(schema.offers.hirerId, hirerId))
      .orderBy(desc(schema.offers.createdAt))
      .all()
  },

  async get(offerId: string) {
    const db = getDb()
    const [offer] = await db
      .select()
      .from(schema.offers)
      .where(and(eq(schema.offers.id, offerId)))
      .all()
    return offer ?? null
  },
}
