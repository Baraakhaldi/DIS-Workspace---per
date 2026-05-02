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
CREATE TABLE "initiative_alerts" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer NOT NULL,
	"message" text NOT NULL,
	"message_en" text DEFAULT '' NOT NULL,
	"severity" text DEFAULT 'info' NOT NULL,
	"scope_type" text DEFAULT 'general' NOT NULL,
	"scope_key" text,
	"created_by_user_id" integer,
	"resolved_at" timestamp,
	"resolved_by_user_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "initiative_chat_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer NOT NULL,
	"sender_id" integer,
	"sender_role" text DEFAULT 'member' NOT NULL,
	"text" text NOT NULL,
	"attachments" text DEFAULT '[]' NOT NULL,
	"chat_date" date NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "initiative_drafts" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"answers" text DEFAULT '{}' NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "initiative_drafts_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "initiative_notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer NOT NULL,
	"author_id" integer,
	"content" text NOT NULL,
	"context" text DEFAULT 'general' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "initiative_resources" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer,
	"title" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'general' NOT NULL,
	"related_type" text,
	"related_track" text,
	"url" text,
	"file_ref" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "initiative_phases" ADD COLUMN "description" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD COLUMN "description" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD COLUMN "assigned_user_id" integer;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD COLUMN "input_file_urls" text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD COLUMN "input_link_urls" text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD COLUMN "output_description" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD COLUMN "output_file_urls" text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD COLUMN "output_link_urls" text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD COLUMN "notes" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "admin_audit_logs" ADD CONSTRAINT "admin_audit_logs_actor_admin_id_users_id_fk" FOREIGN KEY ("actor_admin_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_alerts" ADD CONSTRAINT "initiative_alerts_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_alerts" ADD CONSTRAINT "initiative_alerts_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_alerts" ADD CONSTRAINT "initiative_alerts_resolved_by_user_id_users_id_fk" FOREIGN KEY ("resolved_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_chat_messages" ADD CONSTRAINT "initiative_chat_messages_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_chat_messages" ADD CONSTRAINT "initiative_chat_messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_drafts" ADD CONSTRAINT "initiative_drafts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_notes" ADD CONSTRAINT "initiative_notes_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_notes" ADD CONSTRAINT "initiative_notes_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_resources" ADD CONSTRAINT "initiative_resources_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD CONSTRAINT "initiative_tasks_assigned_user_id_users_id_fk" FOREIGN KEY ("assigned_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;