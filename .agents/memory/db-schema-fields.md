---
name: DB schema real field names
description: Actual Drizzle field names in the schema vs what replit.md documents — they often differ.
---

## initiative_dashboards table
- `editingLocked` (boolean) — NOT `isLocked` or `is_locked`
- `adminRejected` (boolean) — there is NO `status` field or `financeApproved` field on this table
- `adminRejectionReason` (text, nullable)
- `adminNotes` (text, default "")
- `setupComplete` (boolean)
- `eventLifecycle` (text)
- `financeSheetUrl` (text, nullable)
- `reviewedAt` (text, nullable) — NOT a timestamp column
- `reviewedByAdminId` (integer FK users, nullable)

## initiative_team_positions table
- `assignedNameOverride` (text, nullable) — NOT `assignedName`
- `assignedUserId` (integer, nullable)
- `titleEn` (text, nullable)
- `trackKey` (text, nullable)
- `layer` (integer)
- `order` (integer)
- `parentId` (integer, nullable)

## initiative_finance_entries table
- `itemName`, `category`, `quantity`
- `estimatedCost`, `actualCost` (legacy), `cost`, `total` (newer fields)
- `paymentType`, `paymentStatus`, `paid` (boolean legacy)
- `paidFrom`, `iban`, `recipientName`, `responsiblePerson`, `attachmentUrl`
- `paidBy`, `transferStatus`, `transferDate`

**Why:** The replit.md documents the intended schema, but the actual Drizzle schema has evolved independently. Always grep `lib/db/src/schema/index.ts` for exact field names before writing queries.
