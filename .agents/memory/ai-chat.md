---
name: AI chat integration
description: How the AI customer service chat is wired — OpenAI via Replit proxy, SSE streaming, user auth, DB schema.
---

## Setup
- OpenAI integration provisioned via `setupReplitAIIntegrations({ providerSlug: "openai", ... })` — no user API key needed.
- Template libs copied to `lib/integrations-openai-ai-server/` and `lib/integrations-openai-ai-react/`.
- Only the server lib is used (text chat only, no voice). The react lib was NOT added to root tsconfig — it lacks react types and causes TS errors; skip it unless voice is added.
- Image client template had `response.data[0]` (not optional-chained) → fixed to `response.data?.[0]`.

## DB
- `conversations` and `messages` tables added to `lib/db/src/schema/conversations.ts` and `messages.ts`.
- Exported from `lib/db/src/schema/index.ts` at the bottom.
- conversations has: id, title, userId (plain integer, no FK), dashboardSlug, language, createdAt.

## Backend route
- File: `artifacts/api-server/src/routes/chat.ts`
- Endpoints: POST /api/chat/conversations, GET /api/chat/conversations/:id, POST /api/chat/conversations/:id/messages (SSE stream).
- Auth: x-user-token header → lookupUserSession (imported from ./users).
- req.headers["x-user-token"] is string|string[] in Express 5 — must cast with Array.isArray check.
- req.params.id is string|string[] in Express 5 — must cast as string before parseInt.
- Knowledge base: `artifacts/api-server/src/lib/knowledgeBase.ts` — static platform info + buildSystemPrompt(lang, dashboardContext).
- Dashboard context: fetches initiative, team positions, finance entries by slug.

## Frontend widget
- File: `artifacts/guidebook/src/components/chat-widget.tsx`
- Mounted inside `artifacts/guidebook/src/pages/initiative-dashboard.tsx` (at the bottom of the return JSX).
- Only shows on /dashboard/:slug routes for logged-in users.
- getUserToken() exported from `@/lib/api` (was private, now exported).
- getUserSession() imported from `@/pages/sign-in-up` (NOT from api.ts).
- Uses fetch + ReadableStream for SSE (no WebSocket, no EventSource).
- Language toggle (AR/EN) inside the widget header.

**Why:** OpenAI embeddings API not supported via Replit proxy, so full RAG not possible. System prompt includes live dashboard data fetched at request time — simple and effective for this scale.
