CREATE TABLE `hirer_profiles` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`kind` text DEFAULT 'INDIVIDUAL' NOT NULL,
	`company_name` text,
	`website` text,
	`completed_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "chk_hirer_profiles_kind" CHECK("hirer_profiles"."kind" IN ('INDIVIDUAL', 'COMPANY')),
	CONSTRAINT "chk_hirer_profiles_company_name" CHECK("hirer_profiles"."kind" = 'INDIVIDUAL' OR length(trim("hirer_profiles"."company_name")) > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `uq_hirer_profiles_user` ON `hirer_profiles` (`user_id`);--> statement-breakpoint
CREATE TABLE `verification_tokens` (
	`identifier` text NOT NULL,
	`token` text NOT NULL,
	`expires` integer NOT NULL,
	PRIMARY KEY(`identifier`, `token`)
);
--> statement-breakpoint
CREATE INDEX `idx_verification_tokens_identifier` ON `verification_tokens` (`identifier`);--> statement-breakpoint
ALTER TABLE `profiles` ADD `published_at` integer;--> statement-breakpoint
ALTER TABLE `profiles` ADD `onboarding_step` integer DEFAULT 1 NOT NULL;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text,
	`email` text NOT NULL,
	`email_verified` integer,
	`image` text,
	`role` text DEFAULT 'PROFESSIONAL' NOT NULL,
	`password_hash` text,
	`deleted_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	CONSTRAINT "chk_users_email_not_empty" CHECK(length(trim("__new_users"."email")) > 0),
	CONSTRAINT "chk_users_role" CHECK("__new_users"."role" IN ('PROFESSIONAL', 'HIRER'))
);
--> statement-breakpoint
-- drizzle-kit selects the new columns from the old table; map them
-- correctly: role and password_hash take defaults/NULL on copy.
INSERT INTO `__new_users`("id", "name", "email", "email_verified", "image", "role", "password_hash", "deleted_at", "created_at", "updated_at") SELECT "id", "name", "email", "email_verified", "image", 'PROFESSIONAL', NULL, "deleted_at", "created_at", "updated_at" FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `uq_users_email` ON `users` (`email`);