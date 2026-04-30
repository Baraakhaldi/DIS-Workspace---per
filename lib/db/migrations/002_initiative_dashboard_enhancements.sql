-- Task #81: Initiative Dashboard enhancements
-- Adds admin governance fields, log category, and team position track key
-- Safe to run on both fresh and existing environments

-- Admin governance columns on initiative_dashboards
ALTER TABLE "initiative_dashboards"
  ADD COLUMN IF NOT EXISTS "admin_notes" text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS "editing_locked" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "reviewed_at" text,
  ADD COLUMN IF NOT EXISTS "reviewed_by_admin_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS "admin_rejected" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "admin_rejection_reason" text;

-- Category column on initiative_logs
ALTER TABLE "initiative_logs"
  ADD COLUMN IF NOT EXISTS "category" text NOT NULL DEFAULT 'global';

-- Create initiative_team_positions table for fresh environments
CREATE TABLE IF NOT EXISTS "initiative_team_positions" (
  "id" serial PRIMARY KEY NOT NULL,
  "dashboard_id" integer NOT NULL REFERENCES "initiative_dashboards"("id") ON DELETE CASCADE,
  "parent_id" integer,
  "title" text NOT NULL,
  "title_en" text NOT NULL DEFAULT '',
  "track_key" text,
  "assigned_user_id" integer REFERENCES "users"("id") ON DELETE SET NULL,
  "assigned_name_override" text,
  "layer" integer NOT NULL DEFAULT 1,
  "order" integer NOT NULL DEFAULT 0,
  "created_at" timestamp NOT NULL DEFAULT now()
);

-- Self-referencing FK on parent_id (safe to add after table exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'initiative_team_positions_parent_id_fk'
      AND table_name = 'initiative_team_positions'
  ) THEN
    ALTER TABLE "initiative_team_positions"
      ADD CONSTRAINT "initiative_team_positions_parent_id_fk"
      FOREIGN KEY ("parent_id") REFERENCES "initiative_team_positions"("id") ON DELETE SET NULL;
  END IF;
END$$;

-- For existing environments that already have the table, add track_key if missing
ALTER TABLE "initiative_team_positions"
  ADD COLUMN IF NOT EXISTS "track_key" text;
