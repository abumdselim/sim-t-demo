import { and, asc, desc, eq } from "drizzle-orm"

import { getDb, schema } from "../client"
import { createReviewSchema, sendMessageSchema } from "@/server/schemas"

/**
 * Conversations, messages, reviews, reports, and notifications.
 */

export const conversations = {
  /** Find (or create) the conversation for a hirer–talent pair. */
  async getOrCreate(hirerId: string, talentId: string, offerId?: string) {
    const db = getDb()

    const [existing] = await db
      .select()
      .from(schema.conversations)
      .where(
        and(
          eq(schema.conversations.hirerId, hirerId),
          eq(schema.conversations.talentId, talentId),
        ),
      )
      .all()
    if (existing) return existing

    const [created] = await db
      .insert(schema.conversations)
      .values({
        id: crypto.randomUUID(),
        hirerId,
        talentId,
        offerId: offerId ?? null,
        createdAt: Date.now(),
      })
      .returning()
      .all()
    return created
  },

  /**
   * Send a message: insert, bump the conversation's lastMessageAt, and
   * notify the other party — one atomic batch.
   */
  async sendMessage(senderId: string, input: unknown) {
    const parsed = sendMessageSchema.parse(input)
    const db = getDb()
    const now = Date.now()

    const [conversation] = await db
      .select()
      .from(schema.conversations)
      .where(eq(schema.conversations.id, parsed.conversationId))
      .all()
    if (!conversation) throw new Error("conversation not found")
    if (conversation.hirerId !== senderId && conversation.talentId !== senderId) {
      throw new Error("not a participant in this conversation")
    }

    const recipientId =
      conversation.hirerId === senderId ? conversation.talentId : conversation.hirerId

    await db.batch([
      db.insert(schema.messages).values({
        id: crypto.randomUUID(),
        conversationId: conversation.id,
        senderId,
        body: parsed.body,
        sentAt: now,
      }),
      db
        .update(schema.conversations)
        .set({ lastMessageAt: now })
        .where(eq(schema.conversations.id, conversation.id)),
      db.insert(schema.notifications).values({
        id: crypto.randomUUID(),
        userId: recipientId,
        type: "MESSAGE_RECEIVED",
        title: "New message",
        body: parsed.body.slice(0, 120),
        createdAt: now,
      }),
    ])
  },

  async listMessages(conversationId: string, limit = 100) {
    const db = getDb()
    return db
      .select()
      .from(schema.messages)
      .where(eq(schema.messages.conversationId, conversationId))
      .orderBy(asc(schema.messages.sentAt))
      .limit(limit)
      .all()
  },
}

export const reviews = {
  /**
   * The hirer reviews the talent after a COMPLETED offer; one review
   * per offer (database-unique) — the INSERT fails cleanly otherwise.
   */
  async create(authorId: string, input: unknown) {
    const parsed = createReviewSchema.parse(input)
    const db = getDb()

    const [offer] = await db
      .select()
      .from(schema.offers)
      .where(eq(schema.offers.id, parsed.offerId))
      .all()
    if (!offer) throw new Error("offer not found")
    if (offer.hirerId !== authorId) {
      throw new Error("only the hirer can review an offer")
    }
    if (offer.state !== "COMPLETED") {
      throw new Error("only completed offers can be reviewed")
    }

    const [review] = await db
      .insert(schema.reviews)
      .values({
        id: crypto.randomUUID(),
        offerId: offer.id,
        authorId,
        talentId: offer.talentId,
        rating: parsed.rating,
        text: parsed.text ?? null,
        createdAt: Date.now(),
      })
      .returning()
      .all()
    return review
  },

  async listForTalent(talentId: string) {
    const db = getDb()
    return db
      .select()
      .from(schema.reviews)
      .where(eq(schema.reviews.talentId, talentId))
      .orderBy(desc(schema.reviews.createdAt))
      .all()
  },
}

export const notifications = {
  async list(userId: string, limit = 50) {
    const db = getDb()
    return db
      .select()
      .from(schema.notifications)
      .where(eq(schema.notifications.userId, userId))
      .orderBy(desc(schema.notifications.createdAt))
      .limit(limit)
      .all()
  },

  async markAllRead(userId: string) {
    const db = getDb()
    await db
      .update(schema.notifications)
      .set({ readAt: Date.now() })
      .where(eq(schema.notifications.userId, userId))
  },
}
