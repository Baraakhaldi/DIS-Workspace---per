# Library Section (المكتبة) — Initiative Dashboard
## Full Workflow: A to Z

---

## What It Is

The Library is a resource hub inside each initiative dashboard. It gives initiative leaders and members access to guides, templates, regulations, and custom links. Resources come from two sources:

| Source | Where it lives | Controlled by |
|--------|---------------|---------------|
| Static resources | Hardcoded in `resources.tsx` | Developer |
| Custom resources | `initiative_resources` DB table | Admin via dashboard |

---

## Related Files

### Frontend
| File | Role |
|------|------|
| `artifacts/guidebook/src/pages/initiative-dashboard/resources.tsx` | Main component — renders all categories, fetch logic, admin add form |
| `artifacts/guidebook/src/pages/initiative-dashboard.tsx` | Routes the `"resources"` nav key to `ResourcesSection` |
| `artifacts/guidebook/src/lib/api.ts` | `fetchInitiativeResources(dashboardId)` and `createInitiativeResource(dashboardId, payload)` |

### Backend
| File | Role |
|------|------|
| `artifacts/api-server/src/routes/initiative-dashboard.ts` | `GET` and `POST` `/initiative-dashboard/:dashboardId/resources` routes |

### Database
| Table | Columns |
|-------|---------|
| `initiative_resources` | `id`, `dashboard_id`, `title`, `title_en`, `description`, `category`, `related_type`, `related_track`, `url`, `file_ref`, `created_at` |

---

## Full Data Flow

### 1. Entry Point — Navigation

When a user opens `/dashboard/[slug]` and clicks the Library tab:

- `initiative-dashboard.tsx` matches the `"resources"` nav key and renders `ResourcesSection` from `resources.tsx`
- Auth context is already resolved at the page level: the viewer is known as either an `admin` (holding an `x-admin-token`) or a regular member/leader (holding an `x-user-token`)

---

### 2. Data Fetch on Mount

`ResourcesSection` fires a `useEffect` immediately on mount:

```
fetchInitiativeResources(dashboard.id)
   ↓
GET /api/initiative-dashboard/:dashboardId/resources
   Headers: x-user-token  OR  x-admin-token
```

**Server-side auth check (in order):**

1. Calls `lookupUserSession` + `lookupAdminSession` on the incoming headers
2. If neither token is valid → `401 Unauthorized`
3. If user token present → verifies the user is either the initiative **submitter** or an **assigned team member** (via `getDashboardMembership`)
4. If admin token present → passes straight through (no membership check)
5. If user token present but user is not a member → `403 Forbidden`

**DB query executed:**

```sql
SELECT *
FROM initiative_resources
WHERE dashboard_id = :dashboardId
ORDER BY created_at DESC;
```

Returns all admin-injected custom resources for this dashboard.

---

### 3. Frontend Merge — Static + Dynamic

Once the DB response arrives, the frontend combines two sources:

- **Static resources** — hardcoded arrays inside `resources.tsx`:
  - `TYPE_RESOURCES` — filtered by the initiative's category (e.g. sports, tech, educational)
  - `TRACK_RESOURCES` — one block per active track assigned to the initiative
  - Leadership guides, Support resources, Templates (always shown)
  - A link to `/regulations.pdf` served from `artifacts/guidebook/public/`

- **Custom resources** — the DB rows returned from the API, shown in their own "مضاف من الإدارة" (Admin-Added) category

---

### 4. Display Categories

Resources are grouped into collapsible sections rendered in this order:

| # | Arabic Label | Content |
|---|-------------|---------|
| 1 | مخصص للنوع | Type-specific guides (filtered by initiative category) |
| 2 | المسارات | Track resources (one block per active track) |
| 3 | القيادة | Leadership guides |
| 4 | الدعم | Support resources |
| 5 | القوالب | Templates |
| 6 | مضاف من الإدارة | Admin-added custom resources (from DB) |

Each card displays: title (AR/EN), description, and an external link button pointing to the `url` field.

---

### 5. Admin Adds a Custom Resource

Admins see an "Add Resource" form inside the Library section (and optionally from the Admin tab). On submit:

```
createInitiativeResource(dashboardId, { title, titleEn, description, url, category })
   ↓
POST /api/initiative-dashboard/:dashboardId/resources
   Headers: x-admin-token (required — user tokens are rejected with 403)
```

**Server-side steps:**

1. Validates `adminSession` is present
2. Verifies the target dashboard row exists (404 if not)
3. Inserts a new row into `initiative_resources`:

```
id | dashboard_id | title | title_en | description | category | url | file_ref | related_type | related_track | created_at
```

4. Returns the newly inserted row

**Frontend:** appends the new resource to the custom list immediately without a full re-fetch.

> ⚠️ **Gap:** The `POST` resource route does **not** write an audit log entry to `initiative_audit_logs`. The `resource_added` action string exists in the `describeLog` helper but is never called here. Every other admin action (status change, lock, notes, finance approval) does write an audit log — this route is the exception.

---

### 6. File References

The schema includes a `file_ref` column for internal file storage references, but the current UI exclusively uses the `url` field (external links). The one built-in file reference is `/regulations.pdf`, served statically from `artifacts/guidebook/public/`.

---

## Connections Map

```
User / Admin browser
       │
       ├── Static resources ─────── resources.tsx (hardcoded, zero network)
       │
       └── Custom resources ──────── GET /api/initiative-dashboard/:id/resources
                                              │
                                        Auth middleware
                                        ├─ lookupUserSession → member/submitter check
                                        └─ lookupAdminSession → pass-through
                                              │
                                         PostgreSQL
                                         initiative_resources table
                                              │
                                     ← JSON array returned
                                              │
                                  Merged with static data in browser
                                  and rendered by category


Admin add flow:
       Admin form
          │
          └─── POST /api/initiative-dashboard/:id/resources
                        │
                   Admin auth check (x-admin-token required)
                        │
                   Dashboard existence check
                        │
                   INSERT into initiative_resources
                        │
                   ← New row → appended to UI list
                        │
                   ✗ No audit log written (known gap)
```

---

## What Is NOT Involved

| Integration | Used? | Notes |
|-------------|-------|-------|
| Airtable | ✗ | Only finance rows are synced to Airtable |
| Object Storage | ✗ | `file_ref` column exists but UI doesn't use it |
| External APIs | ✗ | All data is internal PostgreSQL |
| Audit Log | ✗ | Only on reads/creation — gap exists on POST |

---

## Known Gap / Recommendation

The `POST /resources` route should write an audit log entry after a successful insert:

```ts
await db.insert(initiativeAuditLogsTable).values({
  dashboardId,
  actorAdminId: adminSession.userId,
  action: "resource_added",
  details: { title: body.title, url: body.url },
});
```

This would give initiative leaders visibility into what resources admins have added and when.
