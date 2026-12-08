/**
 * Job payloads for the standby-im-jobs queue.
 *
 * Shared between the queue producer bindings (cloudflare.config.ts),
 * the platform worker consumer (src/worker/index.ts), and app code
 * that enqueues work through the QUEUE binding.
 */

export type PlatformJob =
  | { type: "send-email"; payload: EmailJobPayload }
  | { type: "sweep-status-expiries"; payload: SweepStatusExpiriesPayload }
  | { type: "reindex-profiles"; payload: ReindexProfilesPayload }

export type EmailJobPayload = {
  to: string
  subject: string
  /**
   * The body is plain text for now; the sendEmail() interface owns
   * rendering, so callers only compose the message.
   */
  text: string
}

export type SweepStatusExpiriesPayload = {
  /** Unix epoch milliseconds (UTC) the sweep runs at; defaults to "now". */
  now?: number
}

export type ReindexProfilesPayload = {
  /** When set, only these profiles are reindexed; otherwise all. */
  profileIds?: string[]
}
