CREATE TABLE `grimoire_spells` (
	`id` text PRIMARY KEY NOT NULL,
	`player_id` text NOT NULL,
	`class_id` text NOT NULL,
	`name` text NOT NULL,
	`form` text NOT NULL,
	`element` text NOT NULL,
	`effects` text NOT NULL,
	`visual` text NOT NULL,
	`seed` text NOT NULL,
	`incantation` text,
	`starter` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`player_id`) REFERENCES `players`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `grimoire_by_player` ON `grimoire_spells` (`player_id`,`class_id`);--> statement-breakpoint
CREATE TABLE `interpretations` (
	`key` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`lexicon_version` integer NOT NULL,
	`interpreter` text NOT NULL,
	`choice` text NOT NULL,
	`created_at` integer NOT NULL,
	`last_used_at` integer NOT NULL,
	`hits` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `matches` (
	`id` text PRIMARY KEY NOT NULL,
	`p1_player_id` text,
	`p2_player_id` text,
	`record` text NOT NULL,
	`result` text NOT NULL,
	`lexicon_version` integer NOT NULL,
	`balance_version` integer NOT NULL,
	`finished_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`token_hash` text NOT NULL,
	`created_at` integer NOT NULL,
	`last_seen_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_token_hash_unique` ON `players` (`token_hash`);--> statement-breakpoint
CREATE TABLE `telemetry` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`at` integer NOT NULL,
	`kind` text NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `telemetry_by_kind` ON `telemetry` (`kind`,`at`);