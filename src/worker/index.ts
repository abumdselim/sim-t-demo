/**
 * Standby.im platform worker.
 *
 * The Next.js app (vinext fetch handler) runs in the "standby-im"
 * Worker; this auxiliary Worker owns the pieces the app Worker cannot
 * export: the Realtime Durable Object class, the queue consumer, and
 * the scheduled (cron) handler. Both Workers are declared in
 * cloudflare.config.ts and build together.
 */

import { DurableObject } from "cloudflare:workers"
import type {
  EmailJobPayload,
  PlatformJob,
  ReindexProfilesPayload,
  SweepStatusExpiriesPayload,
} from "./types"

/**
 * The platform Worker's env, matching its declaration in
 * cloudflare.config.ts. Declared structurally here because deriving it
 * from the config would create a circular type reference (the config
 * imports this module to validate the exported class name).
 */
type PlatformEnv = {
  /** D1 database — the product database, shared with the app Worker. */
  DB: D1Database
  /** Producer for follow-up background jobs. */
  QUEUE: Queue<PlatformJob>
  /** Resend API key (secret binding) for the sendEmail() interface. */
  RESEND_API_KEY: string
}

/**
 * Realtime channel for a conversation. Clients connect with a
 * WebSocket upgrade; the object hibernates between messages, and any
 * message sent by one participant is broadcast to the others.
 *
 * The messaging UI arrives in a later phase; this class is the
 * transport it will use (env.REALTIME.idFromName(conversationId)).
 */
export class RealtimeDO extends DurableObject<PlatformEnv> {
  async fetch(request: Request): Promise<Response> {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("expected a websocket upgrade", { status: 400 })
    }

    const pair = new WebSocketPair()
    this.ctx.acceptWebSocket(pair[1])
    return new Response(null, { status: 101, webSocket: pair[0] })
  }

  async webSocketMessage(
    socket: WebSocket,
    message: string | ArrayBuffer,
  ): Promise<void> {
    const text = typeof message === "string" ? message : ""
    if (text === "ping") {
      socket.send("pong")
      return
    }
    // Broadcast to every other hibernated socket in this conversation.
    for (const peer of this.ctx.getWebSockets()) {
      if (peer !== socket) {
        peer.send(text)
      }
    }
  }

  async webSocketClose(socket: WebSocket): Promise<void> {
    socket.close()
  }
}

export default {
  /**
   * Queue consumer. Each job maps to one data-access module, so the
   * app Worker and this Worker share the same typed layer.
   */
  async queue(batch: MessageBatch<PlatformJob>, env: PlatformEnv): Promise<void> {
    for (const message of batch.messages) {
      try {
        await handleJob(message.body, env)
        message.ack()
      } catch (error) {
        console.error("queue job failed", message.id, error)
        message.retry()
      }
    }
  },

  /**
   * Cron trigger (every 5 minutes): lapse standby signals whose
   * expiresAt has passed, so the roster never shows a stale green
   * signal. The sweep is also enqueuable as a job for catch-ups.
   */
  async scheduled(controller: ScheduledController, env: PlatformEnv): Promise<void> {
    console.debug("cron fired", controller.cron)
    await handleJob({ type: "sweep-status-expiries", payload: {} }, env)
  },
} satisfies ExportedHandler<PlatformEnv, PlatformJob>

async function handleJob(job: PlatformJob, env: PlatformEnv): Promise<void> {
  switch (job.type) {
    case "send-email":
      return sendEmail(env, job.payload)
    case "sweep-status-expiries":
      return sweepStatusExpiries(job.payload)
    case "reindex-profiles":
      return reindexProfiles(job.payload)
  }
}

/**
 * Transactional email goes through exactly one interface (see
 * src/server/email/send-email.ts). The default provider is Resend and
 * is swapped by changing that module only.
 */
async function sendEmail(env: PlatformEnv, payload: EmailJobPayload): Promise<void> {
  // The sendEmail interface reads the Worker env itself; the env
  // parameter stays for job context (worker identity, future use).
  void env
  const { sendEmail } = await import("../server/email/send-email")
  await sendEmail({ to: payload.to, subject: payload.subject, text: payload.text })
}

/**
 * Lapse expired standby signals via the data-access layer (atomic
 * profile updates + lapse notifications in one batch).
 */
async function sweepStatusExpiries(payload: SweepStatusExpiriesPayload): Promise<void> {
  const { status } = await import("../server/db/queries/status")
  const lapsed = await status.sweepExpired(payload.now ?? Date.now())
  if (lapsed > 0) {
    console.info(`sweepExpiredStandby: lapsed ${lapsed} standby signals`)
  }
}

/**
 * Rebuild the profile search index (FTS5).
 */
async function reindexProfiles(payload: ReindexProfilesPayload): Promise<void> {
  const { rosterSearch } = await import("../server/db/queries/profiles")
  await rosterSearch.rebuildProfileIndex(payload.profileIds)
}
