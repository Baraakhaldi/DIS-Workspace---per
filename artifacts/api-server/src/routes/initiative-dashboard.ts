import { Router, type IRouter, type Request, type Response } from "express";
import { db, initiativeDashboardsTable, initiativeLogsTable, initiativeMembersTable, initiativesTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { requireUserAuth, lookupUserSession } from "./users";

const router: IRouter = Router();

interface UserSession {
  userId: number;
  email: string;
}

type AuthedRequest = Request & { userSession?: UserSession };

function makeSlug(name: string, id: number): string {
  const arabicMap: Record<string, string> = {
    "ا": "a", "أ": "a", "إ": "a", "آ": "i", "ب": "b", "ت": "t", "ث": "th",
    "ج": "j", "ح": "h", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z",
    "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a",
    "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n",
    "ه": "h", "و": "w", "ي": "y", "ى": "a", "ة": "h", "ء": "", "ئ": "y",
    "ؤ": "w", "لا": "la",
  };

  let result = name
    .split("")
    .map(ch => arabicMap[ch] ?? ch)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  if (!result) result = "initiative";
  return `${result}-${id}`;
}

function dashboardRow(d: typeof initiativeDashboardsTable.$inferSelect) {
  return {
    id: d.id,
    initiativeId: d.initiativeId,
    slug: d.slug,
    type: d.type,
    tracks: (() => {
      try { return JSON.parse(d.tracks) as string[]; } catch { return []; }
    })(),
    setupComplete: d.setupComplete,
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/initiative-dashboard/by-slug/:slug", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const session = lookupUserSession(token);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const slug = String(req.params.slug ?? "");
  try {
    const rows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.slug, slug)).limit(1);
    const dashboard = rows[0];
    if (!dashboard) {
      res.status(404).json({ error: "Dashboard not found" });
      return;
    }

    const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashboard.initiativeId)).limit(1);
    const isSubmitter = initiative[0]?.userId === session.userId;

    let userRole: string = isSubmitter ? "submitter" : "member";

    if (!isSubmitter) {
      const memberRows = await db.select().from(initiativeMembersTable).where(
        and(eq(initiativeMembersTable.dashboardId, dashboard.id), eq(initiativeMembersTable.userId, session.userId))
      ).limit(1);
      if (memberRows.length === 0) {
        res.status(403).json({ error: "Forbidden" });
        return;
      }
      userRole = memberRows[0].role ?? "member";
    }

    res.json({
      ...dashboardRow(dashboard),
      initiativeName: initiative[0]?.name ?? "",
      userRole,
    });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard GET by-slug]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/setup", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const { initiativeId, type, tracks } = (req.body ?? {}) as { initiativeId?: unknown; type?: unknown; tracks?: unknown };

  if (!initiativeId || typeof initiativeId !== "number") {
    res.status(400).json({ error: "initiativeId required" });
    return;
  }
  if (typeof type !== "string" || !type.trim()) {
    res.status(400).json({ error: "type required" });
    return;
  }
  if (!Array.isArray(tracks) || tracks.length === 0) {
    res.status(400).json({ error: "At least one track required" });
    return;
  }

  try {
    const initiativeRows = await db.select().from(initiativesTable).where(eq(initiativesTable.id, initiativeId)).limit(1);
    const initiative = initiativeRows[0];
    if (!initiative) {
      res.status(404).json({ error: "Initiative not found" });
      return;
    }
    if (initiative.userId !== session.userId) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    if (initiative.status !== "مقبولة") {
      res.status(403).json({ error: "Dashboard is only available for accepted initiatives" });
      return;
    }

    const existing = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.initiativeId, initiativeId)).limit(1);
    let dashboard = existing[0];

    const slug = makeSlug(initiative.name, initiativeId);

    if (dashboard) {
      const [updated] = await db
        .update(initiativeDashboardsTable)
        .set({ type: type.trim(), tracks: JSON.stringify(tracks), setupComplete: true })
        .where(eq(initiativeDashboardsTable.id, dashboard.id))
        .returning();
      dashboard = updated;
    } else {
      const [created] = await db
        .insert(initiativeDashboardsTable)
        .values({ initiativeId, slug, type: type.trim(), tracks: JSON.stringify(tracks), setupComplete: true })
        .returning();
      dashboard = created;

      await db.insert(initiativeMembersTable).values({ dashboardId: dashboard.id, userId: session.userId, role: "leader" });
    }

    await db.insert(initiativeLogsTable).values({
      dashboardId: dashboard.id,
      actorUserId: session.userId,
      action: "setup_complete",
      detail: JSON.stringify({ type: type.trim(), tracks }),
    });

    res.json(dashboardRow(dashboard));
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard POST setup]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/my", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  try {
    const memberRows = await db.select({ dashboardId: initiativeMembersTable.dashboardId, role: initiativeMembersTable.role })
      .from(initiativeMembersTable)
      .where(eq(initiativeMembersTable.userId, session.userId));

    if (memberRows.length === 0) {
      res.json([]);
      return;
    }

    const dashboardIds = memberRows.map(r => r.dashboardId);
    const dashboards = await db.select().from(initiativeDashboardsTable).where(inArray(initiativeDashboardsTable.id, dashboardIds));
    const initiativeIds = dashboards.map(d => d.initiativeId);
    const initiatives = initiativeIds.length > 0
      ? await db.select({ id: initiativesTable.id, name: initiativesTable.name }).from(initiativesTable).where(inArray(initiativesTable.id, initiativeIds))
      : [];

    const dashMap = new Map(dashboards.map(d => [d.id, d]));
    const initMap = new Map(initiatives.map(i => [i.id, i]));

    const results = memberRows
      .map(mr => {
        const d = dashMap.get(mr.dashboardId);
        if (!d) return null;
        return { slug: d.slug, initiativeName: initMap.get(d.initiativeId)?.name ?? "", role: mr.role };
      })
      .filter(Boolean) as Array<{ slug: string; initiativeName: string; role: string }>;

    res.json(results);
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard GET my]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/slug-for/:initiativeId", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const session = lookupUserSession(token);
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const initiativeId = Number(req.params.initiativeId);
  if (!Number.isInteger(initiativeId) || initiativeId <= 0) {
    res.status(400).json({ error: "Invalid initiativeId" });
    return;
  }

  try {
    const initiativeRows = await db.select().from(initiativesTable).where(eq(initiativesTable.id, initiativeId)).limit(1);
    const initiative = initiativeRows[0];
    if (!initiative || initiative.userId !== session.userId) {
      res.status(403).json({ error: "Forbidden" });
      return;
    }
    if (initiative.status !== "مقبولة") {
      res.status(403).json({ error: "Dashboard is only available for accepted initiatives" });
      return;
    }

    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.initiativeId, initiativeId)).limit(1);
    const dashboard = dashRows[0];

    if (dashboard) {
      res.json({ slug: dashboard.slug, setupComplete: dashboard.setupComplete });
      return;
    }

    const slug = makeSlug(initiative.name, initiativeId);
    const [created] = await db
      .insert(initiativeDashboardsTable)
      .values({ initiativeId, slug, type: "", tracks: "[]", setupComplete: false })
      .returning();

    await db.insert(initiativeMembersTable).values({ dashboardId: created.id, userId: session.userId, role: "leader" });

    res.json({ slug: created.slug, setupComplete: false });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard GET slug-for]");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
