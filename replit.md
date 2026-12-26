# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Student Initiative Department interactive guidebook and management platform.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **External**: Airtable (one-way copy of finance rows, from the site to Airtable). Target table is **`Initiative Finance Tracker`** (override via `AIRTABLE_FINANCE_TABLE` env var). Each finance row is mirrored with `Entry ID`, `Dashboard ID`, `Initiative Name` (resolved server-side from the dashboard's parent initiative), `Item`, `Category`, `Quantity`, `Cost`, `Total`, `Payment Type`, `Payment Status`, `Paid From`, `IBAN`, `Recipient Name`, `Responsible Person`, `Attachment URL`, `Approval Status`, `Created At`, `Updated At`. **Per-initiative views are NOT created programmatically** — Airtable's public API rejects view creation requests (422 on every payload variant tested). Instead, admins set up the `Initiative Finance Tracker` table to **Group by `Initiative Name`** once in the Airtable UI; every accepted initiative then automatically appears as its own collapsible block as soon as its first finance row is added. A one-time migration script lives at `artifacts/api-server/src/scripts/migrate-finance-airtable.ts` for re-pushing all DB rows into a fresh table.
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion + Three.js + GSAP

## Artifacts

### `artifacts/guidebook` — Interactive Guidebook (`@workspace/guidebook`)
- **Preview**: `/` (port 23908 in dev)
- **Stack**: React 19 + Vite 7 + Tailwind CSS v4 + Wouter routing + Three.js + GSAP
- **Pages**: Home, Story, News, Apply, Submit, Regulations, Sign In/Up, Admin Dashboard, Initiative Leader, Initiative Dashboard (Overview, Tracks, Timeline, Finance, Team, Logs), Admin Initiative Listing, Admin Initiative Detail
- **Features**: Bilingual Arabic/English (RTL/LTR), dark/light theme, custom cursor, WebGL hero, animated intro, scroll story

### `artifacts/api-server` — API Server (`@workspace/api-server`)
- **Preview**: `/api` (port 8080)
- **Routes**:
  - `GET /api/healthz` — health check
  - `GET /api/news` — news articles (static data)
  - `GET /api/initiatives` — list all initiatives (DB)
  - `POST /api/initiatives` — submit a new initiative (DB)
  - `PATCH /api/admin/initiatives/:id` — update initiative (admin only)
  - `POST /api/users` — register a user (DB)
  - `GET /api/admin/users` — list all users (admin only)
  - `PATCH /api/admin/users/:id` — update user (admin only)
  - `DELETE /api/admin/users/:id` — delete user (admin only)
  - `POST /api/admin/auth` — admin login (returns {token, role, firstName})
  - `DELETE /api/admin/auth` — admin logout
  - `POST /api/evaluations` — submit/update an evaluation score (admin)
  - `GET /api/evaluations/:initiativeId` — get evaluations
  - `GET /api/admin/stats` — dashboard stats (counts by status, evaluators, coverage)
  - `GET /api/initiative-dashboard/:dashboardId` — get dashboard details (user auth)
  - `POST /api/initiative-dashboard` — create initiative dashboard (user auth)
  - `PATCH /api/admin/initiative-dashboards/:id/lifecycle` — update event lifecycle stage (admin only)
  - `GET /api/initiative-dashboard/:dashboardId/budget-sources` — list funding sources (member or admin)
  - `POST /api/admin/initiative-dashboards/:id/budget-sources` — add funding source (admin only)
  - `DELETE /api/admin/initiative-dashboards/:id/budget-sources/:sourceId` — delete funding source (admin only)
  - `GET /api/initiative-dashboard/:dashboardId/team` — get team positions with assigned members (user auth)
  - `POST /api/initiative-dashboard/:dashboardId/team/positions` — create team position (user auth)
  - `PATCH /api/initiative-dashboard/:dashboardId/team/positions/:positionId` — update/assign position (user auth)
  - `DELETE /api/initiative-dashboard/:dashboardId/team/positions/:positionId` — delete position (user auth)
  - `GET /api/initiative-dashboard/:dashboardId/logs` — get activity logs, filterable by category (user auth)
  - `GET /api/admin/initiative-dashboards` — list all initiative dashboards (admin)
  - `GET /api/admin/initiative-dashboards/by-slug/:slug` — get dashboard by slug with admin detail (admin)
  - `PATCH /api/admin/initiative-dashboards/:id/status` — update dashboard status (admin, writes audit log)
  - `PATCH /api/admin/initiative-dashboards/:id/notes` — save admin notes (admin, writes audit log)
  - `PATCH /api/admin/initiative-dashboards/:id/lock` — toggle dashboard lock (admin, writes audit log)
  - `PATCH /api/admin/initiative-dashboards/:id/reviewed` — mark as reviewed (admin, writes audit log)
  - `PATCH /api/admin/initiative-dashboards/:id/finance-approve` — approve finance (admin, writes audit log)
  - `PATCH /api/admin/initiative-dashboards/:id/finance-reject` — reject finance (admin, writes audit log)
  - `POST /api/admin/initiative-dashboards/:id/finance` — admin creates official budget item (admin, writes audit log)

## Initiative Dashboard `/dashboard/[slug]`
- All sections are DB-backed; no placeholder/seed data on dashboard setup. Empty states are first-class.
- Admin tab (visible only to admin) consolidates: status control (مقبولة/قيد المراجعة/مرفوضة), edit lock toggle, mark-reviewed, master supervision note, pending-finance approve/reject queue, official budget item add (admin-only endpoint), official alerts, official resources, and audit log viewer. All actions persist to DB and reflect in matching normal sections.

## Roles
- `admin`: full access
- `user`: their own account, their own initiative, and dashboards they are a member of
- Inside a dashboard, access also depends on the member's team role

## Database Schema
The source of truth is `lib/db/src/schema/`. Read field names there, not from notes.

## `users` table
Fields: id, first_name, last_name, email, phone, position, password, role (super_admin/admin/evaluator/user), gender, avatar_url, student_id, graduation_year, major, hours_term_261, hours_term_262, created_at

### `initiatives` table
Fields: id, user_id, name, description, category, status, audience, budget, team_size, submitter_name, submitter_phone, submitter_student_id, answers, file_url, created_at

### `evaluations` table
Fields: id, initiative_id, evaluator_id, question_key, score (1-10), comment, created_at. Unique on (initiative_id, evaluator_id, question_key).

### `initiative_dashboards` table
Fields: id, initiative_id, slug, status, admin_notes, is_locked, finance_approved, finance_rejected, finance_review_notes, reviewed_at, reviewed_by_admin_id, created_at, updated_at

### `initiative_team_positions` table
Fields: id, dashboard_id, title, title_en, layer (1=Leadership/2=Leads/3=Members), parent_id, assigned_user_id, assigned_name, assigned_email, created_at, updated_at

### `initiative_audit_logs` table
Fields: id, dashboard_id, actor_admin_id, actor_user_id, action, details (JSONB), created_at

## Admin account
- No password is stored in the code. The first admin is created from `ADMIN_EMAIL` and `ADMIN_PASSWORD` (see `.env.example`). Existing accounts are never changed by a deploy.

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/guidebook run dev` — run guidebook frontend locally

## Admin Access

- URL: `/admin`
- Login with email (not username)
- The account comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
