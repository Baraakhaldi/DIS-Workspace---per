-- Migration 003: Add initiative_drafts table for server-side form draft persistence
-- Run this once on existing environments

CREATE TABLE IF NOT EXISTS initiative_drafts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  answers TEXT NOT NULL DEFAULT '{}',
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
