CREATE TABLE `accounts` (
	`user_id` text NOT NULL,
	`type` text NOT NULL,
	`provider` text NOT NULL,
	`provider_account_id` text NOT NULL,
	`refresh_token` text,
	`access_token` text,
	`expires_at` integer,
	`token_type` text,
	`scope` text,
	`id_token` text,
	`session_state` text,
	PRIMARY KEY(`provider`, `provider_account_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_accounts_user` ON `accounts` (`user_id`);--> statement-breakpoint
CREATE TABLE `certificates` (
	`id` text PRIMARY KEY NOT NULL,
	`profile_id` text NOT NULL,
	`title` text NOT NULL,
	`issuer` text NOT NULL,
	`year` integer NOT NULL,
	`file_url` text,
	`verification_status` text DEFAULT 'UNVERIFIED' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_certificates_verification_status" CHECK("certificates"."verification_status" IN ('UNVERIFIED','PENDING','VERIFIED','REJECTED')),
	CONSTRAINT "chk_certificates_year" CHECK("certificates"."year" BETWEEN 1960 AND 2100)
);
--> statement-breakpoint
CREATE INDEX `idx_certificates_profile` ON `certificates` (`profile_id`);--> statement-breakpoint
CREATE TABLE `conversations` (
	`id` text PRIMARY KEY NOT NULL,
	`hirer_id` text NOT NULL,
	`talent_id` text NOT NULL,
	`offer_id` text,
	`last_message_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`hirer_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`talent_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`offer_id`) REFERENCES `offers`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_conversations_parties` ON `conversations` (`hirer_id`,`talent_id`);--> statement-breakpoint
CREATE INDEX `idx_conversations_last_message` ON `conversations` (`last_message_at`);--> statement-breakpoint
CREATE TABLE `experiences` (
	`id` text PRIMARY KEY NOT NULL,
	`profile_id` text NOT NULL,
	`company` text NOT NULL,
	`role` text NOT NULL,
	`start` integer NOT NULL,
	`end` integer,
	`description` text,
	FOREIGN KEY (`profile_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_experiences_period" CHECK("experiences"."end" IS NULL OR "experiences"."end" >= "experiences"."start")
);
--> statement-breakpoint
CREATE INDEX `idx_experiences_profile` ON `experiences` (`profile_id`);--> statement-breakpoint
CREATE TABLE `expertises` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_expertises_name` ON `expertises` (`name`);--> statement-breakpoint
CREATE TABLE `messages` (
	`id` text PRIMARY KEY NOT NULL,
	`conversation_id` text NOT NULL,
	`sender_id` text NOT NULL,
	`body` text NOT NULL,
	`sent_at` integer NOT NULL,
	`read_at` integer,
	FOREIGN KEY (`conversation_id`) REFERENCES `conversations`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_messages_body_not_empty" CHECK(length(trim("messages"."body")) > 0)
);
--> statement-breakpoint
CREATE INDEX `idx_messages_conversation_sent` ON `messages` (`conversation_id`,`sent_at`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`type` text NOT NULL,
	`title` text NOT NULL,
	`body` text,
	`read_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_notifications_type" CHECK("notifications"."type" IN ('OFFER_RECEIVED','OFFER_ACCEPTED','OFFER_DECLINED','STATUS_EXPIRING','MESSAGE_RECEIVED','VERIFICATION_UPDATE','SYSTEM'))
);
--> statement-breakpoint
CREATE INDEX `idx_notifications_user_read` ON `notifications` (`user_id`,`read_at`);--> statement-breakpoint
CREATE TABLE `offers` (
	`id` text PRIMARY KEY NOT NULL,
	`hirer_id` text NOT NULL,
	`talent_id` text NOT NULL,
	`message` text NOT NULL,
	`rate_type` text NOT NULL,
	`amount` integer NOT NULL,
	`currency` text NOT NULL,
	`start_date` integer,
	`state` text DEFAULT 'SENT' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`hirer_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`talent_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_offers_state" CHECK("offers"."state" IN ('SENT','ACCEPTED','DECLINED','COUNTERED','WITHDRAWN','COMPLETED')),
	CONSTRAINT "chk_offers_rate_type" CHECK("offers"."rate_type" IN ('HOURLY','DAILY','WEEKLY','MONTHLY','ONE_OFF')),
	CONSTRAINT "chk_offers_amount" CHECK("offers"."amount" > 0),
	CONSTRAINT "chk_offers_currency" CHECK(length("offers"."currency") = 3),
	CONSTRAINT "chk_offers_distinct_parties" CHECK("offers"."hirer_id" <> "offers"."talent_id")
);
--> statement-breakpoint
CREATE INDEX `idx_offers_talent_state` ON `offers` (`talent_id`,`state`);--> statement-breakpoint
CREATE INDEX `idx_offers_hirer_state` ON `offers` (`hirer_id`,`state`);--> statement-breakpoint
CREATE TABLE `privacy_settings` (
	`id` text PRIMARY KEY NOT NULL,
	`profile_id` text NOT NULL,
	`field` text NOT NULL,
	`visibility` text NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_privacy_settings_visibility" CHECK("privacy_settings"."visibility" IN ('PUBLIC','MEMBERS','HIDDEN'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_privacy_settings` ON `privacy_settings` (`profile_id`,`field`);--> statement-breakpoint
CREATE TABLE `profile_expertises` (
	`id` text PRIMARY KEY NOT NULL,
	`profile_id` text NOT NULL,
	`expertise_id` text NOT NULL,
	`level` text NOT NULL,
	`years` integer NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`expertise_id`) REFERENCES `expertises`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_profile_expertises_level" CHECK("profile_expertises"."level" IN ('BEGINNER','INTERMEDIATE','ADVANCED','EXPERT')),
	CONSTRAINT "chk_profile_expertises_years" CHECK("profile_expertises"."years" BETWEEN 0 AND 60)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_profile_expertises` ON `profile_expertises` (`profile_id`,`expertise_id`);--> statement-breakpoint
CREATE INDEX `idx_profile_expertises_expertise` ON `profile_expertises` (`expertise_id`);--> statement-breakpoint
CREATE TABLE `profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`display_name` text NOT NULL,
	`id_name_part` text NOT NULL,
	`headline` text NOT NULL,
	`bio` text,
	`profession` text NOT NULL,
	`country` text NOT NULL,
	`city` text NOT NULL,
	`timezone` text NOT NULL,
	`age_range` text,
	`gender` text,
	`photo_url` text,
	`linkedin_url` text,
	`website` text,
	`social_links` text,
	`rate_preference` text,
	`rate_amount` integer,
	`currency` text,
	`languages` text,
	`work_modes` text,
	`public_slug` text NOT NULL,
	`completeness` integer DEFAULT 0 NOT NULL,
	`current_status` text DEFAULT 'HIRED' NOT NULL,
	`standby_expires_at` integer,
	`current_status_updated_at` integer,
	`deleted_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_profiles_current_status" CHECK("profiles"."current_status" IN ('STANDBY', 'HIRED')),
	CONSTRAINT "chk_profiles_completeness" CHECK("profiles"."completeness" BETWEEN 0 AND 100),
	CONSTRAINT "chk_profiles_age_range" CHECK("profiles"."age_range" IS NULL OR "profiles"."age_range" IN ('18-24','25-34','35-44','45-54','55-64','65+')),
	CONSTRAINT "chk_profiles_rate_preference" CHECK("profiles"."rate_preference" IS NULL OR "profiles"."rate_preference" IN ('HOURLY','DAILY','WEEKLY','MONTHLY','ONE_OFF','NEGOTIABLE')),
	CONSTRAINT "chk_profiles_currency" CHECK("profiles"."currency" IS NULL OR length("profiles"."currency") = 3),
	CONSTRAINT "chk_profiles_rate_amount" CHECK("profiles"."rate_amount" IS NULL OR "profiles"."rate_amount" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_profiles_user` ON `profiles` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `uq_profiles_public_slug` ON `profiles` (`public_slug`);--> statement-breakpoint
CREATE INDEX `idx_profiles_profession` ON `profiles` (`profession`);--> statement-breakpoint
CREATE INDEX `idx_profiles_country` ON `profiles` (`country`);--> statement-breakpoint
CREATE INDEX `idx_profiles_timezone` ON `profiles` (`timezone`);--> statement-breakpoint
CREATE INDEX `idx_profiles_current_status` ON `profiles` (`current_status`,`standby_expires_at`);--> statement-breakpoint
CREATE INDEX `idx_profiles_roster` ON `profiles` (`current_status`,`profession`,`country`);--> statement-breakpoint
CREATE TABLE `reports` (
	`id` text PRIMARY KEY NOT NULL,
	`reporter_id` text NOT NULL,
	`target_user_id` text NOT NULL,
	`reason` text NOT NULL,
	`details` text,
	`state` text DEFAULT 'OPEN' NOT NULL,
	`created_at` integer NOT NULL,
	`handled_at` integer,
	FOREIGN KEY (`reporter_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`target_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_reports_reason" CHECK("reports"."reason" IN ('SPAM','FAKE_PROFILE','INAPPROPRIATE','OFF_PLATFORM_PAYMENT','OTHER')),
	CONSTRAINT "chk_reports_state" CHECK("reports"."state" IN ('OPEN','REVIEWING','RESOLVED','DISMISSED')),
	CONSTRAINT "chk_reports_distinct_parties" CHECK("reports"."reporter_id" <> "reports"."target_user_id")
);
--> statement-breakpoint
CREATE INDEX `idx_reports_state_created` ON `reports` (`state`,`created_at`);--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` text PRIMARY KEY NOT NULL,
	`offer_id` text NOT NULL,
	`author_id` text NOT NULL,
	`talent_id` text NOT NULL,
	`rating` integer NOT NULL,
	`text` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`offer_id`) REFERENCES `offers`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`talent_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_reviews_rating" CHECK("reviews"."rating" BETWEEN 1 AND 5)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `reviews_offer_id_unique` ON `reviews` (`offer_id`);--> statement-breakpoint
CREATE INDEX `idx_reviews_talent` ON `reviews` (`talent_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`session_token` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `idx_sessions_user` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE TABLE `status_events` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`state` text NOT NULL,
	`available_from` integer,
	`hours_per_week` integer,
	`engagement_types` text,
	`note` text,
	`confirmed_at` integer,
	`expires_at` integer,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_status_events_state" CHECK("status_events"."state" IN ('STANDBY', 'HIRED')),
	CONSTRAINT "chk_status_events_hours" CHECK("status_events"."hours_per_week" IS NULL OR "status_events"."hours_per_week" BETWEEN 1 AND 80),
	CONSTRAINT "chk_status_events_window" CHECK("status_events"."expires_at" IS NULL OR "status_events"."available_from" IS NULL OR "status_events"."expires_at" >= "status_events"."available_from")
);
--> statement-breakpoint
CREATE INDEX `idx_status_events_user_created` ON `status_events` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `idx_status_events_state_created` ON `status_events` (`user_id`,`state`,`created_at`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text NOT NULL,
	`email_verified` integer,
	`image` text,
	`deleted_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "chk_users_email_not_empty" CHECK(length(trim("users"."email")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_users_email` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `verification_badges` (
	`id` text PRIMARY KEY NOT NULL,
	`profile_id` text NOT NULL,
	`kind` text NOT NULL,
	`label` text NOT NULL,
	`verified_at` integer NOT NULL,
	`expires_at` integer,
	`source` text,
	FOREIGN KEY (`profile_id`) REFERENCES `profiles`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_verification_badges_kind" CHECK("verification_badges"."kind" IN ('IDENTITY','PROFESSION','CERTIFICATE','EMPLOYMENT','PLATFORM'))
);
--> statement-breakpoint
CREATE INDEX `idx_verification_badges_profile` ON `verification_badges` (`profile_id`);--> statement-breakpoint
CREATE TABLE `work_histories` (
	`id` text PRIMARY KEY NOT NULL,
	`talent_id` text NOT NULL,
	`hirer_id` text NOT NULL,
	`offer_id` text,
	`title` text NOT NULL,
	`period_start` integer NOT NULL,
	`period_end` integer,
	`outcome` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`talent_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`hirer_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`offer_id`) REFERENCES `offers`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "chk_work_histories_period" CHECK("work_histories"."period_end" IS NULL OR "work_histories"."period_end" >= "work_histories"."period_start"),
	CONSTRAINT "chk_work_histories_outcome" CHECK("work_histories"."outcome" IS NULL OR "work_histories"."outcome" IN ('COMPLETED','EXTENDED','ENDED_EARLY'))
);
--> statement-breakpoint
CREATE INDEX `idx_work_histories_talent` ON `work_histories` (`talent_id`,`period_start`);--> statement-breakpoint

-- ── Full-text search (hand-written; Drizzle has no FTS5 DSL) ────────
-- profiles_fts: searchable text of every live profile. profile_id is
-- stored UNINDEXED as the join key. Triggers keep the index in sync.
CREATE VIRTUAL TABLE `profiles_fts` USING fts5(
	`profile_id` UNINDEXED,
	`display_name`,
	`headline`,
	`bio`,
	`profession`,
	`city`,
	tokenize = 'porter unicode61'
);
--> statement-breakpoint
CREATE TRIGGER `profiles_fts_ai` AFTER INSERT ON `profiles` BEGIN
	INSERT INTO profiles_fts(profile_id, display_name, headline, bio, profession, city)
	VALUES (new.id, new.display_name, new.headline, new.bio, new.profession, new.city);
END;
--> statement-breakpoint
CREATE TRIGGER `profiles_fts_ad` AFTER DELETE ON `profiles` BEGIN
	DELETE FROM profiles_fts WHERE profile_id = old.id;
END;
--> statement-breakpoint
CREATE TRIGGER `profiles_fts_au` AFTER UPDATE OF `display_name`, `headline`, `bio`, `profession`, `city` ON `profiles` BEGIN
	DELETE FROM profiles_fts WHERE profile_id = old.id;
	INSERT INTO profiles_fts(profile_id, display_name, headline, bio, profession, city)
	VALUES (new.id, new.display_name, new.headline, new.bio, new.profession, new.city);
END;
--> statement-breakpoint
-- expertises_fts: searchable expertise names. profile links resolve
-- through the profile_expertises join table.
CREATE VIRTUAL TABLE `expertises_fts` USING fts5(
	`expertise_id` UNINDEXED,
	`name`,
	tokenize = 'porter unicode61'
);
--> statement-breakpoint
CREATE TRIGGER `expertises_fts_ai` AFTER INSERT ON `expertises` BEGIN
	INSERT INTO expertises_fts(expertise_id, name) VALUES (new.id, new.name);
END;
--> statement-breakpoint
CREATE TRIGGER `expertises_fts_ad` AFTER DELETE ON `expertises` BEGIN
	DELETE FROM expertises_fts WHERE expertise_id = old.id;
END;
--> statement-breakpoint
CREATE TRIGGER `expertises_fts_au` AFTER UPDATE OF `name` ON `expertises` BEGIN
	DELETE FROM expertises_fts WHERE expertise_id = old.id;
	INSERT INTO expertises_fts(expertise_id, name) VALUES (new.id, new.name);
END;
