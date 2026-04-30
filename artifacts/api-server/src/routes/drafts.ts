import { Router, type IRouter, type Request } from "express";
import { db, initiativeDraftsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireUserAuth } from "./users";

type AuthRequest = Request & { userSession?: { userId: number; email: string } };

const router: IRouter = Router();

router.get("/drafts", requireUserAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).userSession!;
  try {
    const rows = await db
      .select()
      .from(initiativeDraftsTable)
      .where(eq(initiativeDraftsTable.userId, userId))
      .limit(1);
    if (rows.length === 0) {
      res.json({ draft: null });
      return;
    }
    res.json({ draft: { answers: rows[0].answers, updatedAt: rows[0].updatedAt.toISOString() } });
  } catch (e) {
    req.log?.error({ err: e }, "[drafts] GET failed");
    res.status(500).json({ error: "Failed to load draft" });
  }
});

router.put("/drafts", requireUserAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).userSession!;
  const { answers } = (req.body ?? {}) as { answers?: string };
  if (typeof answers !== "string") {
    res.status(400).json({ error: "answers must be a string" });
    return;
  }
  try {
    const existing = await db
      .select({ id: initiativeDraftsTable.id })
      .from(initiativeDraftsTable)
      .where(eq(initiativeDraftsTable.userId, userId))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(initiativeDraftsTable)
        .set({ answers, updatedAt: new Date() })
        .where(eq(initiativeDraftsTable.userId, userId));
    } else {
      const userRows = await db
        .select({ id: usersTable.id })
        .from(usersTable)
        .where(eq(usersTable.id, userId))
        .limit(1);
      if (userRows.length === 0) {
        res.status(404).json({ error: "User not found" });
        return;
      }
      await db.insert(initiativeDraftsTable).values({ userId, answers });
    }

    res.json({ ok: true });
  } catch (e) {
    req.log?.error({ err: e }, "[drafts] PUT failed");
    res.status(500).json({ error: "Failed to save draft" });
  }
});

router.delete("/drafts", requireUserAuth, async (req, res) => {
  const { userId } = (req as AuthRequest).userSession!;
  try {
    await db
      .delete(initiativeDraftsTable)
      .where(eq(initiativeDraftsTable.userId, userId));
    res.json({ ok: true });
  } catch (e) {
    req.log?.error({ err: e }, "[drafts] DELETE failed");
    res.status(500).json({ error: "Failed to delete draft" });
  }
});

export default router;
