# DIS Workspace

The platform of the Student Initiatives Department (قسم المبادرات الطلابية) at KFUPM. Students apply with an initiative, the department reviews it, and accepted teams get a dashboard to run it. Arabic first, with English, and dark and light themes.

## What's inside

| Folder | What it is |
|---|---|
| `artifacts/guidebook` | The website (React, Vite, Tailwind) |
| `artifacts/api-server` | The server (Express) |
| `artifacts/mockup-sandbox` | Replit's design preview tool, not part of the site |
| `lib/db` | Database tables and setup scripts (PostgreSQL, Drizzle) |
| `lib/object-storage-web` | File upload helper |
| `docs` | Page descriptions, submission form questions, Library workflow |

## Run it

Needs Node 24, pnpm 10 and PostgreSQL. Set the variables listed in `.env.example` in your environment first.

```bash
pnpm install
pnpm --filter @workspace/db run migrate          # create or update the tables
pnpm --filter @workspace/db run ensure-admins    # create the first admin
pnpm --filter @workspace/api-server run dev      # server
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/guidebook run dev   # website
```

`pnpm run typecheck` checks everything. File uploads only work on Replit, because they use its Object Storage.

## Access rules

- The first admin comes from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. A deploy never changes an account that already exists, unless `ADMIN_RESET_PASSWORD=true` is set for that deploy.
- Private files open only for admins and for people who can see every record the file belongs to (`artifacts/api-server/src/lib/fileAccess.ts`).
- Admin notes are only sent to admins, including in the chatbot.
- Logins are kept in the server's memory: users stay signed in for 7 days and admins for 12 hours, but a server restart signs everyone out.

## Never commit

Database exports, backups, user data, passwords or keys. This repository is public.
