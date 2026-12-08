/**
 * Standby.im database schema for Cloudflare D1 (SQLite), via Drizzle ORM.
 *
 * Conventions (see docs/DATA_MODEL.md for the full ER explanation):
 *
 * - Timestamps are INTEGER Unix epoch **milliseconds** (UTC).
 * - Enums are TEXT columns with CHECK constraints (D1 is SQLite —
 *   there are no native enum types).
 * - JSON values are stored in TEXT columns, (de)serialized by Drizzle
 *   (`mode: "json"`); the TS shape is pinned with `.$type<T>()`.
 * - IDs are TEXT UUIDs, generated app-side with crypto.randomUUID().
 * - Deletes cascade from their owner (user → profile → children);
 *   users and profiles additionally soft-delete (`deleted_at`).
 * - The FTS5 virtual tables (profiles_fts, expertises_fts) and their
 *   triggers live in the hand-written tail of the first migration —
 *   Drizzle's DSL cannot express virtual tables.
 */

import { sql } from "drizzle-orm"
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core"

/* ── Shared value types ─────────────────────────────────────────────── */

export type SocialLink = { platform: string; url: string }
export type WorkMode = "REMOTE" | "HYBRID" | "ON_SITE" | "RELOCATION"
export type EngagementType =
  "CONTRACT" | "FREELANCE" | "PART_TIME" | "FULL_TIME" | "ONE_OFF"
export type RateType = "HOURLY" | "DAILY" | "WEEKLY" | "MONTHLY" | "ONE_OFF"
export type RatePreference = RateType | "NEGOTIABLE"
export type AvailabilityState = "STANDBY" | "HIRED"
export type OfferState =
  "SENT" | "ACCEPTED" | "DECLINED" | "COUNTERED" | "WITHDRAWN" | "COMPLETED"
export type ExpertiseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "EXPERT"
export type CertificateVerificationStatus =
  "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED"
export type Visibility = "PUBLIC" | "MEMBERS" | "HIDDEN"
export type NotificationType =
  | "OFFER_RECEIVED"
  | "OFFER_ACCEPTED"
  | "OFFER_DECLINED"
  | "STATUS_EXPIRING"
  | "MESSAGE_RECEIVED"
  | "VERIFICATION_UPDATE"
  | "SYSTEM"
export type ReportReason =
  "SPAM" | "FAKE_PROFILE" | "INAPPROPRIATE" | "OFF_PLATFORM_PAYMENT" | "OTHER"
export type ReportState = "OPEN" | "REVIEWING" | "RESOLVED" | "DISMISSED"
export type WorkOutcome = "COMPLETED" | "EXTENDED" | "ENDED_EARLY"
export type VerificationKind =
  "IDENTITY" | "PROFESSION" | "CERTIFICATE" | "EMPLOYMENT" | "PLATFORM"

/* ── Column helpers ─────────────────────────────────────────────────── */

const idColumn = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID())

const timestampMs = (name: string) => integer(name, { mode: "number" })

/**
 * Auth.js adapter fields: the D1 adapter reads these as Date objects
 * (integer timestamp_ms in storage — same UTC-milliseconds convention).
 */
const timestampMsDate = (name: string) => integer(name, { mode: "timestamp_ms" })

/* ── Auth core (Auth.js / @auth/core + D1 adapter) ─────────────────── */

export const users = sqliteTable(
  "users",
  {
    id: idColumn(),
    name: text("name"),
    email: text("email").notNull(),
    emailVerified: timestampMsDate("email_verified"),
    image: text("image"),
    /** Product role, chosen at sign-up; drives onboarding routing. */
    role: text("role", { enum: ["PROFESSIONAL", "HIRER"] })
      .notNull()
      .default("PROFESSIONAL"),
    /** PBKDF2 hash string (WebCrypto; see src/server/auth/password.ts). */
    passwordHash: text("password_hash"),
    /** Soft delete: rows are hidden, not removed, to preserve work history. */
    deletedAt: timestampMs("deleted_at"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
    updatedAt: timestampMs("updated_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    uniqueIndex("uq_users_email").on(table.email),
    check("chk_users_email_not_empty", sql`length(trim(${table.email})) > 0`),
    check("chk_users_role", sql`${table.role} IN ('PROFESSIONAL', 'HIRER')`),
  ],
)

/**
 * OAuth account links. The property names (refresh_token, access_token,
 * …) match @auth/core's AdapterAccount shape — the D1 adapter inserts
 * rows by property name, so these must not be camelCased.
 */
export const accounts = sqliteTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (table) => [
    primaryKey({ columns: [table.provider, table.providerAccountId] }),
    index("idx_accounts_user").on(table.userId),
  ],
)

/**
 * JWT is the session strategy (required by the Credentials provider),
 * so sessions rows exist for adapter compliance; email/magic-link
 * verification tokens use the verification_tokens table.
 */
export const sessions = sqliteTable(
  "sessions",
  {
    sessionToken: text("session_token").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires: timestampMsDate("expires").notNull(),
  },
  (table) => [index("idx_sessions_user").on(table.userId)],
)

/**
 * Email verification and password-reset tokens (Auth.js adapter
 * shape: composite PK on identifier + token). Custom flows store a
 * SHA-256 hash of the token; Auth.js's own email flow hashes
 * internally.
 */
export const verificationTokens = sqliteTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestampMsDate("expires").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.identifier, table.token] }),
    index("idx_verification_tokens_identifier").on(table.identifier),
  ],
)

/* ── Profiles ──────────────────────────────────────────────────────── */

export const profiles = sqliteTable(
  "profiles",
  {
    id: idColumn(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    /**
     * The URL-safe name segment the user chose (e.g. "amara-okafor").
     * The unique `publicSlug` appends a suffix only on collision.
     */
    idNamePart: text("id_name_part").notNull(),
    headline: text("headline").notNull(),
    bio: text("bio"),
    profession: text("profession").notNull(),
    country: text("country").notNull(),
    city: text("city").notNull(),
    /** IANA zone, e.g. "Europe/Berlin" — drives "local time" display. */
    timezone: text("timezone").notNull(),
    ageRange: text("age_range"),
    gender: text("gender"),
    photoUrl: text("photo_url"),
    linkedinUrl: text("linkedin_url"),
    website: text("website"),
    socialLinks: text("social_links", { mode: "json" }).$type<SocialLink[]>(),
    ratePreference: text("rate_preference", {
      enum: ["HOURLY", "DAILY", "WEEKLY", "MONTHLY", "ONE_OFF", "NEGOTIABLE"],
    }),
    /** Rate amount in whole major currency units (e.g. 450 = 450 USD/day). */
    rateAmount: integer("rate_amount"),
    currency: text("currency"),
    languages: text("languages", { mode: "json" }).$type<string[]>(),
    workModes: text("work_modes", { mode: "json" }).$type<WorkMode[]>(),
    publicSlug: text("public_slug").notNull(),
    /** 0–100, recomputed by the profile service after every edit. */
    completeness: integer("completeness").notNull().default(0),
    /**
     * Denormalized latest status state (kept in lockstep with the
     * status_events append log via atomic D1 batches) so the roster
     * can filter by current status without a latest-event join.
     */
    currentStatus: text("current_status", {
      enum: ["STANDBY", "HIRED"],
    })
      .notNull()
      .default("HIRED"),
    /** Denormalized standby expiry (ms) — the cron sweep lapses these. */
    standbyExpiresAt: timestampMs("standby_expires_at"),
    currentStatusUpdatedAt: timestampMs("current_status_updated_at"),
    /**
     * Set when the professional finishes onboarding ("Review and
     * publish"); the roster only shows published profiles.
     */
    publishedAt: timestampMs("published_at"),
    /** Highest onboarding step reached (1–6); drives resume-on-login. */
    onboardingStep: integer("onboarding_step").notNull().default(1),
    deletedAt: timestampMs("deleted_at"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
    updatedAt: timestampMs("updated_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    uniqueIndex("uq_profiles_user").on(table.userId),
    uniqueIndex("uq_profiles_public_slug").on(table.publicSlug),
    index("idx_profiles_profession").on(table.profession),
    index("idx_profiles_country").on(table.country),
    index("idx_profiles_timezone").on(table.timezone),
    index("idx_profiles_current_status").on(
      table.currentStatus,
      table.standbyExpiresAt,
    ),
    index("idx_profiles_roster").on(
      table.currentStatus,
      table.profession,
      table.country,
    ),
    check(
      "chk_profiles_current_status",
      sql`${table.currentStatus} IN ('STANDBY', 'HIRED')`,
    ),
    check("chk_profiles_completeness", sql`${table.completeness} BETWEEN 0 AND 100`),
    check(
      "chk_profiles_age_range",
      sql`${table.ageRange} IS NULL OR ${table.ageRange} IN ('18-24','25-34','35-44','45-54','55-64','65+')`,
    ),
    check(
      "chk_profiles_rate_preference",
      sql`${table.ratePreference} IS NULL OR ${table.ratePreference} IN ('HOURLY','DAILY','WEEKLY','MONTHLY','ONE_OFF','NEGOTIABLE')`,
    ),
    check(
      "chk_profiles_currency",
      sql`${table.currency} IS NULL OR length(${table.currency}) = 3`,
    ),
    check(
      "chk_profiles_rate_amount",
      sql`${table.rateAmount} IS NULL OR ${table.rateAmount} > 0`,
    ),
  ],
)

/* ── Expertise (normalized) ─────────────────────────────────────────── */

export const expertises = sqliteTable(
  "expertises",
  {
    id: idColumn(),
    /** Canonical label, e.g. "React" — unique across the roster. */
    name: text("name").notNull(),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [uniqueIndex("uq_expertises_name").on(table.name)],
)

/**
 * Join table: per-profile level and years for an expertise. Kept
 * normalized so profession-wide skill filters stay cheap.
 */
export const profileExpertises = sqliteTable(
  "profile_expertises",
  {
    id: idColumn(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    expertiseId: text("expertise_id")
      .notNull()
      .references(() => expertises.id, { onDelete: "cascade" }),
    level: text("level", {
      enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"],
    }).notNull(),
    years: integer("years").notNull(),
  },
  (table) => [
    uniqueIndex("uq_profile_expertises").on(table.profileId, table.expertiseId),
    index("idx_profile_expertises_expertise").on(table.expertiseId),
    check(
      "chk_profile_expertises_level",
      sql`${table.level} IN ('BEGINNER','INTERMEDIATE','ADVANCED','EXPERT')`,
    ),
    check("chk_profile_expertises_years", sql`${table.years} BETWEEN 0 AND 60`),
  ],
)

/* ── Career detail ──────────────────────────────────────────────────── */

export const certificates = sqliteTable(
  "certificates",
  {
    id: idColumn(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    issuer: text("issuer").notNull(),
    year: integer("year").notNull(),
    /** R2 object key for the uploaded proof document. */
    fileUrl: text("file_url"),
    verificationStatus: text("verification_status", {
      enum: ["UNVERIFIED", "PENDING", "VERIFIED", "REJECTED"],
    })
      .notNull()
      .default("UNVERIFIED"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    index("idx_certificates_profile").on(table.profileId),
    check(
      "chk_certificates_verification_status",
      sql`${table.verificationStatus} IN ('UNVERIFIED','PENDING','VERIFIED','REJECTED')`,
    ),
    check("chk_certificates_year", sql`${table.year} BETWEEN 1960 AND 2100`),
  ],
)

export const experiences = sqliteTable(
  "experiences",
  {
    id: idColumn(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    company: text("company").notNull(),
    role: text("role").notNull(),
    /** Start of the engagement (ms). */
    start: timestampMs("start").notNull(),
    /** End of the engagement (ms); NULL means "current". */
    end: timestampMs("end"),
    description: text("description"),
  },
  (table) => [
    index("idx_experiences_profile").on(table.profileId),
    check(
      "chk_experiences_period",
      sql`${table.end} IS NULL OR ${table.end} >= ${table.start}`,
    ),
  ],
)

/* ── Availability ───────────────────────────────────────────────────── */

/**
 * Append-only log of availability changes. The profile row carries the
 * denormalized current state (see profiles.currentStatus); every write
 * appends here and updates the profile in one atomic D1 batch.
 */
export const statusEvents = sqliteTable(
  "status_events",
  {
    id: idColumn(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    state: text("state", { enum: ["STANDBY", "HIRED"] }).notNull(),
    /** When the standby signal starts being true (ms). */
    availableFrom: timestampMs("available_from"),
    hoursPerWeek: integer("hours_per_week"),
    engagementTypes: text("engagement_types", { mode: "json" }).$type<
      EngagementType[]
    >(),
    note: text("note"),
    /** When the user last confirmed the signal is still true (ms). */
    confirmedAt: timestampMs("confirmed_at"),
    /** After this instant the signal lapses to HIRED (ms). */
    expiresAt: timestampMs("expires_at"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    index("idx_status_events_user_created").on(table.userId, table.createdAt),
    index("idx_status_events_state_created").on(
      table.userId,
      table.state,
      table.createdAt,
    ),
    check("chk_status_events_state", sql`${table.state} IN ('STANDBY', 'HIRED')`),
    check(
      "chk_status_events_hours",
      sql`${table.hoursPerWeek} IS NULL OR ${table.hoursPerWeek} BETWEEN 1 AND 80`,
    ),
    check(
      "chk_status_events_window",
      sql`${table.expiresAt} IS NULL OR ${table.availableFrom} IS NULL OR ${table.expiresAt} >= ${table.availableFrom}`,
    ),
  ],
)

/* ── Hiring flow ───────────────────────────────────────────────────── */

export const offers = sqliteTable(
  "offers",
  {
    id: idColumn(),
    hirerId: text("hirer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    talentId: text("talent_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    message: text("message").notNull(),
    rateType: text("rate_type", {
      enum: ["HOURLY", "DAILY", "WEEKLY", "MONTHLY", "ONE_OFF"],
    }).notNull(),
    amount: integer("amount").notNull(),
    currency: text("currency").notNull(),
    startDate: timestampMs("start_date"),
    state: text("state", {
      enum: ["SENT", "ACCEPTED", "DECLINED", "COUNTERED", "WITHDRAWN", "COMPLETED"],
    })
      .notNull()
      .default("SENT"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
    updatedAt: timestampMs("updated_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    index("idx_offers_talent_state").on(table.talentId, table.state),
    index("idx_offers_hirer_state").on(table.hirerId, table.state),
    check(
      "chk_offers_state",
      sql`${table.state} IN ('SENT','ACCEPTED','DECLINED','COUNTERED','WITHDRAWN','COMPLETED')`,
    ),
    check(
      "chk_offers_rate_type",
      sql`${table.rateType} IN ('HOURLY','DAILY','WEEKLY','MONTHLY','ONE_OFF')`,
    ),
    check("chk_offers_amount", sql`${table.amount} > 0`),
    check("chk_offers_currency", sql`length(${table.currency}) = 3`),
    check("chk_offers_distinct_parties", sql`${table.hirerId} <> ${table.talentId}`),
  ],
)

export const conversations = sqliteTable(
  "conversations",
  {
    id: idColumn(),
    hirerId: text("hirer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    talentId: text("talent_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** Set when the conversation originated from an offer. */
    offerId: text("offer_id").references(() => offers.id, {
      onDelete: "set null",
    }),
    lastMessageAt: timestampMs("last_message_at"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    uniqueIndex("uq_conversations_parties").on(table.hirerId, table.talentId),
    index("idx_conversations_last_message").on(table.lastMessageAt),
  ],
)

export const messages = sqliteTable(
  "messages",
  {
    id: idColumn(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    sentAt: timestampMs("sent_at")
      .notNull()
      .$defaultFn(() => Date.now()),
    readAt: timestampMs("read_at"),
  },
  (table) => [
    index("idx_messages_conversation_sent").on(table.conversationId, table.sentAt),
    check("chk_messages_body_not_empty", sql`length(trim(${table.body})) > 0`),
  ],
)

export const workHistories = sqliteTable(
  "work_histories",
  {
    id: idColumn(),
    talentId: text("talent_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    hirerId: text("hirer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    offerId: text("offer_id").references(() => offers.id, {
      onDelete: "set null",
    }),
    title: text("title").notNull(),
    periodStart: timestampMs("period_start").notNull(),
    periodEnd: timestampMs("period_end"),
    outcome: text("outcome", {
      enum: ["COMPLETED", "EXTENDED", "ENDED_EARLY"],
    }),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    index("idx_work_histories_talent").on(table.talentId, table.periodStart),
    check(
      "chk_work_histories_period",
      sql`${table.periodEnd} IS NULL OR ${table.periodEnd} >= ${table.periodStart}`,
    ),
    check(
      "chk_work_histories_outcome",
      sql`${table.outcome} IS NULL OR ${table.outcome} IN ('COMPLETED','EXTENDED','ENDED_EARLY')`,
    ),
  ],
)

export const reviews = sqliteTable(
  "reviews",
  {
    id: idColumn(),
    offerId: text("offer_id")
      .notNull()
      .references(() => offers.id, { onDelete: "cascade" })
      .unique(),
    authorId: text("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    talentId: text("talent_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    /** 1–5 stars. Meaning is carried by the number AND the text. */
    rating: integer("rating").notNull(),
    text: text("text"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    index("idx_reviews_talent").on(table.talentId, table.createdAt),
    check("chk_reviews_rating", sql`${table.rating} BETWEEN 1 AND 5`),
  ],
)

/* ── Trust and safety ───────────────────────────────────────────────── */

export const reports = sqliteTable(
  "reports",
  {
    id: idColumn(),
    reporterId: text("reporter_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetUserId: text("target_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reason: text("reason", {
      enum: ["SPAM", "FAKE_PROFILE", "INAPPROPRIATE", "OFF_PLATFORM_PAYMENT", "OTHER"],
    }).notNull(),
    details: text("details"),
    state: text("state", {
      enum: ["OPEN", "REVIEWING", "RESOLVED", "DISMISSED"],
    })
      .notNull()
      .default("OPEN"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
    handledAt: timestampMs("handled_at"),
  },
  (table) => [
    index("idx_reports_state_created").on(table.state, table.createdAt),
    check(
      "chk_reports_reason",
      sql`${table.reason} IN ('SPAM','FAKE_PROFILE','INAPPROPRIATE','OFF_PLATFORM_PAYMENT','OTHER')`,
    ),
    check(
      "chk_reports_state",
      sql`${table.state} IN ('OPEN','REVIEWING','RESOLVED','DISMISSED')`,
    ),
    check(
      "chk_reports_distinct_parties",
      sql`${table.reporterId} <> ${table.targetUserId}`,
    ),
  ],
)

export const notifications = sqliteTable(
  "notifications",
  {
    id: idColumn(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type", {
      enum: [
        "OFFER_RECEIVED",
        "OFFER_ACCEPTED",
        "OFFER_DECLINED",
        "STATUS_EXPIRING",
        "MESSAGE_RECEIVED",
        "VERIFICATION_UPDATE",
        "SYSTEM",
      ],
    }).notNull(),
    title: text("title").notNull(),
    body: text("body"),
    readAt: timestampMs("read_at"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    index("idx_notifications_user_read").on(table.userId, table.readAt),
    check(
      "chk_notifications_type",
      sql`${table.type} IN ('OFFER_RECEIVED','OFFER_ACCEPTED','OFFER_DECLINED','STATUS_EXPIRING','MESSAGE_RECEIVED','VERIFICATION_UPDATE','SYSTEM')`,
    ),
  ],
)

export const verificationBadges = sqliteTable(
  "verification_badges",
  {
    id: idColumn(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    kind: text("kind", {
      enum: ["IDENTITY", "PROFESSION", "CERTIFICATE", "EMPLOYMENT", "PLATFORM"],
    }).notNull(),
    label: text("label").notNull(),
    verifiedAt: timestampMs("verified_at").notNull(),
    expiresAt: timestampMs("expires_at"),
    source: text("source"),
  },
  (table) => [
    index("idx_verification_badges_profile").on(table.profileId),
    check(
      "chk_verification_badges_kind",
      sql`${table.kind} IN ('IDENTITY','PROFESSION','CERTIFICATE','EMPLOYMENT','PLATFORM')`,
    ),
  ],
)

/* ── Privacy ────────────────────────────────────────────────────────── */

/**
 * Per-field visibility for a profile. One row per (profile, field);
 * fields without a row default to PUBLIC.
 */
export const privacySettings = sqliteTable(
  "privacy_settings",
  {
    id: idColumn(),
    profileId: text("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    /** Machine name of the profile field, e.g. "ageRange". */
    field: text("field").notNull(),
    visibility: text("visibility", {
      enum: ["PUBLIC", "MEMBERS", "HIDDEN"],
    }).notNull(),
  },
  (table) => [
    uniqueIndex("uq_privacy_settings").on(table.profileId, table.field),
    check(
      "chk_privacy_settings_visibility",
      sql`${table.visibility} IN ('PUBLIC','MEMBERS','HIDDEN')`,
    ),
  ],
)

/* ── Hirers ────────────────────────────────────────────────────────── */

/**
 * Minimal hirer record collected during hirer onboarding (individual
 * or company). Kept separate from profiles, which are talent-only.
 */
export const hirerProfiles = sqliteTable(
  "hirer_profiles",
  {
    id: idColumn(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["INDIVIDUAL", "COMPANY"] })
      .notNull()
      .default("INDIVIDUAL"),
    companyName: text("company_name"),
    website: text("website"),
    /** Set when the 2-step hirer onboarding completes. */
    completedAt: timestampMs("completed_at"),
    createdAt: timestampMs("created_at")
      .notNull()
      .$defaultFn(() => Date.now()),
    updatedAt: timestampMs("updated_at")
      .notNull()
      .$defaultFn(() => Date.now()),
  },
  (table) => [
    uniqueIndex("uq_hirer_profiles_user").on(table.userId),
    check("chk_hirer_profiles_kind", sql`${table.kind} IN ('INDIVIDUAL', 'COMPANY')`),
    check(
      "chk_hirer_profiles_company_name",
      sql`${table.kind} = 'INDIVIDUAL' OR length(trim(${table.companyName})) > 0`,
    ),
  ],
)

/* ── Inferred types ─────────────────────────────────────────────────── */

export type User = typeof users.$inferSelect
export type Account = typeof accounts.$inferSelect
export type Session = typeof sessions.$inferSelect
export type VerificationToken = typeof verificationTokens.$inferSelect
export type HirerProfile = typeof hirerProfiles.$inferSelect
export type Profile = typeof profiles.$inferSelect
export type Expertise = typeof expertises.$inferSelect
export type ProfileExpertise = typeof profileExpertises.$inferSelect
export type Certificate = typeof certificates.$inferSelect
export type Experience = typeof experiences.$inferSelect
export type StatusEvent = typeof statusEvents.$inferSelect
export type Offer = typeof offers.$inferSelect
export type Conversation = typeof conversations.$inferSelect
export type Message = typeof messages.$inferSelect
export type WorkHistory = typeof workHistories.$inferSelect
export type Review = typeof reviews.$inferSelect
export type Report = typeof reports.$inferSelect
export type Notification = typeof notifications.$inferSelect
export type VerificationBadge = typeof verificationBadges.$inferSelect
export type PrivacySetting = typeof privacySettings.$inferSelect
