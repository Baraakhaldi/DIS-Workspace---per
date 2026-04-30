CREATE TABLE "evaluations" (
	"id" serial PRIMARY KEY NOT NULL,
	"initiative_id" integer NOT NULL,
	"evaluator_id" integer NOT NULL,
	"question_key" text NOT NULL,
	"score" integer NOT NULL,
	"comment" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "eval_uniq" UNIQUE("initiative_id","evaluator_id","question_key")
);
--> statement-breakpoint
CREATE TABLE "initiative_dashboards" (
	"id" serial PRIMARY KEY NOT NULL,
	"initiative_id" integer NOT NULL,
	"slug" text NOT NULL,
	"type" text DEFAULT '' NOT NULL,
	"tracks" text DEFAULT '[]' NOT NULL,
	"setup_complete" boolean DEFAULT false NOT NULL,
	"admin_notes" text DEFAULT '' NOT NULL,
	"editing_locked" boolean DEFAULT false NOT NULL,
	"reviewed_at" text,
	"reviewed_by_admin_id" integer,
	"admin_rejected" boolean DEFAULT false NOT NULL,
	"admin_rejection_reason" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "initiative_dashboards_initiative_id_unique" UNIQUE("initiative_id"),
	CONSTRAINT "initiative_dashboards_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "initiative_finance_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer NOT NULL,
	"item_name" text NOT NULL,
	"category" text DEFAULT '' NOT NULL,
	"quantity" text DEFAULT '1' NOT NULL,
	"estimated_cost" text DEFAULT '0' NOT NULL,
	"actual_cost" text,
	"payment_type" text DEFAULT 'direct' NOT NULL,
	"paid" boolean DEFAULT false NOT NULL,
	"paid_by" text,
	"transfer_status" text,
	"transfer_date" text,
	"proof_url" text,
	"approval_status" text DEFAULT 'pending' NOT NULL,
	"rejection_reason" text,
	"created_by_user_id" integer,
	"phase_id" integer,
	"is_placeholder" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "initiative_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer NOT NULL,
	"actor_user_id" integer,
	"action" text NOT NULL,
	"category" text DEFAULT 'global' NOT NULL,
	"detail" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "initiative_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"role" text DEFAULT 'member' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "member_uniq" UNIQUE("dashboard_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "initiative_phases" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer NOT NULL,
	"name" text NOT NULL,
	"name_en" text DEFAULT '' NOT NULL,
	"start_date" text DEFAULT '' NOT NULL,
	"end_date" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'upcoming' NOT NULL,
	"track_key" text,
	"order" integer DEFAULT 0 NOT NULL,
	"is_placeholder" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "initiative_tasks" (
	"id" serial PRIMARY KEY NOT NULL,
	"phase_id" integer NOT NULL,
	"dashboard_id" integer NOT NULL,
	"title" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"assignee_name" text,
	"track_key" text,
	"due_date" text,
	"finance_entry_id" integer,
	"is_placeholder" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "initiative_team_positions" (
	"id" serial PRIMARY KEY NOT NULL,
	"dashboard_id" integer NOT NULL,
	"parent_id" integer,
	"title" text NOT NULL,
	"title_en" text DEFAULT '' NOT NULL,
	"track_key" text,
	"assigned_user_id" integer,
	"assigned_name_override" text,
	"layer" integer DEFAULT 1 NOT NULL,
	"order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "initiatives" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"category" text NOT NULL,
	"status" text DEFAULT 'مقترحة' NOT NULL,
	"audience" text DEFAULT '' NOT NULL,
	"budget" text DEFAULT '' NOT NULL,
	"team_size" text DEFAULT '' NOT NULL,
	"submitter_name" text DEFAULT '' NOT NULL,
	"submitter_phone" text DEFAULT '' NOT NULL,
	"submitter_student_id" text DEFAULT '' NOT NULL,
	"answers" text DEFAULT '{}' NOT NULL,
	"file_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"first_name" text DEFAULT '' NOT NULL,
	"last_name" text DEFAULT '' NOT NULL,
	"first_name_en" text DEFAULT '' NOT NULL,
	"last_name_en" text DEFAULT '' NOT NULL,
	"email" text NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"position" text,
	"password" text,
	"role" text,
	"gender" text,
	"avatar_url" text,
	"student_id" text,
	"graduation_year" text,
	"major" text,
	"hours_term_261" text,
	"hours_term_262" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_student_id_unique" UNIQUE("student_id")
);
--> statement-breakpoint
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_initiative_id_initiatives_id_fk" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evaluations" ADD CONSTRAINT "evaluations_evaluator_id_users_id_fk" FOREIGN KEY ("evaluator_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_dashboards" ADD CONSTRAINT "initiative_dashboards_initiative_id_initiatives_id_fk" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_dashboards" ADD CONSTRAINT "initiative_dashboards_reviewed_by_admin_id_users_id_fk" FOREIGN KEY ("reviewed_by_admin_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_finance_entries" ADD CONSTRAINT "initiative_finance_entries_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_finance_entries" ADD CONSTRAINT "initiative_finance_entries_created_by_user_id_users_id_fk" FOREIGN KEY ("created_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_finance_entries" ADD CONSTRAINT "initiative_finance_entries_phase_id_initiative_phases_id_fk" FOREIGN KEY ("phase_id") REFERENCES "public"."initiative_phases"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_logs" ADD CONSTRAINT "initiative_logs_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_logs" ADD CONSTRAINT "initiative_logs_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_members" ADD CONSTRAINT "initiative_members_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_members" ADD CONSTRAINT "initiative_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_phases" ADD CONSTRAINT "initiative_phases_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD CONSTRAINT "initiative_tasks_phase_id_initiative_phases_id_fk" FOREIGN KEY ("phase_id") REFERENCES "public"."initiative_phases"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD CONSTRAINT "initiative_tasks_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_tasks" ADD CONSTRAINT "initiative_tasks_finance_entry_id_initiative_finance_entries_id_fk" FOREIGN KEY ("finance_entry_id") REFERENCES "public"."initiative_finance_entries"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_team_positions" ADD CONSTRAINT "initiative_team_positions_dashboard_id_initiative_dashboards_id_fk" FOREIGN KEY ("dashboard_id") REFERENCES "public"."initiative_dashboards"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiative_team_positions" ADD CONSTRAINT "initiative_team_positions_assigned_user_id_users_id_fk" FOREIGN KEY ("assigned_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "initiatives" ADD CONSTRAINT "initiatives_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;