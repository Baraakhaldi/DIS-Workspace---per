# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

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

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Database Schema

- **`initiatives`** table — stores student-submitted initiatives with fields: `id`, `name`, `description`, `category`, `status` (default "مقترحة"), `audience`, `budget`, `team_size`, `created_at`

## API Routes

- `GET /api/initiatives` — list all initiatives ordered by newest first
- `POST /api/initiatives` — create a new initiative (body: `name`, `description`, `category`, `audience`, `budget`, `teamSize`)
- `GET /api/news` — list news articles (static)
- `GET /api/healthz` — health check
