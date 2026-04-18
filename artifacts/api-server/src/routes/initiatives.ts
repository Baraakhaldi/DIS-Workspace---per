import { Router, type IRouter } from "express";
import { db, initiativesTable } from "@workspace/db";
import { desc, eq } from "drizzle-orm";
import { requireAdminAuth } from "./adminAuth";

const router: IRouter = Router();

function initiativeRow(r: typeof initiativesTable.$inferSelect) {
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    category: r.category,
    status: r.status,
    audience: r.audience,
    budget: r.budget,
    teamSize: r.teamSize,
    submitterName: r.submitterName,
    submitterPhone: r.submitterPhone,
    submitterStudentId: r.submitterStudentId,
    answers: r.answers,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/initiatives", async (_req, res) => {
  try {
    const rows = await db.select().from(initiativesTable).orderBy(desc(initiativesTable.createdAt));
    res.json(rows.map(initiativeRow));
  } catch {
    res.status(500).json({ error: "Failed to fetch initiatives" });
  }
});

router.post("/initiatives", async (req, res) => {
  const body = req.body as Record<string, unknown>;
  if (!body || typeof body !== "object") {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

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

  try {
    const [inserted] = await db
      .insert(initiativesTable)
      .values({ name, description, category, status: "مقترحة", audience, budget, teamSize, submitterName, submitterPhone, submitterStudentId, answers })
      .returning();
    res.status(201).json(initiativeRow(inserted));
  } catch {
    res.status(500).json({ error: "Failed to create initiative" });
  }
});

router.patch("/admin/initiatives/:id", requireAdminAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid initiative id" });
    return;
  }
  const body = req.body as Record<string, unknown>;
  const updates: Partial<typeof initiativesTable.$inferInsert> = {};

  if ("name"               in body && typeof body.name               === "string") updates.name               = body.name;
  if ("description"        in body && typeof body.description        === "string") updates.description        = body.description;
  if ("category"           in body && typeof body.category           === "string") updates.category           = body.category;
  if ("status"             in body && typeof body.status             === "string") updates.status             = body.status;
  if ("audience"           in body && typeof body.audience           === "string") updates.audience           = body.audience;
  if ("budget"             in body && typeof body.budget             === "string") updates.budget             = body.budget;
  if ("teamSize"           in body && typeof body.teamSize           === "string") updates.teamSize           = body.teamSize;
  if ("submitterName"      in body && typeof body.submitterName      === "string") updates.submitterName      = body.submitterName;
  if ("submitterPhone"     in body && typeof body.submitterPhone     === "string") updates.submitterPhone     = body.submitterPhone;
  if ("submitterStudentId" in body && typeof body.submitterStudentId === "string") updates.submitterStudentId = body.submitterStudentId;
  if ("answers"            in body && typeof body.answers            === "string") updates.answers            = body.answers;

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "No valid fields to update" });
    return;
  }
  try {
    const [updated] = await db.update(initiativesTable).set(updates).where(eq(initiativesTable.id, id)).returning();
    if (!updated) { res.status(404).json({ error: "Initiative not found" }); return; }
    res.json(initiativeRow(updated));
  } catch {
    res.status(500).json({ error: "Failed to update initiative" });
  }
});

export default router;
