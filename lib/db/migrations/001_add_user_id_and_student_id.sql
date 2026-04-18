-- Migration 001: Add user_id to initiatives and student_id to users
-- Run this once on existing environments

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS student_id VARCHAR(50) UNIQUE;

ALTER TABLE initiatives
  ADD COLUMN IF NOT EXISTS user_id INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'initiatives_user_id_fk'
      AND table_name = 'initiatives'
  ) THEN
    ALTER TABLE initiatives
      ADD CONSTRAINT initiatives_user_id_fk
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END$$;
