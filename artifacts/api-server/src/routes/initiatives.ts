import { Router, type IRouter, type Request } from "express";
import { db, initiativesTable, initiativeDraftsTable, usersTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { requireAdminAuth, requireRole } from "./adminAuth";
import { requireUserAuth, lookupUserSession } from "./users";

interface UserSession { userId: number; email: string; }

const router: IRouter = Router();

type InitiativeRow = typeof initiativesTable.$inferSelect;

interface PartialUser {
  id: number | null;
  firstName: string;
  lastName: string;
  phone: string;
  studentId?: string | null;
}

const USER_COLS = {
  id:        usersTable.id,
  firstName: usersTable.firstName,
  lastName:  usersTable.lastName,
  phone:     usersTable.phone,
  studentId: usersTable.studentId,
};

function initiativeRow(r: InitiativeRow, user?: PartialUser | null) {
  return {
    id: r.id,
    userId: r.userId ?? null,
    name: r.name,
    description: r.description,
    category: r.category,
    status: r.status,
    audience: r.audience,
    budget: r.budget,
    teamSize: r.teamSize,
    submitterName: r.submitterName,
    submitterPhone: user?.phone || r.submitterPhone,
    submitterStudentId: user?.studentId || r.submitterStudentId,
    submitterFirstName: user?.firstName ?? "",
    submitterLastName: user?.lastName ?? "",
    answers: r.answers,
    fileUrl: r.fileUrl ?? null,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/initiatives/check-user", async (req, res) => {
  const userId = parseInt(String(req.query.userId ?? ""), 10);
  if (!Number.isInteger(userId) || userId <= 0) {
    res.json({ hasSubmission: false });
    return;
  }
  try {
    const rows = await db
      .select({ id: initiativesTable.id })
      .from(initiativesTable)
      .where(eq(initiativesTable.userId, userId))
      .limit(1);
    res.json({ hasSubmission: rows.length > 0, initiativeId: rows[0]?.id ?? null });
  } catch (e) {
    console.error("[initiatives check-user]", e);
    res.json({ hasSubmission: false });
  }
});

router.get("/initiatives", requireRole("super_admin", "admin", "evaluator"), async (_req, res) => {
  try {
    const rows = await db
      .select({
        initiatives: initiativesTable,
        user: USER_COLS,
      })
      .from(initiativesTable)
      .leftJoin(usersTable, eq(initiativesTable.userId, usersTable.id))
      .orderBy(desc(initiativesTable.createdAt));

    res.json(rows.map(r => {
      const u = r.user?.id ? (r.user as PartialUser) : null;
      return initiativeRow(r.initiatives, u);
    }));
  } catch (e) {
    console.error("[initiatives GET]", e);
    res.status(500).json({ error: "Failed to fetch initiatives" });
  }
});

router.post("/initiatives", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  if (!body || typeof body !== "object") {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const rawUserId         = typeof body.userId            === "number" ? body.userId : null;
  const name              = typeof body.name              === "string" ? body.name.trim()        : "";
  const description       = typeof body.description       === "string" ? body.description.trim() : "";
  const category          = typeof body.category          === "string" && body.category.trim() ? body.category.trim() : "other";
  const audience          = typeof body.audience          === "string" ? body.audience          : "";
  const budget            = typeof body.budget            === "string" ? body.budget            : "";
  const teamSize          = typeof body.teamSize          === "string" ? body.teamSize          : "";
  const submitterName     = typeof body.submitterName     === "string" ? body.submitterName     : "";
  const submitterPhone    = typeof body.submitterPhone    === "string" ? body.submitterPhone    : "";
  const submitterStudentId = typeof body.submitterStudentId === "string" ? body.submitterStudentId : "";
  const answers           = typeof body.answers           === "string" ? body.answers           :
                            body.answers ? JSON.stringify(body.answers) : "{}";
  const fileUrl           = typeof body.fileUrl           === "string" && body.fileUrl ? body.fileUrl : null;

  try {
    let verifiedUser: PartialUser | null = null;
    if (rawUserId) {
      const userRows = await db.select(USER_COLS).from(usersTable).where(eq(usersTable.id, rawUserId));
      verifiedUser = userRows[0] ?? null;
    }
    const userId = verifiedUser?.id ?? null;

    const [inserted] = await db
      .insert(initiativesTable)
      .values({ userId, name, description, category, status: "مقترحة", audience, budget, teamSize, submitterName, submitterPhone, submitterStudentId, answers, fileUrl })
      .returning();

    res.status(201).json(initiativeRow(inserted, verifiedUser));
  } catch (e) {
    console.error("[initiatives POST]", e);
    res.status(500).json({ error: "Failed to create initiative" });
  }
});

router.get("/initiatives/user/:userId", async (req, res) => {
  const userId = Number(req.params.userId);
  if (!Number.isInteger(userId) || userId <= 0) {
    res.status(400).json({ error: "Invalid userId" });
    return;
  }
  // Optional auth: if a valid token is present, enforce ownership.
  // If the token is absent or expired (e.g. after a server restart) we fall
  // through and still return the row so the page doesn't go blank.
  const rawToken = req.headers["x-user-token"];
  const session = lookupUserSession(rawToken);
  if (session && session.userId !== userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  try {
    const rows = await db
      .select({ initiatives: initiativesTable, user: USER_COLS })
      .from(initiativesTable)
      .leftJoin(usersTable, eq(initiativesTable.userId, usersTable.id))
      .where(eq(initiativesTable.userId, userId))
      .limit(1);
    if (rows.length === 0) { res.json(null); return; }
    const r = rows[0];
    const u = r.user?.id ? (r.user as PartialUser) : null;
    res.json(initiativeRow(r.initiatives, u));
  } catch (e) {
    console.error("[initiatives user GET]", e);
    res.status(500).json({ error: "Failed to fetch initiative" });
  }
});

router.patch("/initiatives/:id", requireUserAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid initiative id" });
    return;
  }
  const session = (req as Request & { userSession?: UserSession }).userSession!;
  try {
    const existing = await db.select().from(initiativesTable).where(eq(initiativesTable.id, id)).limit(1);
    if (existing.length === 0) { res.status(404).json({ error: "Initiative not found" }); return; }
    const initiative = existing[0];
    if (initiative.userId !== session.userId) {
      res.status(403).json({ error: "Forbidden: not the owner" });
      return;
    }
    if (initiative.status !== "مقترحة") {
      res.status(409).json({ error: "Cannot edit: initiative has moved past submitted status", status: initiative.status });
      return;
    }
    const body = req.body as Record<string, unknown>;
    const updates: Partial<typeof initiativesTable.$inferInsert> = {};
    if ("name"        in body && typeof body.name        === "string") updates.name        = body.name;
    if ("description" in body && typeof body.description === "string") updates.description = body.description;
    if ("category"    in body && typeof body.category    === "string") updates.category    = body.category;
    if ("answers"     in body && typeof body.answers     === "string") updates.answers     = body.answers;
    if ("teamSize"    in body && typeof body.teamSize    === "string") updates.teamSize    = body.teamSize;
    if ("budget"      in body && typeof body.budget      === "string") updates.budget      = body.budget;
    if ("fileUrl"     in body && typeof body.fileUrl     === "string") updates.fileUrl     = body.fileUrl;

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: "No valid fields to update" });
      return;
    }
    const [updated] = await db.update(initiativesTable).set(updates).where(eq(initiativesTable.id, id)).returning();
    let user: PartialUser | null = null;
    if (updated.userId) {
      const uRows = await db.select(USER_COLS).from(usersTable).where(eq(usersTable.id, updated.userId));
      user = uRows[0] ?? null;
    }
    res.json(initiativeRow(updated, user));
  } catch (e) {
    console.error("[initiatives PATCH user]", e);
    res.status(500).json({ error: "Failed to update initiative" });
  }
});

router.patch("/admin/initiatives/:id", requireRole("super_admin", "admin"), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid initiative id" });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const updates: Partial<typeof initiativesTable.$inferInsert> = {};

  if ("name"        in body && typeof body.name        === "string") updates.name        = body.name;
  if ("description" in body && typeof body.description === "string") updates.description = body.description;
  if ("category"    in body && typeof body.category    === "string") updates.category    = body.category;
  if ("status"      in body && typeof body.status      === "string") updates.status      = body.status;
  if ("audience"    in body && typeof body.audience    === "string") updates.audience    = body.audience;
  if ("budget"      in body && typeof body.budget      === "string") updates.budget      = body.budget;
  if ("teamSize"    in body && typeof body.teamSize    === "string") updates.teamSize    = body.teamSize;
  if ("answers"     in body && typeof body.answers     === "string") updates.answers     = body.answers;

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "No valid fields to update" });
    return;
  }
  try {
    const existing = await db.select().from(initiativesTable).where(eq(initiativesTable.id, id)).limit(1);
    if (existing.length === 0) { res.status(404).json({ error: "Initiative not found" }); return; }
    const current = existing[0];

    // Rejection is always allowed — even from "Accepted" — because it is a
    // destructive action that removes the initiative entirely (cascade deletes
    // any dashboard and its children) and clears the user's draft so they can
    // re-submit. Handled before the immutability check below for that reason.
    if (updates.status === "مرفوضة") {
      const ownerId = current.userId;
      await db.transaction(async (tx) => {
        await tx.delete(initiativesTable).where(eq(initiativesTable.id, id));
        if (ownerId != null) {
          await tx.delete(initiativeDraftsTable).where(eq(initiativeDraftsTable.userId, ownerId));
        }
      });
      res.json({ ok: true, deleted: true, id });
      return;
    }

    // Once an initiative is accepted, its status is fixed against any other
    // change. Prevents the Initiative Dashboard from "un-accepting" it.
    if (current.status === "مقبولة" && typeof updates.status === "string" && updates.status !== "مقبولة") {
      res.status(409).json({ error: "Cannot change status: initiative is already accepted." });
      return;
    }

    const [updated] = await db
      .update(initiativesTable)
      .set(updates)
      .where(eq(initiativesTable.id, id))
      .returning();
    if (!updated) { res.status(404).json({ error: "Initiative not found" }); return; }

    let user: PartialUser | null = null;
    if (updated.userId) {
      const rows = await db.select(USER_COLS).from(usersTable).where(eq(usersTable.id, updated.userId));
      user = rows[0] ?? null;
    }
    res.json(initiativeRow(updated, user));
  } catch (e) {
    console.error("[initiatives PATCH]", e);
    res.status(500).json({ error: "Failed to update initiative" });
  }
});

router.delete("/admin/initiatives/:id", requireRole("super_admin", "admin"), async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid initiative id" });
    return;
  }
  try {
    // Capture owner before delete so we can also clear their draft. The
    // initiatives → initiative_dashboards → all children chain is wired with
    // ON DELETE CASCADE, so this single delete cleans up every linked record.
    const existing = await db
      .select({ userId: initiativesTable.userId })
      .from(initiativesTable)
      .where(eq(initiativesTable.id, id))
      .limit(1);
    if (existing.length === 0) { res.status(404).json({ error: "Initiative not found" }); return; }
    const ownerId = existing[0].userId;

    // Atomic: delete the initiative (cascading to dashboards + children) and
    // any leftover draft for the same user so /submit lets them start fresh
    // and the navbar status flips back to "Not Applied".
    await db.transaction(async (tx) => {
      await tx.delete(initiativesTable).where(eq(initiativesTable.id, id));
      if (ownerId != null) {
        await tx.delete(initiativeDraftsTable).where(eq(initiativeDraftsTable.userId, ownerId));
      }
    });
    res.json({ ok: true, id });
  } catch (e) {
    console.error("[initiatives DELETE]", e);
    res.status(500).json({ error: "Failed to delete initiative" });
  }
});

export default router;

