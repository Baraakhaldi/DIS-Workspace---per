import { Router, type IRouter, type Request, type Response } from "express";
import {
  db,
  initiativeDashboardsTable,
  initiativeLogsTable,
  initiativeMembersTable,
  initiativesTable,
  initiativePhasesTable,
  initiativeTasksTable,
  initiativeFinanceEntriesTable,
} from "@workspace/db";
import { eq, and, inArray, asc } from "drizzle-orm";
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

async function getDashboardMembership(dashboardId: number, userId: number) {
  const rows = await db.select().from(initiativeMembersTable).where(
    and(eq(initiativeMembersTable.dashboardId, dashboardId), eq(initiativeMembersTable.userId, userId))
  ).limit(1);
  return rows[0] ?? null;
}

async function seedPlaceholderData(dashboardId: number) {
  const existing = await db.select({ id: initiativePhasesTable.id })
    .from(initiativePhasesTable)
    .where(and(eq(initiativePhasesTable.dashboardId, dashboardId), eq(initiativePhasesTable.isPlaceholder, true)))
    .limit(1);
  if (existing.length > 0) return;

  const phases = [
    { name: "التخطيط", nameEn: "Planning", startDate: "2025-02-01", endDate: "2025-02-28", status: "completed", order: 1 },
    { name: "التحضير", nameEn: "Preparation", startDate: "2025-03-01", endDate: "2025-03-31", status: "active", order: 2 },
    { name: "التنفيذ", nameEn: "Execution", startDate: "2025-04-01", endDate: "2025-04-30", status: "upcoming", order: 3 },
    { name: "ما بعد الفعالية", nameEn: "Post-Event", startDate: "2025-05-01", endDate: "2025-05-15", status: "upcoming", order: 4 },
  ];

  for (const phase of phases) {
    const [insertedPhase] = await db.insert(initiativePhasesTable).values({
      dashboardId,
      name: phase.name,
      nameEn: phase.nameEn,
      startDate: phase.startDate,
      endDate: phase.endDate,
      status: phase.status,
      order: phase.order,
      isPlaceholder: true,
    }).returning();

    const taskSets: Array<{ title: string; titleEn: string; status: string; assigneeName: string; trackKey: string; dueDate: string }[]> = [
      [
        { title: "تحديد أهداف المبادرة", titleEn: "Define initiative objectives", status: "done", assigneeName: "قائد المبادرة", trackKey: "operations", dueDate: "2025-02-10" },
        { title: "إعداد الميزانية الأولية", titleEn: "Prepare initial budget", status: "done", assigneeName: "قائد المالية", trackKey: "finance", dueDate: "2025-02-20" },
        { title: "تحديد المسارات والفرق", titleEn: "Define tracks and teams", status: "done", assigneeName: "قائد المبادرة", trackKey: "operations", dueDate: "2025-02-28" },
      ],
      [
        { title: "إعداد خطة التسويق", titleEn: "Prepare marketing plan", status: "done", assigneeName: "قائد التسويق", trackKey: "marketing", dueDate: "2025-03-10" },
        { title: "حجز قاعة الفعالية", titleEn: "Book event venue", status: "in-progress", assigneeName: "قائد اللوجستيات", trackKey: "logistics", dueDate: "2025-03-20" },
        { title: "إطلاق منصة التسجيل", titleEn: "Launch registration platform", status: "pending", assigneeName: "قائد التقنية", trackKey: "tech", dueDate: "2025-03-31" },
      ],
      [
        { title: "إدارة يوم الفعالية", titleEn: "Manage event day", status: "pending", assigneeName: "قائد العمليات", trackKey: "operations", dueDate: "2025-04-15" },
        { title: "تنسيق البث المباشر", titleEn: "Coordinate live streaming", status: "pending", assigneeName: "قائد الإعلام", trackKey: "media", dueDate: "2025-04-15" },
        { title: "استقبال الحضور", titleEn: "Receive attendees", status: "pending", assigneeName: "قائد المتطوعين", trackKey: "volunteer_management", dueDate: "2025-04-15" },
      ],
      [
        { title: "إعداد تقرير ختامي", titleEn: "Prepare final report", status: "pending", assigneeName: "قائد المبادرة", trackKey: "operations", dueDate: "2025-05-10" },
        { title: "تقييم أداء الفريق", titleEn: "Evaluate team performance", status: "pending", assigneeName: "قائد المبادرة", trackKey: "operations", dueDate: "2025-05-12" },
      ],
    ];

    const tasksForPhase = taskSets[phase.order - 1] ?? [];
    for (const task of tasksForPhase) {
      await db.insert(initiativeTasksTable).values({
        phaseId: insertedPhase.id,
        dashboardId,
        title: task.title,
        titleEn: task.titleEn,
        status: task.status,
        assigneeName: task.assigneeName,
        trackKey: task.trackKey,
        dueDate: task.dueDate,
        isPlaceholder: true,
      });
    }
  }

  const financeEntries = [
    { itemName: "إيجار قاعة الفعالية", category: "logistics", quantity: "1", estimatedCost: "5000", actualCost: "5000", paymentType: "university", paid: true, paidBy: "إدارة الجامعة", approvalStatus: "approved" },
    { itemName: "تصميم المطبوعات والهوية البصرية", category: "marketing", quantity: "1", estimatedCost: "2000", actualCost: null, paymentType: "custody", paid: false, paidBy: null, approvalStatus: "approved" },
    { itemName: "معدات الصوت والإضاءة", category: "logistics", quantity: "1", estimatedCost: "3500", actualCost: null, paymentType: "direct", paid: false, paidBy: null, approvalStatus: "pending" },
    { itemName: "ضيافة المشاركين", category: "operations", quantity: "200", estimatedCost: "4000", actualCost: null, paymentType: "custody", paid: false, paidBy: null, approvalStatus: "pending" },
    { itemName: "جوائز المسابقات", category: "sponsorship", quantity: "5", estimatedCost: "1500", actualCost: null, paymentType: "direct", paid: false, paidBy: null, approvalStatus: "rejected", rejectionReason: "يرجى الحصول على موافقة إضافية من الإدارة" },
  ];

  for (const entry of financeEntries) {
    await db.insert(initiativeFinanceEntriesTable).values({
      dashboardId,
      itemName: entry.itemName,
      category: entry.category,
      quantity: entry.quantity,
      estimatedCost: entry.estimatedCost,
      actualCost: entry.actualCost ?? undefined,
      paymentType: entry.paymentType,
      paid: entry.paid,
      paidBy: entry.paidBy ?? undefined,
      approvalStatus: entry.approvalStatus,
      rejectionReason: (entry as { rejectionReason?: string }).rejectionReason ?? undefined,
      isPlaceholder: true,
    });
  }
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

    const memberRows = await db.select().from(initiativeMembersTable).where(
      and(eq(initiativeMembersTable.dashboardId, dashboard.id), eq(initiativeMembersTable.userId, session.userId))
    ).limit(1);

    let userRole: string;
    if (memberRows.length > 0) {
      userRole = memberRows[0].role ?? "member";
    } else if (isSubmitter) {
      userRole = "submitter";
    } else {
      res.status(403).json({ error: "Forbidden" });
      return;
    }

    res.json({
      ...dashboardRow(dashboard),
      initiativeName: initiative[0]?.name ?? "",
      initiativeBudget: initiative[0]?.budget ?? "",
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

    await seedPlaceholderData(dashboard.id);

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

router.get("/initiative-dashboard/:dashboardId/phases", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const session = lookupUserSession(token);
  if (!session) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
    const isSubmitter = initiative[0]?.userId === session.userId;
    if (!isSubmitter) {
      const member = await getDashboardMembership(dashboardId, session.userId);
      if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
    }

    const phases = await db.select().from(initiativePhasesTable)
      .where(eq(initiativePhasesTable.dashboardId, dashboardId))
      .orderBy(asc(initiativePhasesTable.order));

    const tasks = await db.select().from(initiativeTasksTable)
      .where(eq(initiativeTasksTable.dashboardId, dashboardId));

    const financeEntries = await db.select({ id: initiativeFinanceEntriesTable.id, itemName: initiativeFinanceEntriesTable.itemName })
      .from(initiativeFinanceEntriesTable)
      .where(eq(initiativeFinanceEntriesTable.dashboardId, dashboardId));

    const financeMap = new Map(financeEntries.map(e => [e.id, e.itemName]));

    const result = phases.map(phase => ({
      ...phase,
      createdAt: phase.createdAt.toISOString(),
      tasks: tasks
        .filter(t => t.phaseId === phase.id)
        .map(t => ({
          ...t,
          createdAt: t.createdAt.toISOString(),
          financeItemName: t.financeEntryId ? (financeMap.get(t.financeEntryId) ?? null) : null,
        })),
    }));

    res.json(result);
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard GET phases]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/:dashboardId/phases", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member) {
      const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
      const initiative = dashRows[0] ? await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1) : [];
      if (!initiative[0] || initiative[0].userId !== session.userId) { res.status(403).json({ error: "Forbidden" }); return; }
    } else if (member.role !== "leader") {
      res.status(403).json({ error: "Only leaders can add phases" });
      return;
    }

    const { name, nameEn, startDate, endDate, status, trackKey, order } = (req.body ?? {}) as Record<string, unknown>;
    if (!name || typeof name !== "string") { res.status(400).json({ error: "name required" }); return; }

    const existingPhases = await db.select({ id: initiativePhasesTable.id }).from(initiativePhasesTable).where(eq(initiativePhasesTable.dashboardId, dashboardId));
    const [inserted] = await db.insert(initiativePhasesTable).values({
      dashboardId,
      name: String(name),
      nameEn: typeof nameEn === "string" ? nameEn : "",
      startDate: typeof startDate === "string" ? startDate : "",
      endDate: typeof endDate === "string" ? endDate : "",
      status: typeof status === "string" ? status : "upcoming",
      trackKey: typeof trackKey === "string" ? trackKey : undefined,
      order: typeof order === "number" ? order : existingPhases.length + 1,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session.userId,
      action: "phase_created",
      detail: JSON.stringify({ phaseId: inserted.id, name }),
    });

    res.json({ ...inserted, createdAt: inserted.createdAt.toISOString(), tasks: [] });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard POST phases]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/phases/:phaseId", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);
  const phaseId = Number(req.params.phaseId);

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member || member.role !== "leader") { res.status(403).json({ error: "Only leaders can update phases" }); return; }

    const { name, nameEn, startDate, endDate, status, trackKey, order } = (req.body ?? {}) as Record<string, unknown>;
    const updateData: Partial<typeof initiativePhasesTable.$inferInsert> = {};
    if (typeof name === "string") updateData.name = name;
    if (typeof nameEn === "string") updateData.nameEn = nameEn;
    if (typeof startDate === "string") updateData.startDate = startDate;
    if (typeof endDate === "string") updateData.endDate = endDate;
    if (typeof status === "string") updateData.status = status;
    if (typeof trackKey === "string") updateData.trackKey = trackKey;
    if (typeof order === "number") updateData.order = order;

    const [updated] = await db.update(initiativePhasesTable)
      .set(updateData)
      .where(and(eq(initiativePhasesTable.id, phaseId), eq(initiativePhasesTable.dashboardId, dashboardId)))
      .returning();

    if (!updated) { res.status(404).json({ error: "Phase not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session.userId,
      action: "phase_updated",
      detail: JSON.stringify({ phaseId, ...updateData }),
    });

    res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard PATCH phase]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/:dashboardId/tasks", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member || (member.role !== "leader" && member.role !== "track_lead")) {
      res.status(403).json({ error: "Only leaders or track leads can add tasks" });
      return;
    }

    const { phaseId, title, titleEn, status, assigneeName, trackKey, dueDate, financeEntryId } = (req.body ?? {}) as Record<string, unknown>;
    if (!phaseId || typeof phaseId !== "number") { res.status(400).json({ error: "phaseId required" }); return; }
    if (!title || typeof title !== "string") { res.status(400).json({ error: "title required" }); return; }

    const [inserted] = await db.insert(initiativeTasksTable).values({
      phaseId,
      dashboardId,
      title,
      titleEn: typeof titleEn === "string" ? titleEn : "",
      status: typeof status === "string" ? status : "pending",
      assigneeName: typeof assigneeName === "string" ? assigneeName : undefined,
      trackKey: typeof trackKey === "string" ? trackKey : undefined,
      dueDate: typeof dueDate === "string" ? dueDate : undefined,
      financeEntryId: typeof financeEntryId === "number" ? financeEntryId : undefined,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session.userId,
      action: "task_created",
      detail: JSON.stringify({ taskId: inserted.id, phaseId, title }),
    });

    res.json({ ...inserted, createdAt: inserted.createdAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard POST tasks]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/tasks/:taskId", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);
  const taskId = Number(req.params.taskId);

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member) { res.status(403).json({ error: "Forbidden" }); return; }

    const { title, titleEn, status, assigneeName, trackKey, dueDate, financeEntryId } = (req.body ?? {}) as Record<string, unknown>;
    const updateData: Partial<typeof initiativeTasksTable.$inferInsert> = {};
    if (typeof title === "string") updateData.title = title;
    if (typeof titleEn === "string") updateData.titleEn = titleEn;
    if (typeof status === "string") updateData.status = status;
    if (typeof assigneeName === "string") updateData.assigneeName = assigneeName;
    if (typeof trackKey === "string") updateData.trackKey = trackKey;
    if (typeof dueDate === "string") updateData.dueDate = dueDate;
    if (typeof financeEntryId === "number") updateData.financeEntryId = financeEntryId;

    const [updated] = await db.update(initiativeTasksTable)
      .set(updateData)
      .where(and(eq(initiativeTasksTable.id, taskId), eq(initiativeTasksTable.dashboardId, dashboardId)))
      .returning();

    if (!updated) { res.status(404).json({ error: "Task not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session.userId,
      action: "task_updated",
      detail: JSON.stringify({ taskId, ...updateData }),
    });

    res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard PATCH task]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/:dashboardId/finance", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const session = lookupUserSession(token);
  if (!session) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
    const isSubmitter = initiative[0]?.userId === session.userId;
    if (!isSubmitter) {
      const member = await getDashboardMembership(dashboardId, session.userId);
      if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
    }

    const entries = await db.select().from(initiativeFinanceEntriesTable)
      .where(eq(initiativeFinanceEntriesTable.dashboardId, dashboardId))
      .orderBy(asc(initiativeFinanceEntriesTable.createdAt));

    res.json(entries.map(e => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    })));
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard GET finance]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/:dashboardId/finance", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member || (member.role !== "leader" && member.role !== "finance_lead")) {
      res.status(403).json({ error: "Only leaders or finance leads can add finance entries" });
      return;
    }

    const { itemName, category, quantity, estimatedCost, actualCost, paymentType, paid, paidBy, transferStatus, transferDate, proofUrl, phaseId } = (req.body ?? {}) as Record<string, unknown>;
    if (!itemName || typeof itemName !== "string") { res.status(400).json({ error: "itemName required" }); return; }

    const [inserted] = await db.insert(initiativeFinanceEntriesTable).values({
      dashboardId,
      itemName,
      category: typeof category === "string" ? category : "",
      quantity: typeof quantity === "string" ? quantity : "1",
      estimatedCost: typeof estimatedCost === "string" ? estimatedCost : "0",
      actualCost: typeof actualCost === "string" ? actualCost : undefined,
      paymentType: typeof paymentType === "string" ? paymentType : "direct",
      paid: typeof paid === "boolean" ? paid : false,
      paidBy: typeof paidBy === "string" ? paidBy : undefined,
      transferStatus: typeof transferStatus === "string" ? transferStatus : undefined,
      transferDate: typeof transferDate === "string" ? transferDate : undefined,
      proofUrl: typeof proofUrl === "string" ? proofUrl : undefined,
      approvalStatus: "pending",
      createdByUserId: session.userId,
      phaseId: typeof phaseId === "number" ? phaseId : undefined,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session.userId,
      action: "finance_entry_created",
      detail: JSON.stringify({ entryId: inserted.id, itemName }),
    });

    res.json({ ...inserted, createdAt: inserted.createdAt.toISOString(), updatedAt: inserted.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard POST finance]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/finance/:entryId", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);
  const entryId = Number(req.params.entryId);

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member) { res.status(403).json({ error: "Forbidden" }); return; }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const isApproveOrReject = body.approvalStatus === "approved" || body.approvalStatus === "rejected";

    if (member.role !== "leader" && member.role !== "finance_lead") {
      res.status(403).json({ error: "Only leaders or finance leads can update finance entries" });
      return;
    }

    const updateData: Partial<typeof initiativeFinanceEntriesTable.$inferInsert> = { updatedAt: new Date() };
    const fields = ["itemName", "category", "quantity", "estimatedCost", "actualCost", "paymentType", "paid", "paidBy", "transferStatus", "transferDate", "proofUrl", "approvalStatus", "rejectionReason", "phaseId"] as const;
    for (const field of fields) {
      const val = body[field];
      if (val !== undefined) {
        (updateData as Record<string, unknown>)[field] = val;
      }
    }

    const [updated] = await db.update(initiativeFinanceEntriesTable)
      .set(updateData)
      .where(and(eq(initiativeFinanceEntriesTable.id, entryId), eq(initiativeFinanceEntriesTable.dashboardId, dashboardId)))
      .returning();

    if (!updated) { res.status(404).json({ error: "Finance entry not found" }); return; }

    if (isApproveOrReject) {
      await db.insert(initiativeLogsTable).values({
        dashboardId,
        actorUserId: session.userId,
        action: body.approvalStatus === "approved" ? "finance_approved" : "finance_rejected",
        detail: JSON.stringify({ entryId, itemName: updated.itemName, rejectionReason: body.rejectionReason }),
      });
    } else {
      await db.insert(initiativeLogsTable).values({
        dashboardId,
        actorUserId: session.userId,
        action: "finance_entry_updated",
        detail: JSON.stringify({ entryId, ...updateData }),
      });
    }

    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard PATCH finance]");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
