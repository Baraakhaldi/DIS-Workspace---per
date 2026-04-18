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
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + Framer Motion + Three.js + GSAP

## Artifacts

### `artifacts/guidebook` — Interactive Guidebook (`@workspace/guidebook`)
- **Preview**: `/` (port 23908 in dev)
- **Stack**: React 19 + Vite 7 + Tailwind CSS v4 + Wouter routing + Three.js + GSAP
- **Pages**: Home, Guidebook, Story, News, Apply, Submit, Regulations, Sign In/Up, Admin Dashboard, Initiative Leader, Budget Setup
- **Features**: Arabic RTL, dark/light theme, custom cursor, WebGL hero, animated intro, scroll story

### `artifacts/api-server` — API Server (`@workspace/api-server`)
- **Preview**: `/api` (port 8080)
- **Routes**:
  - `GET /api/healthz` — health check
  - `GET /api/news` — news articles (static data)
  - `GET /api/initiatives` — list all initiatives (DB)
  - `POST /api/initiatives` — submit a new initiative (DB)
  - `PATCH /api/admin/initiatives/:id` — update initiative (admin only)
  - `POST /api/users` — register a user (DB)
  - `GET /api/users/by-email` — lookup user by email (DB)
  - `GET /api/admin/users` — list all users (admin only)
  - `PATCH /api/admin/users/:id` — update user (admin only)
  - `POST /api/admin/auth` — admin login (returns token)
  - `DELETE /api/admin/auth` — admin logout

## Database Schema

### `initiatives` table
Fields: id, name, description, category, status, audience, budget, team_size, submitter_name, submitter_phone, submitter_student_id, answers, created_at

### `users` table
Fields: id, first_name, last_name, email, phone, position, password, created_at

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/guidebook run dev` — run guidebook frontend locally

## Admin Access

- URL: `/admin`
- Username: `Baraa`
- Password: `Abokhloud1122@#`

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
