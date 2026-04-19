import { Router, type IRouter } from "express";
import { db, evaluationsTable, initiativesTable, usersTable } from "@workspace/db";
import { eq, and, desc, sql, avg, count, countDistinct } from "drizzle-orm";
import { requireRole } from "./adminAuth";

const router: IRouter = Router();

router.post("/evaluations", requireRole("super_admin", "admin", "evaluator"), async (req, res) => {
  const body = req.body as Record<string, unknown>;
  const initiativeId = typeof body.initiativeId === "number" ? body.initiativeId : parseInt(String(body.initiativeId ?? ""), 10);
  const questionKey  = typeof body.questionKey === "string" ? body.questionKey.trim() : "";
  const score        = typeof body.score === "number" ? body.score : parseInt(String(body.score ?? ""), 10);
  const comment      = typeof body.comment === "string" ? body.comment : "";
  const evaluatorId  = req.adminUser!.userId;

  if (!Number.isInteger(initiativeId) || initiativeId <= 0) {
    res.status(400).json({ error: "Invalid initiativeId" });
    return;
  }
  if (!questionKey) {
    res.status(400).json({ error: "questionKey is required" });
    return;
  }
  if (!Number.isInteger(score) || score < 1 || score > 10) {
    res.status(400).json({ error: "score must be 1-10" });
    return;
  }

  try {
    const initiative = await db
      .select({ id: initiativesTable.id })
      .from(initiativesTable)
      .where(eq(initiativesTable.id, initiativeId))
      .limit(1);
    if (initiative.length === 0) {
      res.status(404).json({ error: "Initiative not found" });
      return;
    }

    const existing = await db
      .select({ id: evaluationsTable.id })
      .from(evaluationsTable)
      .where(
        and(
          eq(evaluationsTable.initiativeId, initiativeId),
          eq(evaluationsTable.evaluatorId, evaluatorId),
          eq(evaluationsTable.questionKey, questionKey),
        ),
      )
      .limit(1);

    let result;
    if (existing.length > 0) {
      const [updated] = await db
        .update(evaluationsTable)
        .set({ score, comment })
        .where(eq(evaluationsTable.id, existing[0].id))
        .returning();
      result = updated;
    } else {
      const [inserted] = await db
        .insert(evaluationsTable)
        .values({ initiativeId, evaluatorId, questionKey, score, comment })
        .returning();
      result = inserted;
    }

    res.json(result);
  } catch (e) {
    console.error("[evaluations POST]", e);
    res.status(500).json({ error: "Failed to save evaluation" });
  }
});

router.get("/evaluations/:initiativeId", requireRole("super_admin", "admin", "evaluator"), async (req, res) => {
  const initiativeId = parseInt(String(req.params.initiativeId), 10);
  if (!Number.isInteger(initiativeId) || initiativeId <= 0) {
    res.status(400).json({ error: "Invalid initiativeId" });
    return;
  }

  const session = req.adminUser!;
  const isAdmin  = session.role === "super_admin" || session.role === "admin";

  try {
    let rows;
    if (isAdmin) {
      rows = await db
        .select({
          id: evaluationsTable.id,
          initiativeId: evaluationsTable.initiativeId,
          evaluatorId: evaluationsTable.evaluatorId,
          evaluatorFirstName: usersTable.firstName,
          evaluatorLastName: usersTable.lastName,
          questionKey: evaluationsTable.questionKey,
          score: evaluationsTable.score,
          comment: evaluationsTable.comment,
          createdAt: evaluationsTable.createdAt,
        })
        .from(evaluationsTable)
        .leftJoin(usersTable, eq(evaluationsTable.evaluatorId, usersTable.id))
        .where(eq(evaluationsTable.initiativeId, initiativeId))
        .orderBy(desc(evaluationsTable.createdAt));
    } else {
      rows = await db
        .select({
          id: evaluationsTable.id,
          initiativeId: evaluationsTable.initiativeId,
          evaluatorId: evaluationsTable.evaluatorId,
          evaluatorFirstName: usersTable.firstName,
          evaluatorLastName: usersTable.lastName,
          questionKey: evaluationsTable.questionKey,
          score: evaluationsTable.score,
          comment: evaluationsTable.comment,
          createdAt: evaluationsTable.createdAt,
        })
        .from(evaluationsTable)
        .leftJoin(usersTable, eq(evaluationsTable.evaluatorId, usersTable.id))
        .where(
          and(
            eq(evaluationsTable.initiativeId, initiativeId),
            eq(evaluationsTable.evaluatorId, session.userId),
          ),
        )
        .orderBy(desc(evaluationsTable.createdAt));
    }

    res.json(rows.map(r => ({
      ...r,
      createdAt: r.createdAt ? r.createdAt.toISOString() : null,
    })));
  } catch (e) {
    console.error("[evaluations GET]", e);
    res.status(500).json({ error: "Failed to fetch evaluations" });
  }
});

router.get("/admin/stats", requireRole("super_admin", "admin"), async (_req, res) => {
  try {
    const initiatives = await db.select({
      id: initiativesTable.id,
      status: initiativesTable.status,
    }).from(initiativesTable);

    const total = initiatives.length;
    const byStatus: Record<string, number> = {};
    for (const i of initiatives) {
      byStatus[i.status] = (byStatus[i.status] ?? 0) + 1;
    }

    const evaluatorRows = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.role, "evaluator"));
    const evaluatorCount = evaluatorRows.length;

    const evaluatedIds = await db
      .selectDistinct({ initiativeId: evaluationsTable.initiativeId })
      .from(evaluationsTable);
    const evaluatedCount = evaluatedIds.length;
    const remaining = Math.max(0, total - evaluatedCount);

    res.json({
      total,
      byStatus,
      evaluatorCount,
      evaluatedCount,
      remaining,
    });
  } catch (e) {
    console.error("[admin stats]", e);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

router.get("/admin/initiative-scores", requireRole("super_admin", "admin"), async (_req, res) => {
  try {
    const rows = await db
      .select({
        initiativeId: evaluationsTable.initiativeId,
        avgScore: avg(evaluationsTable.score),
        evalCount: countDistinct(evaluationsTable.evaluatorId),
      })
      .from(evaluationsTable)
      .groupBy(evaluationsTable.initiativeId);

    const result: Record<number, { avgScore: number | null; evalCount: number }> = {};
    for (const r of rows) {
      result[r.initiativeId] = {
        avgScore: r.avgScore !== null ? Math.round(Number(r.avgScore) * 10) / 10 : null,
        evalCount: Number(r.evalCount),
      };
    }
    res.json(result);
  } catch (e) {
    console.error("[admin initiative-scores]", e);
    res.status(500).json({ error: "Failed to fetch initiative scores" });
  }
});

export default router;
