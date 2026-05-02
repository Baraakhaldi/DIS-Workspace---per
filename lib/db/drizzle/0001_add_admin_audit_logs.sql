-- Adds the admin_audit_logs table used by the Admin Databases page (Task #123)
-- to record every insert/update/delete made through the raw DB manager.
--
-- This migration intentionally contains only the audit table change.
CREATE TABLE "admin_audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor_admin_id" integer,
	"actor_email" text DEFAULT '' NOT NULL,
	"actor_role" text DEFAULT '' NOT NULL,
	"table_name" text NOT NULL,
	"row_id" text DEFAULT '' NOT NULL,
	"action" text NOT NULL,
	"changes" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "admin_audit_logs"
	ADD CONSTRAINT "admin_audit_logs_actor_admin_id_users_id_fk"
	FOREIGN KEY ("actor_admin_id") REFERENCES "public"."users"("id")
	ON DELETE set null ON UPDATE no action;
