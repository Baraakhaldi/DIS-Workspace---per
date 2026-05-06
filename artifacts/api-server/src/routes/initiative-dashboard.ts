import { Router, type IRouter, type Request, type Response } from "express";
import {
  db,
  initiativeDashboardsTable,
  initiativeDraftsTable,
  initiativeLogsTable,
  initiativeMembersTable,
  initiativesTable,
  initiativePhasesTable,
  initiativeTasksTable,
  initiativeFinanceEntriesTable,
  initiativeTeamPositionsTable,
  initiativeNotesTable,
  initiativeChatMessagesTable,
  initiativeResourcesTable,
  initiativeAlertsTable,
  initiativeBudgetSourcesTable,
  initiativeBudgetDistributionsTable,
  initiativeDeliverablesTable,
  initiativeDeliverableSubmissionsTable,
  usersTable,
} from "@workspace/db";
import { eq, and, inArray, asc, desc, sql, lt, gte, lte, isNull, or } from "drizzle-orm";
import { requireUserAuth, lookupUserSession } from "./users";
import { requireAdminAuth, requireRole, lookupAdminSession } from "./adminAuth";
import { isAirtableConfigured, pushFinanceEntry, pushFinanceEntriesBulk, listFinanceRows, deleteFinanceEntry as airtableDeleteFinanceEntry, airtableRowToLocalUpdate } from "../lib/airtable.js";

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
    editingLocked: d.editingLocked ?? false,
    adminNotes: d.adminNotes ?? "",
    reviewedAt: d.reviewedAt ?? null,
    eventLifecycle: d.eventLifecycle ?? "before_event",
    financeSheetUrl: d.financeSheetUrl ?? null,
    createdAt: d.createdAt.toISOString(),
  };
}

// Validates payload for a finance entry create/update. Returns { ok, error?, normalized }.
// `mode`: "create" requires all base fields; "update" allows partial.
function validateFinanceEntryPayload(body: Record<string, unknown>, mode: "create" | "update") {
  const out: Record<string, unknown> = {};
  const req = (k: string, v: unknown, label: string): string | null => {
    if (v === undefined || v === null || (typeof v === "string" && !v.trim())) return `${label} is required`;
    return null;
  };

  // Base fields
  if (mode === "create" || body.itemName !== undefined) {
    const e = req("itemName", body.itemName, "itemName"); if (e) return { ok: false as const, error: e };
    out.itemName = String(body.itemName).trim();
  }
  if (mode === "create" || body.category !== undefined) {
    const e = req("category", body.category, "category"); if (e) return { ok: false as const, error: e };
    out.category = String(body.category);
  }
  if (mode === "create" || body.quantity !== undefined) {
    const q = body.quantity; const qn = Number(q);
    if (!Number.isFinite(qn) || qn <= 0) return { ok: false as const, error: "quantity must be a positive number" };
    out.quantity = String(q);
  }
  if (mode === "create" || body.cost !== undefined) {
    const c = body.cost; const cn = Number(c);
    if (!Number.isFinite(cn) || cn < 0) return { ok: false as const, error: "cost must be a non-negative number" };
    out.cost = String(c);
  }
  if (mode === "create" || body.paymentType !== undefined) {
    const allowed = new Set(["university", "custody", "direct"]);
    const pt = String(body.paymentType ?? "");
    if (!allowed.has(pt)) return { ok: false as const, error: "paymentType must be university|custody|direct" };
    out.paymentType = pt;
  }

  // paymentStatus + conditional paid-from fields
  if (body.paymentStatus !== undefined) {
    const ps = String(body.paymentStatus);
    if (ps !== "paid" && ps !== "not_paid") return { ok: false as const, error: "paymentStatus must be paid|not_paid" };
    out.paymentStatus = ps;
    out.paid = ps === "paid";
  }
  const effectivePaymentStatus = (out.paymentStatus ?? body.paymentStatus) as string | undefined;
  if (effectivePaymentStatus === "paid") {
    const allowed = new Set(["university", "custody", "direct"]);
    const pf = String(body.paidFrom ?? "");
    if (!allowed.has(pf)) return { ok: false as const, error: "paidFrom required when paymentStatus is paid" };
    out.paidFrom = pf;
    if (pf === "university") {
      if (!body.iban || typeof body.iban !== "string" || !body.iban.trim()) return { ok: false as const, error: "iban required for university payment" };
      if (!body.recipientName || typeof body.recipientName !== "string" || !body.recipientName.trim()) return { ok: false as const, error: "recipientName required for university payment" };
      out.iban = body.iban.trim();
      out.recipientName = body.recipientName.trim();
    } else {
      if (!body.responsiblePerson || typeof body.responsiblePerson !== "string" || !body.responsiblePerson.trim()) return { ok: false as const, error: "responsiblePerson required for custody/direct payment" };
      out.responsiblePerson = body.responsiblePerson.trim();
    }
    if (!body.attachmentUrl || typeof body.attachmentUrl !== "string" || !body.attachmentUrl.trim()) return { ok: false as const, error: "attachmentUrl required when payment is marked paid" };
    out.attachmentUrl = body.attachmentUrl.trim();
  } else if (effectivePaymentStatus === "not_paid") {
    // Clear all paid-only fields so stale data does not persist after a status change.
    out.paidFrom = null;
    out.iban = null;
    out.recipientName = null;
    out.responsiblePerson = null;
    out.attachmentUrl = null;
  }

  // Optional pass-throughs
  for (const k of ["iban", "recipientName", "responsiblePerson", "attachmentUrl", "paidBy", "transferStatus", "transferDate", "proofUrl", "approvalStatus", "rejectionReason"] as const) {
    if (body[k] !== undefined && out[k] === undefined) {
      out[k] = body[k] === "" ? null : body[k];
    }
  }
  if (body.phaseId !== undefined) out.phaseId = typeof body.phaseId === "number" ? body.phaseId : null;

  // Compute total when both qty + cost are known on the payload
  const qSrc = out.quantity ?? body.quantity;
  const cSrc = out.cost ?? body.cost;
  if (qSrc !== undefined && cSrc !== undefined) {
    const t = Number(qSrc) * Number(cSrc);
    if (Number.isFinite(t)) out.total = String(t);
  }

  return { ok: true as const, normalized: out };
}

async function getDashboardMembership(dashboardId: number, userId: number) {
  const rows = await db.select().from(initiativeMembersTable).where(
    and(eq(initiativeMembersTable.dashboardId, dashboardId), eq(initiativeMembersTable.userId, userId))
  ).limit(1);
  return rows[0] ?? null;
}

// Resolves the human-readable initiative name for a dashboard so it can be
// mirrored into Airtable's "Initiative Name" column. Returns null if the
// dashboard or its initiative cannot be found.
async function getInitiativeNameForDashboard(dashboardId: number): Promise<string | null> {
  const rows = await db
    .select({ name: initiativesTable.name })
    .from(initiativeDashboardsTable)
    .innerJoin(initiativesTable, eq(initiativesTable.id, initiativeDashboardsTable.initiativeId))
    .where(eq(initiativeDashboardsTable.id, dashboardId))
    .limit(1);
  return rows[0]?.name ?? null;
}

async function assertNotLocked(dashboardId: number, res: Response): Promise<boolean> {
  const rows = await db.select({ editingLocked: initiativeDashboardsTable.editingLocked })
    .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
  if (rows[0]?.editingLocked) {
    res.status(423).json({ error: "Dashboard is locked for editing" });
    return false;
  }
  return true;
}

async function _unusedSeedPlaceholderData_REMOVED(dashboardId: number) {
  const existingPhases = await db.select({ id: initiativePhasesTable.id })
    .from(initiativePhasesTable)
    .where(and(eq(initiativePhasesTable.dashboardId, dashboardId), eq(initiativePhasesTable.isPlaceholder, true)))
    .limit(1);

  if (existingPhases.length === 0) {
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

  const existingPositions = await db.select({ id: initiativeTeamPositionsTable.id })
    .from(initiativeTeamPositionsTable)
    .where(eq(initiativeTeamPositionsTable.dashboardId, dashboardId))
    .limit(1);
  if (existingPositions.length === 0) {
    const defaultPositions = [
      { title: "قائد المبادرة", titleEn: "Initiative Leader", layer: 1, order: 0, trackKey: null as string | null, parentId: null as number | null },
      { title: "قائد العمليات", titleEn: "Operations Lead", layer: 2, order: 0, trackKey: "operations", parentId: null as number | null },
      { title: "قائد التسويق", titleEn: "Marketing Lead", layer: 2, order: 1, trackKey: "marketing", parentId: null as number | null },
      { title: "قائد المالية", titleEn: "Finance Lead", layer: 2, order: 2, trackKey: "finance", parentId: null as number | null },
      { title: "قائد التقنية", titleEn: "Tech Lead", layer: 2, order: 3, trackKey: "tech", parentId: null as number | null },
      { title: "قائد اللوجستيات", titleEn: "Logistics Lead", layer: 2, order: 4, trackKey: "logistics", parentId: null as number | null },
    ];

    const [leaderPos, ...restPositions] = defaultPositions;
    const [insertedLeader] = await db.insert(initiativeTeamPositionsTable).values({
      dashboardId,
      title: leaderPos.title,
      titleEn: leaderPos.titleEn,
      layer: leaderPos.layer,
      order: leaderPos.order,
      trackKey: leaderPos.trackKey,
      parentId: null,
    }).returning();

    for (const pos of restPositions) {
      await db.insert(initiativeTeamPositionsTable).values({
        dashboardId,
        title: pos.title,
        titleEn: pos.titleEn,
        layer: pos.layer,
        order: pos.order,
        trackKey: pos.trackKey,
        parentId: insertedLeader.id,
      });
    }
  }

  const existingLogs = await db.select({ id: initiativeLogsTable.id })
    .from(initiativeLogsTable)
    .where(and(eq(initiativeLogsTable.dashboardId, dashboardId)))
    .limit(20);
  if (existingLogs.length <= 1) {
    const now = new Date();
    const placeholderLogs = [
      { action: "phase_updated", detail: JSON.stringify({ phase: "التحضير", status: "active" }), category: "global", daysAgo: 1 },
      { action: "task_status_changed", detail: JSON.stringify({ title: "حجز قاعة الفعالية", status: "in-progress" }), category: "global", daysAgo: 2 },
      { action: "task_status_changed", detail: JSON.stringify({ title: "إعداد خطة التسويق", trackKey: "marketing", status: "done" }), category: "track", daysAgo: 3 },
      { action: "team_position_created", detail: JSON.stringify({ title: "قائد التسويق", trackKey: "marketing" }), category: "track", daysAgo: 4 },
      { action: "finance_entry_added", detail: JSON.stringify({ itemName: "تصميم المطبوعات", category: "marketing" }), category: "global", daysAgo: 5 },
      { action: "finance_approved", detail: JSON.stringify({ itemName: "إيجار قاعة الفعالية" }), category: "global", daysAgo: 6 },
      { action: "task_status_changed", detail: JSON.stringify({ title: "إطلاق منصة التسجيل", trackKey: "tech", status: "pending" }), category: "track", daysAgo: 7 },
      { action: "note_added", detail: JSON.stringify({ text: "تمت مراجعة الميزانية الأولية" }), category: "personal", daysAgo: 8 },
      { action: "member_added", detail: JSON.stringify({ role: "member" }), category: "personal", daysAgo: 9 },
      { action: "setup_complete", detail: JSON.stringify({ note: "تم استكمال إعداد لوحة التحكم" }), category: "global", daysAgo: 10 },
      { action: "admin_status_changed", detail: JSON.stringify({ from: "مقترحة", to: "قيد المراجعة" }), category: "admin", daysAgo: 11 },
      { action: "admin_note_added", detail: JSON.stringify({ note: "تمت مراجعة المقترح وهو في انتظار الاعتماد النهائي" }), category: "admin", daysAgo: 12 },
      { action: "admin_reviewed", detail: JSON.stringify({ reviewedBy: "المشرف الإداري" }), category: "admin", daysAgo: 13 },
    ];
    for (const log of placeholderLogs) {
      const createdAt = new Date(now.getTime() - log.daysAgo * 86400000);
      await db.insert(initiativeLogsTable).values({
        dashboardId,
        actorUserId: null,
        action: log.action,
        detail: log.detail,
        category: log.category,
        createdAt,
      });
    }
  }
}

router.get("/initiative-dashboard/by-slug/:slug", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const session = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);

  const slug = String(req.params.slug ?? "");
  try {
    const rows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.slug, slug)).limit(1);
    const dashboard = rows[0];
    if (!dashboard) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashboard.initiativeId)).limit(1);

    if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) {
      res.json({ ...dashboardRow(dashboard), initiativeName: initiative[0]?.name ?? "", initiativeBudget: initiative[0]?.budget ?? "", initiativeStatus: initiative[0]?.status ?? "", userRole: "admin" });
      return;
    }

    if (!session) { res.status(401).json({ error: "Unauthorized" }); return; }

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
      res.status(403).json({ error: "Forbidden" }); return;
    }

    res.json({ ...dashboardRow(dashboard), initiativeName: initiative[0]?.name ?? "", initiativeBudget: initiative[0]?.budget ?? "", initiativeStatus: initiative[0]?.status ?? "", userRole });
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

router.get("/initiative-dashboard/:dashboardId/phases", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const session = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);
  const isAdminAccess = !!(adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin"));

  if (!session && !isAdminAccess) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    if (!isAdminAccess && session) {
      const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
      const isSubmitter = initiative[0]?.userId === session.userId;
      if (!isSubmitter) {
        const member = await getDashboardMembership(dashboardId, session.userId);
        if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
      }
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
        .map(t => serializeTask({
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

router.post("/initiative-dashboard/:dashboardId/phases", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const userSession = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    let actorUserId: number | null = null;
    if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) {
      actorUserId = adminSession.userId ?? null;
    } else if (userSession) {
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member) {
        const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
        const initiative = dashRows[0] ? await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1) : [];
        if (!initiative[0] || initiative[0].userId !== userSession.userId) { res.status(403).json({ error: "Forbidden" }); return; }
      } else if (member.role !== "leader") {
        res.status(403).json({ error: "Only leaders can add phases" }); return;
      }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession.userId;
    } else {
      res.status(401).json({ error: "Unauthorized" }); return;
    }

    const { name, nameEn, description, startDate, endDate, status, trackKey, order } = (req.body ?? {}) as Record<string, unknown>;
    if (!name || typeof name !== "string") { res.status(400).json({ error: "name required" }); return; }

    const existingPhases = await db.select({ id: initiativePhasesTable.id }).from(initiativePhasesTable).where(eq(initiativePhasesTable.dashboardId, dashboardId));
    const [inserted] = await db.insert(initiativePhasesTable).values({
      dashboardId,
      name: String(name),
      nameEn: typeof nameEn === "string" ? nameEn : "",
      description: typeof description === "string" ? description : "",
      startDate: typeof startDate === "string" ? startDate : "",
      endDate: typeof endDate === "string" ? endDate : "",
      status: typeof status === "string" ? status : "upcoming",
      trackKey: typeof trackKey === "string" ? trackKey : undefined,
      order: typeof order === "number" ? order : existingPhases.length + 1,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: "phase_created",
      detail: JSON.stringify({ phaseId: inserted.id, name }),
      category: "global",
    });

    res.json({ ...inserted, createdAt: inserted.createdAt.toISOString(), tasks: [] });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard POST phases]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/phases/:phaseId", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const userSession = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);
  const dashboardId = Number(req.params.dashboardId);
  const phaseId = Number(req.params.phaseId);

  try {
    let actorUserId: number | null = null;
    if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) {
      actorUserId = adminSession.userId ?? null;
    } else if (userSession) {
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member || member.role !== "leader") { res.status(403).json({ error: "Only leaders can update phases" }); return; }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession.userId;
    } else {
      res.status(401).json({ error: "Unauthorized" }); return;
    }

    const { name, nameEn, description, startDate, endDate, status, trackKey, order } = (req.body ?? {}) as Record<string, unknown>;
    const updateData: Partial<typeof initiativePhasesTable.$inferInsert> = {};
    if (typeof name === "string") updateData.name = name;
    if (typeof nameEn === "string") updateData.nameEn = nameEn;
    if (typeof description === "string") updateData.description = description;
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
      actorUserId,
      action: "phase_updated",
      detail: JSON.stringify({ phaseId, ...updateData }),
      category: "global",
    });

    res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard PATCH phase]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/:dashboardId/tasks", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const userSession = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);
  const dashboardId = Number(req.params.dashboardId);

  try {
    let actorUserId: number | null = null;
    if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) {
      actorUserId = adminSession.userId ?? null;
    } else if (userSession) {
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member || (member.role !== "leader" && member.role !== "track_lead")) {
        res.status(403).json({ error: "Only leaders or track leads can add tasks" }); return;
      }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession.userId;
    } else {
      res.status(401).json({ error: "Unauthorized" }); return;
    }

    const { phaseId, title, titleEn, description, status, assigneeName, assignedUserId, trackKey, dueDate, financeEntryId } = (req.body ?? {}) as Record<string, unknown>;
    if (!phaseId || typeof phaseId !== "number") { res.status(400).json({ error: "phaseId required" }); return; }
    if (!title || typeof title !== "string") { res.status(400).json({ error: "title required" }); return; }

    const [inserted] = await db.insert(initiativeTasksTable).values({
      phaseId,
      dashboardId,
      title,
      titleEn: typeof titleEn === "string" ? titleEn : "",
      description: typeof description === "string" ? description : "",
      status: typeof status === "string" ? status : "pending",
      assigneeName: typeof assigneeName === "string" ? assigneeName : undefined,
      assignedUserId: typeof assignedUserId === "number" ? assignedUserId : undefined,
      trackKey: typeof trackKey === "string" ? trackKey : undefined,
      dueDate: typeof dueDate === "string" ? dueDate : undefined,
      financeEntryId: typeof financeEntryId === "number" ? financeEntryId : undefined,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: "task_created",
      detail: JSON.stringify({ taskId: inserted.id, phaseId, title }),
      category: "global",
    });

    res.json(serializeTask({ ...inserted, createdAt: inserted.createdAt.toISOString() }));
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard POST tasks]");
    res.status(500).json({ error: "Internal server error" });
  }
});

type Attachment = { name?: string; url: string };

function normalizeAttachmentArray(val: unknown): Attachment[] | null {
  let arr: unknown;
  if (Array.isArray(val)) {
    arr = val;
  } else if (typeof val === "string") {
    try { arr = JSON.parse(val); } catch { return null; }
  } else {
    return null;
  }
  if (!Array.isArray(arr)) return null;
  for (const item of arr) {
    if (typeof item !== "object" || item === null) return null;
    if (typeof (item as Record<string, unknown>).url !== "string" || !(item as Record<string, unknown>).url) return null;
  }
  return arr as Attachment[];
}

function parseJsonArray(val: unknown): string | null {
  const arr = normalizeAttachmentArray(val);
  return arr === null ? null : JSON.stringify(arr);
}

function enforceFileLimit(val: unknown, limit: number): string | null {
  const arr = normalizeAttachmentArray(val);
  if (arr === null || arr.length > limit) return null;
  return JSON.stringify(arr);
}

function serializeTask(t: Record<string, unknown>): Record<string, unknown> {
  const parseField = (v: unknown): Attachment[] => {
    if (!v || typeof v !== "string") return [];
    try { return JSON.parse(v) as Attachment[]; } catch { return []; }
  };
  return {
    ...t,
    inputFileUrls: parseField(t.inputFileUrls),
    inputLinkUrls: parseField(t.inputLinkUrls),
    outputFileUrls: parseField(t.outputFileUrls),
    outputLinkUrls: parseField(t.outputLinkUrls),
  };
}

router.patch("/initiative-dashboard/:dashboardId/tasks/:taskId", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const userSession = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);

  const dashboardId = Number(req.params.dashboardId);
  const taskId = Number(req.params.taskId);

  let actorUserId: number | null = null;

  try {
    if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) {
      actorUserId = adminSession.userId ?? null;
    } else if (userSession) {
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
      if (member.role !== "leader") {
        res.status(403).json({ error: "Only initiative leaders can update task details" }); return;
      }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession.userId;
    } else {
      res.status(401).json({ error: "Unauthorized" }); return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const { title, titleEn, status, assigneeName, assignedUserId, trackKey, dueDate, financeEntryId,
            description, inputFileUrls, inputLinkUrls, outputDescription, outputFileUrls, outputLinkUrls, notes } = body;

    const updateData: Partial<typeof initiativeTasksTable.$inferInsert> = {};
    if (typeof title === "string") updateData.title = title;
    if (typeof titleEn === "string") updateData.titleEn = titleEn;
    if (typeof description === "string") updateData.description = description;
    if (typeof status === "string") updateData.status = status;
    if (typeof assigneeName === "string") updateData.assigneeName = assigneeName;
    if (assignedUserId === null) updateData.assignedUserId = null;
    else if (typeof assignedUserId === "number") updateData.assignedUserId = assignedUserId;
    if (typeof trackKey === "string") updateData.trackKey = trackKey;
    if (typeof dueDate === "string") updateData.dueDate = dueDate;
    if (typeof financeEntryId === "number") updateData.financeEntryId = financeEntryId;
    if (typeof notes === "string") updateData.notes = notes;
    if (typeof outputDescription === "string") updateData.outputDescription = outputDescription;
    const inputFileStr = parseJsonArray(inputFileUrls);
    if (inputFileStr !== null) updateData.inputFileUrls = inputFileStr;
    else if (inputFileUrls !== undefined) { res.status(400).json({ error: "inputFileUrls must be a valid JSON array of {name, url} objects" }); return; }
    const inputLinkStr = parseJsonArray(inputLinkUrls);
    if (inputLinkStr !== null) updateData.inputLinkUrls = inputLinkStr;
    else if (inputLinkUrls !== undefined) { res.status(400).json({ error: "inputLinkUrls must be a valid JSON array of {label, url} objects" }); return; }
    const outputFileStr = enforceFileLimit(outputFileUrls, 5);
    if (outputFileStr !== null) updateData.outputFileUrls = outputFileStr;
    else if (outputFileUrls !== undefined) { res.status(400).json({ error: "outputFileUrls must be a valid JSON array of up to 5 {name, url} objects" }); return; }
    const outputLinkStr = parseJsonArray(outputLinkUrls);
    if (outputLinkStr !== null) updateData.outputLinkUrls = outputLinkStr;
    else if (outputLinkUrls !== undefined) { res.status(400).json({ error: "outputLinkUrls must be a valid JSON array of {label, url} objects" }); return; }

    const [updated] = await db.update(initiativeTasksTable)
      .set(updateData)
      .where(and(eq(initiativeTasksTable.id, taskId), eq(initiativeTasksTable.dashboardId, dashboardId)))
      .returning();

    if (!updated) { res.status(404).json({ error: "Task not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: "task_updated",
      detail: JSON.stringify({ taskId, status: updated.status }),
      category: "global",
    });

    res.json(serializeTask({ ...updated, createdAt: updated.createdAt.toISOString() }));
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard PATCH task]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/initiative-dashboard/:dashboardId/tasks/:taskId", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const userSession = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);
  const dashboardId = Number(req.params.dashboardId);
  const taskId = Number(req.params.taskId);

  try {
    let actorUserId: number | null = null;
    if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) {
      actorUserId = adminSession.userId ?? null;
    } else if (userSession) {
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member || member.role !== "leader") {
        res.status(403).json({ error: "Only initiative leaders can delete tasks" }); return;
      }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession.userId;
    } else {
      res.status(401).json({ error: "Unauthorized" }); return;
    }

    const taskRows = await db.select({ id: initiativeTasksTable.id, title: initiativeTasksTable.title })
      .from(initiativeTasksTable)
      .where(and(eq(initiativeTasksTable.id, taskId), eq(initiativeTasksTable.dashboardId, dashboardId)))
      .limit(1);
    if (!taskRows[0]) { res.status(404).json({ error: "Task not found" }); return; }

    await db.delete(initiativeTasksTable).where(and(eq(initiativeTasksTable.id, taskId), eq(initiativeTasksTable.dashboardId, dashboardId)));

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: "task_deleted",
      detail: JSON.stringify({ taskId, title: taskRows[0].title }),
      category: "global",
    });

    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard DELETE task]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/initiative-dashboard/:dashboardId/phases/:phaseId", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const userSession = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);
  const dashboardId = Number(req.params.dashboardId);
  const phaseId = Number(req.params.phaseId);

  try {
    let actorUserId: number | null = null;
    if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) {
      actorUserId = adminSession.userId ?? null;
    } else if (userSession) {
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member || member.role !== "leader") {
        res.status(403).json({ error: "Only leaders can delete phases" }); return;
      }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession.userId;
    } else {
      res.status(401).json({ error: "Unauthorized" }); return;
    }

    const phaseRows = await db.select({ id: initiativePhasesTable.id, name: initiativePhasesTable.name })
      .from(initiativePhasesTable)
      .where(and(eq(initiativePhasesTable.id, phaseId), eq(initiativePhasesTable.dashboardId, dashboardId)))
      .limit(1);
    if (!phaseRows[0]) { res.status(404).json({ error: "Phase not found" }); return; }

    await db.delete(initiativePhasesTable).where(and(eq(initiativePhasesTable.id, phaseId), eq(initiativePhasesTable.dashboardId, dashboardId)));

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: "phase_deleted",
      detail: JSON.stringify({ phaseId, name: phaseRows[0].name }),
      category: "global",
    });

    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard DELETE phase]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/:dashboardId/finance", async (req: AuthedRequest, res: Response) => {
  const adminToken = req.headers["x-admin-token"];
  const userToken = req.headers["x-user-token"];
  const adminSession = lookupAdminSession(adminToken);
  const session = lookupUserSession(userToken);

  if (!adminSession && !session) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    if (!adminSession) {
      const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
      const isSubmitter = initiative[0]?.userId === session!.userId;
      if (!isSubmitter) {
        const member = await getDashboardMembership(dashboardId, session!.userId);
        if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
      }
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

router.post("/initiative-dashboard/:dashboardId/finance", async (req: AuthedRequest, res: Response) => {
  // Permission: leader, finance_lead, OR admin/super_admin via x-admin-token.
  const adminSession = lookupAdminSession(req.headers["x-admin-token"]);
  const userSession = lookupUserSession(req.headers["x-user-token"]);
  if (!adminSession && !userSession) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    let actorUserId: number | null = null;
    if (adminSession) {
      actorUserId = adminSession.userId;
    } else {
      const member = await getDashboardMembership(dashboardId, userSession!.userId);
      if (!member || (member.role !== "leader" && member.role !== "finance_lead")) {
        res.status(403).json({ error: "Only leaders, finance leads, or admins can add finance entries" });
        return;
      }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession!.userId;
    }

    const v = validateFinanceEntryPayload((req.body ?? {}) as Record<string, unknown>, "create");
    if (!v.ok) { res.status(400).json({ error: v.error }); return; }

    const [inserted] = await db.insert(initiativeFinanceEntriesTable).values({
      dashboardId,
      ...v.normalized,
      // Mirror cost into the legacy estimatedCost column so older readers stay consistent.
      estimatedCost: v.normalized.cost as string,
      approvalStatus: adminSession ? "approved" : "pending",
      createdByUserId: actorUserId,
    } as typeof initiativeFinanceEntriesTable.$inferInsert).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: adminSession ? "admin_finance_entry_created" : "finance_entry_created",
      category: adminSession ? "admin" : "global",
      detail: JSON.stringify({ entryId: inserted.id, itemName: inserted.itemName }),
    });

    // Mirror to Airtable (best-effort, non-blocking errors).
    let final = inserted;
    const initiativeName = await getInitiativeNameForDashboard(dashboardId);
    const recordId = await pushFinanceEntry(inserted, initiativeName);
    if (recordId && recordId !== inserted.airtableRecordId) {
      const [withAirtable] = await db.update(initiativeFinanceEntriesTable)
        .set({ airtableRecordId: recordId })
        .where(eq(initiativeFinanceEntriesTable.id, inserted.id))
        .returning();
      if (withAirtable) final = withAirtable;
    }

    res.json({ ...final, createdAt: final.createdAt.toISOString(), updatedAt: final.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard POST finance]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/finance/:entryId", async (req: AuthedRequest, res: Response) => {
  const adminSession = lookupAdminSession(req.headers["x-admin-token"]);
  const userSession = lookupUserSession(req.headers["x-user-token"]);
  if (!adminSession && !userSession) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  const entryId = Number(req.params.entryId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0 || !Number.isInteger(entryId) || entryId <= 0) {
    res.status(400).json({ error: "Invalid id" }); return;
  }

  try {
    let actorUserId: number | null = null;
    if (adminSession) {
      actorUserId = adminSession.userId;
    } else {
      const member = await getDashboardMembership(dashboardId, userSession!.userId);
      if (!member || (member.role !== "leader" && member.role !== "finance_lead")) {
        res.status(403).json({ error: "Only leaders, finance leads, or admins can update finance entries" });
        return;
      }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession!.userId;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const isApproveOrReject = body.approvalStatus === "approved" || body.approvalStatus === "rejected";

    const v = validateFinanceEntryPayload(body, "update");
    if (!v.ok) { res.status(400).json({ error: v.error }); return; }

    const updateData: Partial<typeof initiativeFinanceEntriesTable.$inferInsert> = {
      ...(v.normalized as Partial<typeof initiativeFinanceEntriesTable.$inferInsert>),
      updatedAt: new Date(),
      updatedByUserId: actorUserId,
    };
    // Keep estimatedCost mirrored when cost is changed.
    if (v.normalized.cost !== undefined) updateData.estimatedCost = v.normalized.cost as string;

    const [updated] = await db.update(initiativeFinanceEntriesTable)
      .set(updateData)
      .where(and(eq(initiativeFinanceEntriesTable.id, entryId), eq(initiativeFinanceEntriesTable.dashboardId, dashboardId)))
      .returning();

    if (!updated) { res.status(404).json({ error: "Finance entry not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: isApproveOrReject
        ? (body.approvalStatus === "approved" ? "finance_approved" : "finance_rejected")
        : (adminSession ? "admin_finance_entry_updated" : "finance_entry_updated"),
      category: adminSession ? "admin" : "global",
      detail: JSON.stringify({ entryId, itemName: updated.itemName, rejectionReason: body.rejectionReason }),
    });

    // Mirror update to Airtable.
    let final = updated;
    const initiativeName = await getInitiativeNameForDashboard(dashboardId);
    const recordId = await pushFinanceEntry(updated, initiativeName);
    if (recordId && recordId !== updated.airtableRecordId) {
      const [withAirtable] = await db.update(initiativeFinanceEntriesTable)
        .set({ airtableRecordId: recordId })
        .where(eq(initiativeFinanceEntriesTable.id, updated.id))
        .returning();
      if (withAirtable) final = withAirtable;
    }

    res.json({ ...final, createdAt: final.createdAt.toISOString(), updatedAt: final.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard PATCH finance]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE finance entry — leader, finance_lead, or admin. Mirrors the deletion
// to Airtable so the live table stays consistent.
router.delete("/initiative-dashboard/:dashboardId/finance/:entryId", async (req: AuthedRequest, res: Response) => {
  const adminSession = lookupAdminSession(req.headers["x-admin-token"]);
  const userSession = lookupUserSession(req.headers["x-user-token"]);
  if (!adminSession && !userSession) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  const entryId = Number(req.params.entryId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0 || !Number.isInteger(entryId) || entryId <= 0) {
    res.status(400).json({ error: "Invalid id" }); return;
  }

  try {
    let actorUserId: number | null = null;
    if (adminSession) {
      actorUserId = adminSession.userId;
    } else {
      const member = await getDashboardMembership(dashboardId, userSession!.userId);
      if (!member || (member.role !== "leader" && member.role !== "finance_lead")) {
        res.status(403).json({ error: "Only leaders, finance leads, or admins can delete finance entries" });
        return;
      }
      if (!await assertNotLocked(dashboardId, res)) return;
      actorUserId = userSession!.userId;
    }

    const [existing] = await db.select().from(initiativeFinanceEntriesTable)
      .where(and(eq(initiativeFinanceEntriesTable.id, entryId), eq(initiativeFinanceEntriesTable.dashboardId, dashboardId)))
      .limit(1);
    if (!existing) { res.status(404).json({ error: "Finance entry not found" }); return; }

    await db.delete(initiativeFinanceEntriesTable)
      .where(and(eq(initiativeFinanceEntriesTable.id, entryId), eq(initiativeFinanceEntriesTable.dashboardId, dashboardId)));

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: adminSession ? "admin_finance_entry_deleted" : "finance_entry_deleted",
      category: adminSession ? "admin" : "global",
      detail: JSON.stringify({ entryId, itemName: existing.itemName }),
    });

    // Best-effort Airtable mirror — never block the local delete on Airtable.
    await airtableDeleteFinanceEntry(existing.airtableRecordId);

    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard DELETE finance]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Team Positions ─────────────────────────────────────────────────────────

router.get("/initiative-dashboard/:dashboardId/team", async (req: AuthedRequest, res: Response) => {
  const adminToken = req.headers["x-admin-token"];
  const userToken = req.headers["x-user-token"];
  const adminSession = lookupAdminSession(adminToken);
  const session = lookupUserSession(userToken);

  if (!adminSession && !session) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    if (!adminSession) {
      const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
      const isSubmitter = initiative[0]?.userId === session!.userId;
      if (!isSubmitter) {
        const member = await getDashboardMembership(dashboardId, session!.userId);
        if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
      }
    }

    const positions = await db.select().from(initiativeTeamPositionsTable)
      .where(eq(initiativeTeamPositionsTable.dashboardId, dashboardId))
      .orderBy(asc(initiativeTeamPositionsTable.layer), asc(initiativeTeamPositionsTable.order));

    const userIds = positions.map(p => p.assignedUserId).filter((id): id is number => id !== null);
    const users = userIds.length > 0
      ? await db.select({ id: usersTable.id, firstName: usersTable.firstName, lastName: usersTable.lastName, firstNameEn: usersTable.firstNameEn, lastNameEn: usersTable.lastNameEn, email: usersTable.email })
          .from(usersTable).where(inArray(usersTable.id, userIds))
      : [];
    const userMap = new Map(users.map(u => [u.id, u]));

    res.json(positions.map(p => {
      const u = p.assignedUserId ? userMap.get(p.assignedUserId) : null;
      const assignedUserName = u ? ([u.firstName, u.lastName].filter(Boolean).join(" ") || [u.firstNameEn, u.lastNameEn].filter(Boolean).join(" ")) : null;
      return {
        ...p,
        createdAt: p.createdAt.toISOString(),
        assignedUserName,
        assignedUserEmail: u?.email ?? null,
      };
    }));
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard GET team]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/:dashboardId/team/members", async (req: AuthedRequest, res: Response) => {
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

    const positions = await db.select().from(initiativeTeamPositionsTable)
      .where(and(eq(initiativeTeamPositionsTable.dashboardId, dashboardId)))
      .orderBy(asc(initiativeTeamPositionsTable.layer), asc(initiativeTeamPositionsTable.order));

    const assigned = positions.filter(p => p.assignedUserId !== null || p.assignedNameOverride !== null);
    const userIds = assigned.map(p => p.assignedUserId).filter((id): id is number => id !== null);
    const users = userIds.length > 0
      ? await db.select({ id: usersTable.id, firstName: usersTable.firstName, lastName: usersTable.lastName, firstNameEn: usersTable.firstNameEn, lastNameEn: usersTable.lastNameEn, email: usersTable.email })
          .from(usersTable).where(inArray(usersTable.id, userIds))
      : [];
    const userMap = new Map(users.map(u => [u.id, u]));

    res.json(assigned.map(p => {
      const u = p.assignedUserId ? userMap.get(p.assignedUserId) : null;
      const displayName = u
        ? ([u.firstName, u.lastName].filter(Boolean).join(" ") || [u.firstNameEn, u.lastNameEn].filter(Boolean).join(" "))
        : p.assignedNameOverride ?? null;
      return {
        positionId: p.id,
        positionTitle: p.title,
        positionTitleEn: p.titleEn,
        trackKey: p.trackKey,
        userId: p.assignedUserId,
        email: u?.email ?? null,
        name: displayName,
        layer: p.layer,
      };
    }));
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard GET team/members]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/:dashboardId/team/positions", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member || member.role !== "leader") { res.status(403).json({ error: "Only leaders can manage team positions" }); return; }
    if (!await assertNotLocked(dashboardId, res)) return;

    const { title, titleEn, layer, parentId, order, assignedNameOverride, trackKey } = (req.body ?? {}) as Record<string, unknown>;
    if (!title || typeof title !== "string") { res.status(400).json({ error: "title required" }); return; }

    const [inserted] = await db.insert(initiativeTeamPositionsTable).values({
      dashboardId,
      title: String(title),
      titleEn: typeof titleEn === "string" ? titleEn : "",
      layer: typeof layer === "number" ? layer : 2,
      parentId: typeof parentId === "number" ? parentId : null,
      order: typeof order === "number" ? order : 0,
      trackKey: typeof trackKey === "string" ? trackKey : null,
      assignedNameOverride: typeof assignedNameOverride === "string" ? assignedNameOverride : null,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session.userId,
      action: "team_position_created",
      detail: JSON.stringify({ positionId: inserted.id, title }),
    });

    res.json({ ...inserted, createdAt: inserted.createdAt.toISOString(), assignedUserName: null, assignedUserEmail: null });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard POST team position]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/team/positions/:positionId", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);
  const positionId = Number(req.params.positionId);

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member || member.role !== "leader") { res.status(403).json({ error: "Only leaders can update team positions" }); return; }
    if (!await assertNotLocked(dashboardId, res)) return;

    const body = (req.body ?? {}) as Record<string, unknown>;
    const updateData: Partial<typeof initiativeTeamPositionsTable.$inferInsert> = {};
    if (typeof body.title === "string") updateData.title = body.title;
    if (typeof body.titleEn === "string") updateData.titleEn = body.titleEn;
    if (typeof body.layer === "number") updateData.layer = body.layer;
    if (typeof body.order === "number") updateData.order = body.order;
    if (typeof body.trackKey === "string" || body.trackKey === null) updateData.trackKey = body.trackKey as string | null;
    if (typeof body.assignedNameOverride === "string" || body.assignedNameOverride === null) {
      updateData.assignedNameOverride = body.assignedNameOverride as string | null;
    }
    if ("assignedUserId" in body) {
      updateData.assignedUserId = typeof body.assignedUserId === "number" ? body.assignedUserId : null;
    }

    let resolvedUser: { id: number; firstName: string; lastName: string; firstNameEn: string; lastNameEn: string; email: string } | null = null;

    if (typeof body.email === "string" && body.email.includes("@")) {
      const emailRows = await db.select({ id: usersTable.id, firstName: usersTable.firstName, lastName: usersTable.lastName, firstNameEn: usersTable.firstNameEn, lastNameEn: usersTable.lastNameEn, email: usersTable.email })
        .from(usersTable).where(eq(usersTable.email, String(body.email))).limit(1);
      if (emailRows[0]) {
        resolvedUser = emailRows[0];
        updateData.assignedUserId = emailRows[0].id;
      }
    }

    if (typeof body.assignedUserId === "number" && !resolvedUser) {
      const userRows = await db.select({ id: usersTable.id, firstName: usersTable.firstName, lastName: usersTable.lastName, firstNameEn: usersTable.firstNameEn, lastNameEn: usersTable.lastNameEn, email: usersTable.email })
        .from(usersTable).where(eq(usersTable.id, body.assignedUserId)).limit(1);
      resolvedUser = userRows[0] ?? null;
    }

    const [updated] = await db.update(initiativeTeamPositionsTable)
      .set(updateData)
      .where(and(eq(initiativeTeamPositionsTable.id, positionId), eq(initiativeTeamPositionsTable.dashboardId, dashboardId)))
      .returning();

    if (!updated) { res.status(404).json({ error: "Position not found" }); return; }

    if (updated.assignedUserId) {
      await db.execute(sql`
        INSERT INTO initiative_members (dashboard_id, user_id, role)
        VALUES (${dashboardId}, ${updated.assignedUserId}, 'member')
        ON CONFLICT (dashboard_id, user_id) DO NOTHING
      `);
    }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session.userId,
      action: "team_position_updated",
      detail: JSON.stringify({ positionId, ...updateData }),
    });

    if (!resolvedUser && updated.assignedUserId) {
      const rows = await db.select({ id: usersTable.id, firstName: usersTable.firstName, lastName: usersTable.lastName, firstNameEn: usersTable.firstNameEn, lastNameEn: usersTable.lastNameEn, email: usersTable.email })
        .from(usersTable).where(eq(usersTable.id, updated.assignedUserId)).limit(1);
      resolvedUser = rows[0] ?? null;
    }

    const assignedUserName = resolvedUser
      ? ([resolvedUser.firstName, resolvedUser.lastName].filter(Boolean).join(" ") || [resolvedUser.firstNameEn, resolvedUser.lastNameEn].filter(Boolean).join(" "))
      : null;

    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), assignedUserName, assignedUserEmail: resolvedUser?.email ?? null });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard PATCH team position]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/initiative-dashboard/:dashboardId/team/positions/:positionId", requireUserAuth, async (req: AuthedRequest, res: Response) => {
  const session = req.userSession!;
  const dashboardId = Number(req.params.dashboardId);
  const positionId = Number(req.params.positionId);

  try {
    const member = await getDashboardMembership(dashboardId, session.userId);
    if (!member || member.role !== "leader") { res.status(403).json({ error: "Only leaders can delete team positions" }); return; }
    if (!await assertNotLocked(dashboardId, res)) return;

    const deleted = await db.delete(initiativeTeamPositionsTable)
      .where(and(eq(initiativeTeamPositionsTable.id, positionId), eq(initiativeTeamPositionsTable.dashboardId, dashboardId)))
      .returning({ id: initiativeTeamPositionsTable.id });

    if (deleted.length === 0) { res.status(404).json({ error: "Position not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session.userId,
      action: "team_position_deleted",
      detail: JSON.stringify({ positionId }),
    });

    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard DELETE team position]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Logs ────────────────────────────────────────────────────────────────────

router.get("/initiative-dashboard/:dashboardId/logs", async (req: AuthedRequest, res: Response) => {
  const adminToken = req.headers["x-admin-token"];
  const userToken = req.headers["x-user-token"];
  const adminSession = lookupAdminSession(adminToken);
  const userSession = lookupUserSession(userToken);

  if (!adminSession && !userSession) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    if (adminSession) {
      if (adminSession.role !== "admin" && adminSession.role !== "super_admin") {
        res.status(403).json({ error: "Insufficient admin role" }); return;
      }
    } else {
      const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
      const isSubmitter = initiative[0]?.userId === userSession!.userId;
      if (!isSubmitter) {
        const member = await getDashboardMembership(dashboardId, userSession!.userId);
        if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
      }
    }

    const typeParam = typeof req.query.type === "string" ? req.query.type
      : typeof req.query.category === "string" ? req.query.category : null;
    const whereClause = typeParam
      ? and(eq(initiativeLogsTable.dashboardId, dashboardId), eq(initiativeLogsTable.category, typeParam))
      : eq(initiativeLogsTable.dashboardId, dashboardId);

    const logs = await db.select().from(initiativeLogsTable)
      .where(whereClause)
      .orderBy(desc(initiativeLogsTable.createdAt))
      .limit(200);

    const actorIds = logs.map(l => l.actorUserId).filter((id): id is number => id !== null);
    const actors = actorIds.length > 0
      ? await db.select({ id: usersTable.id, firstName: usersTable.firstName, lastName: usersTable.lastName, firstNameEn: usersTable.firstNameEn, lastNameEn: usersTable.lastNameEn, email: usersTable.email })
          .from(usersTable).where(inArray(usersTable.id, actorIds))
      : [];
    const actorMap = new Map(actors.map(u => [u.id, u]));

    res.json(logs.map(l => {
      const actor = l.actorUserId ? actorMap.get(l.actorUserId) : null;
      const actorName = actor
        ? ([actor.firstName, actor.lastName].filter(Boolean).join(" ") || [actor.firstNameEn, actor.lastNameEn].filter(Boolean).join(" "))
        : null;
      return {
        ...l,
        createdAt: l.createdAt.toISOString(),
        actorName,
        actorEmail: actor?.email ?? null,
      };
    }));
  } catch (e) {
    req.log.error({ err: e }, "[initiative-dashboard GET logs]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Admin initiative dashboard endpoints ───────────────────────────────────

router.get("/admin/initiative-dashboards", requireRole("super_admin", "admin"), async (req, res) => {
  try {
    // Source of truth is the initiatives table filtered by Accepted status, so
    // every accepted initiative is guaranteed to show up here — even before a
    // dashboard record has been created for it. The dashboard row is joined in
    // when present so we can surface its slug/tracks/logs.
    const rows = await db
      .select({ initiative: initiativesTable, dashboard: initiativeDashboardsTable })
      .from(initiativesTable)
      .leftJoin(initiativeDashboardsTable, eq(initiativeDashboardsTable.initiativeId, initiativesTable.id))
      .where(eq(initiativesTable.status, "مقبولة"))
      .orderBy(desc(initiativesTable.createdAt));

    const dashboardIds = rows.map(r => r.dashboard?.id).filter((x): x is number => x != null);

    const memberRows = dashboardIds.length > 0
      ? await db.select().from(initiativeMembersTable)
          .where(and(
            inArray(initiativeMembersTable.dashboardId, dashboardIds),
            eq(initiativeMembersTable.role, "leader")
          ))
      : [];
    const leaderByDashboard = new Map(memberRows.map(m => [m.dashboardId, m.userId]));

    // Look up users for both dashboard leaders and the original submitter
    // (used as a fallback leader when no dashboard exists yet).
    const userIds = [...new Set([
      ...memberRows.map(m => m.userId),
      ...rows.map(r => r.initiative.userId).filter((x): x is number => x != null),
    ])];
    const users = userIds.length > 0
      ? await db.select({
          id: usersTable.id,
          firstName: usersTable.firstName,
          lastName: usersTable.lastName,
          firstNameEn: usersTable.firstNameEn,
          lastNameEn: usersTable.lastNameEn,
          email: usersTable.email,
        }).from(usersTable).where(inArray(usersTable.id, userIds))
      : [];
    const userMap = new Map(users.map(u => [u.id, u]));

    const lastLogRows = dashboardIds.length > 0
      ? await db.select({ dashboardId: initiativeLogsTable.dashboardId, createdAt: initiativeLogsTable.createdAt })
          .from(initiativeLogsTable)
          .where(inArray(initiativeLogsTable.dashboardId, dashboardIds))
          .orderBy(desc(initiativeLogsTable.createdAt))
      : [];
    const lastLogMap = new Map<number, string>();
    for (const log of lastLogRows) {
      if (!lastLogMap.has(log.dashboardId)) {
        lastLogMap.set(log.dashboardId, log.createdAt.toISOString());
      }
    }

    res.json(rows.map(({ initiative, dashboard }) => {
      const leaderId = dashboard ? leaderByDashboard.get(dashboard.id) : undefined;
      const effectiveLeaderId = leaderId ?? initiative.userId ?? null;
      const leader = effectiveLeaderId != null ? userMap.get(effectiveLeaderId) : null;
      const leaderName = leader
        ? ([leader.firstName, leader.lastName].filter(Boolean).join(" ") || [leader.firstNameEn, leader.lastNameEn].filter(Boolean).join(" "))
        : "";
      const tracks = dashboard
        ? (() => { try { return JSON.parse(dashboard.tracks) as string[]; } catch { return []; } })()
        : [];
      return {
        id: dashboard?.id ?? initiative.id,
        initiativeId: initiative.id,
        slug: dashboard?.slug ?? null,
        type: dashboard?.type ?? "",
        initiativeName: initiative.name,
        initiativeStatus: initiative.status,
        leaderName,
        leaderEmail: leader?.email ?? "",
        trackCount: tracks.length,
        lastLogAt: dashboard ? (lastLogMap.get(dashboard.id) ?? null) : null,
        createdAt: (dashboard?.createdAt ?? initiative.createdAt).toISOString(),
        hasDashboard: dashboard != null,
      };
    }));
  } catch (e) {
    req.log.error({ err: e }, "[admin GET initiative-dashboards]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/initiative-dashboards/by-slug/:slug", requireRole("super_admin", "admin"), async (req, res) => {
  const slug = String(req.params.slug ?? "");
  try {
    const rows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.slug, slug)).limit(1);
    const dashboard = rows[0];
    if (!dashboard) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashboard.initiativeId)).limit(1);
    const tracks = (() => { try { return JSON.parse(dashboard.tracks) as string[]; } catch { return []; } })();

    const memberRows = await db.select().from(initiativeMembersTable)
      .where(and(eq(initiativeMembersTable.dashboardId, dashboard.id), eq(initiativeMembersTable.role, "leader"))).limit(1);
    const leaderId = memberRows[0]?.userId;
    const leader = leaderId
      ? (await db.select().from(usersTable).where(eq(usersTable.id, leaderId)).limit(1))[0]
      : null;
    const leaderName = leader ? ([leader.firstName, leader.lastName].filter(Boolean).join(" ") || [leader.firstNameEn, leader.lastNameEn].filter(Boolean).join(" ")) : "";

    const phases = await db.select({ id: initiativePhasesTable.id, name: initiativePhasesTable.name, nameEn: initiativePhasesTable.nameEn, startDate: initiativePhasesTable.startDate, endDate: initiativePhasesTable.endDate, status: initiativePhasesTable.status, order: initiativePhasesTable.order })
      .from(initiativePhasesTable)
      .where(eq(initiativePhasesTable.dashboardId, dashboard.id))
      .orderBy(asc(initiativePhasesTable.order));

    res.json({
      id: dashboard.id,
      slug: dashboard.slug,
      type: dashboard.type,
      tracks,
      trackCount: tracks.length,
      setupComplete: dashboard.setupComplete,
      adminNotes: dashboard.adminNotes,
      editingLocked: dashboard.editingLocked,
      reviewedAt: dashboard.reviewedAt ?? null,
      adminRejected: dashboard.adminRejected,
      adminRejectionReason: dashboard.adminRejectionReason ?? null,
      createdAt: dashboard.createdAt.toISOString(),
      initiativeName: initiative[0]?.name ?? "",
      initiativeStatus: initiative[0]?.status ?? "",
      initiativeBudget: initiative[0]?.budget ?? "",
      leaderName,
      leaderEmail: leader?.email ?? "",
      phases,
    });
  } catch (e) {
    req.log.error({ err: e }, "[admin GET initiative-dashboard by-slug]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/initiative-dashboards/:dashboardId/status", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const { status } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof status !== "string") { res.status(400).json({ error: "status required" }); return; }

  try {
    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const initRows = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
    if (!initRows[0]) { res.status(404).json({ error: "Initiative not found" }); return; }
    const current = initRows[0];

    // Mirror the rules from /admin/initiatives/:id so this dashboard-side
    // status route cannot bypass them: rejection deletes (cascading dashboards
    // + clearing draft); once accepted, no further status change is allowed.
    if (status === "مرفوضة") {
      const ownerId = current.userId;
      await db.transaction(async (tx) => {
        await tx.delete(initiativesTable).where(eq(initiativesTable.id, current.id));
        if (ownerId != null) {
          await tx.delete(initiativeDraftsTable).where(eq(initiativeDraftsTable.userId, ownerId));
        }
      });
      res.json({ initiativeStatus: "مرفوضة", deleted: true });
      return;
    }

    if (current.status === "مقبولة" && status !== "مقبولة") {
      res.status(409).json({ error: "Cannot change status: initiative is already accepted." });
      return;
    }

    const [updatedInit] = await db.update(initiativesTable)
      .set({ status })
      .where(eq(initiativesTable.id, dashRows[0].initiativeId))
      .returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_status_changed",
      category: "admin",
      detail: JSON.stringify({ status }),
    });

    res.json({ initiativeStatus: updatedInit?.status ?? status });
  } catch (e) {
    req.log.error({ err: e }, "[admin PATCH initiative status]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/initiative-dashboards/:dashboardId/notes", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const { note } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof note !== "string") { res.status(400).json({ error: "note required" }); return; }

  try {
    const [updated] = await db.update(initiativeDashboardsTable)
      .set({ adminNotes: note.trim() })
      .where(eq(initiativeDashboardsTable.id, dashboardId))
      .returning();
    if (!updated) { res.status(404).json({ error: "Dashboard not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_note_saved",
      category: "admin",
      detail: JSON.stringify({ noteLength: note.trim().length }),
    });
    res.json({ adminNotes: updated.adminNotes });
  } catch (e) {
    req.log.error({ err: e }, "[admin POST initiative note]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/initiative-dashboards/:dashboardId/lock", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const { locked } = (req.body ?? {}) as Record<string, unknown>;

  try {
    const [updated] = await db.update(initiativeDashboardsTable)
      .set({ editingLocked: !!locked })
      .where(eq(initiativeDashboardsTable.id, dashboardId))
      .returning();
    if (!updated) { res.status(404).json({ error: "Dashboard not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_lock_toggled",
      category: "admin",
      detail: JSON.stringify({ locked: !!locked }),
    });
    res.json({ editingLocked: updated.editingLocked });
  } catch (e) {
    req.log.error({ err: e }, "[admin POST initiative lock]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Event Lifecycle (admin) ─────────────────────────────────────────────────

const VALID_LIFECYCLE = new Set(["before_event", "during_event", "after_event"]);

router.patch("/admin/initiative-dashboards/:dashboardId/lifecycle", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const { lifecycle } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof lifecycle !== "string" || !VALID_LIFECYCLE.has(lifecycle)) {
    res.status(400).json({ error: "lifecycle must be one of: before_event, during_event, after_event" });
    return;
  }

  try {
    const [updated] = await db.update(initiativeDashboardsTable)
      .set({ eventLifecycle: lifecycle })
      .where(eq(initiativeDashboardsTable.id, dashboardId))
      .returning();
    if (!updated) { res.status(404).json({ error: "Dashboard not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_lifecycle_changed",
      category: "admin",
      detail: JSON.stringify({ lifecycle }),
    });

    res.json({ eventLifecycle: updated.eventLifecycle });
  } catch (e) {
    req.log.error({ err: e }, "[admin PATCH initiative lifecycle]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Budget Sources (members read; admin writes) ─────────────────────────────

router.get("/initiative-dashboard/:dashboardId/budget-sources", async (req: AuthedRequest, res: Response) => {
  const adminToken = req.headers["x-admin-token"];
  const userToken = req.headers["x-user-token"];
  const adminSession = lookupAdminSession(adminToken);
  const session = lookupUserSession(userToken);
  if (!adminSession && !session) { res.status(401).json({ error: "Unauthorized" }); return; }

  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  try {
    const dashRows = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    if (!adminSession) {
      const initiative = await db.select().from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
      const isSubmitter = initiative[0]?.userId === session!.userId;
      if (!isSubmitter) {
        const member = await getDashboardMembership(dashboardId, session!.userId);
        if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
      }
    }

    const sources = await db.select().from(initiativeBudgetSourcesTable)
      .where(eq(initiativeBudgetSourcesTable.dashboardId, dashboardId))
      .orderBy(desc(initiativeBudgetSourcesTable.createdAt));

    res.json(sources.map(s => ({ ...s, createdAt: s.createdAt.toISOString() })));
  } catch (e) {
    req.log.error({ err: e }, "[GET budget-sources]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/initiative-dashboards/:dashboardId/budget-sources", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const { sourceType, sourceName, amount } = (req.body ?? {}) as Record<string, unknown>;

  const type = typeof sourceType === "string" && ["deanship", "sponsorship", "other"].includes(sourceType) ? sourceType : "other";
  const name = typeof sourceName === "string" ? sourceName.trim() : "";
  const amt = typeof amount === "string" ? amount.trim() : (typeof amount === "number" ? String(amount) : "");
  if (!name) { res.status(400).json({ error: "sourceName required" }); return; }
  if (!amt || isNaN(Number(amt)) || Number(amt) < 0) { res.status(400).json({ error: "amount must be a non-negative number" }); return; }

  try {
    const dashRows = await db.select({ id: initiativeDashboardsTable.id })
      .from(initiativeDashboardsTable)
      .where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const [inserted] = await db.insert(initiativeBudgetSourcesTable).values({
      dashboardId,
      sourceType: type,
      sourceName: name,
      amount: amt,
      approvalStatus: "approved",
      addedByAdminId: req.adminUser?.userId ?? null,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_budget_source_added",
      category: "admin",
      detail: JSON.stringify({ sourceType: type, sourceName: name, amount: amt }),
    });

    res.json({ ...inserted, createdAt: inserted.createdAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[POST budget-source]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Budget Distributions (admin sets per-category allocation) ────────────────

router.get("/initiative-dashboard/:dashboardId/budget-distributions", async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  try {
    const adminSession = lookupAdminSession(req.headers["x-admin-token"]);
    if (!adminSession) {
      const userSession = lookupUserSession(req.headers["x-user-token"]);
      if (!userSession) { res.status(401).json({ error: "Unauthorized" }); return; }
      // Allow dashboard members OR the initiative submitter (same pattern as budget-sources)
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member) {
        // Check if user is submitter of the underlying initiative
        const dashRow = await db.select({ initiativeId: initiativeDashboardsTable.initiativeId })
          .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
        if (!dashRow[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }
        const init = await db.select({ userId: initiativesTable.userId })
          .from(initiativesTable).where(eq(initiativesTable.id, dashRow[0].initiativeId)).limit(1);
        if (!init[0] || init[0].userId !== userSession.userId) {
          res.status(403).json({ error: "Forbidden" }); return;
        }
      }
    }
    const rows = await db.select().from(initiativeBudgetDistributionsTable)
      .where(eq(initiativeBudgetDistributionsTable.dashboardId, dashboardId))
      .orderBy(asc(initiativeBudgetDistributionsTable.category));
    res.json(rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() })));
  } catch (e) {
    req.log.error({ err: e }, "[GET budget-distributions]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/admin/initiative-dashboards/:dashboardId/budget-distributions", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const body = (req.body ?? {}) as Record<string, unknown>;
  const distributions = body.distributions;
  if (!Array.isArray(distributions)) { res.status(400).json({ error: "distributions array required" }); return; }

  const ALLOWED = new Set(["marketing","operations","logistics","finance","public_relations","tech","event_design","sponsorship","ticketing","volunteer_management","media","content","partnerships","other"]);
  const normalized: Array<{ category: string; amount: string; note: string | null }> = [];
  for (const item of distributions) {
    const d = item as Record<string, unknown>;
    const cat = typeof d.category === "string" ? d.category.trim() : "";
    const amt = typeof d.amount === "string" ? d.amount.trim() : (typeof d.amount === "number" ? String(d.amount) : "0");
    const note = typeof d.note === "string" ? d.note.trim() || null : null;
    if (!ALLOWED.has(cat)) { res.status(400).json({ error: `Invalid category "${cat}"` }); return; }
    if (isNaN(Number(amt)) || Number(amt) < 0) { res.status(400).json({ error: `Amount for "${cat}" must be non-negative` }); return; }
    normalized.push({ category: cat, amount: amt, note });
  }

  try {
    const dashRows = await db.select({ id: initiativeDashboardsTable.id }).from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    // Validate total allocation does not exceed confirmed funding
    const sourceRows = await db.select({ amount: initiativeBudgetSourcesTable.amount })
      .from(initiativeBudgetSourcesTable)
      .where(eq(initiativeBudgetSourcesTable.dashboardId, dashboardId));
    const confirmedTotal = sourceRows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
    const allocTotal = normalized.reduce((s, n) => s + (parseFloat(n.amount) || 0), 0);
    if (allocTotal > confirmedTotal + 0.01) {
      res.status(400).json({
        error: `Total allocation (${allocTotal.toLocaleString()} SAR) exceeds confirmed funding (${confirmedTotal.toLocaleString()} SAR). Reduce allocations or add more funding sources.`,
        code: "OVER_ALLOCATED",
        allocated: allocTotal,
        confirmed: confirmedTotal,
      });
      return;
    }

    await db.delete(initiativeBudgetDistributionsTable).where(eq(initiativeBudgetDistributionsTable.dashboardId, dashboardId));
    let inserted: typeof initiativeBudgetDistributionsTable.$inferSelect[] = [];
    if (normalized.length > 0) {
      inserted = await db.insert(initiativeBudgetDistributionsTable).values(
        normalized.map(n => ({ dashboardId, category: n.category, amount: n.amount, note: n.note, setByAdminId: req.adminUser?.userId ?? null }))
      ).returning();
    }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_budget_distributions_updated",
      category: "admin",
      detail: JSON.stringify({ count: normalized.length }),
    });

    res.json(inserted.map(r => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() })));
  } catch (e) {
    req.log.error({ err: e }, "[PUT budget-distributions]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Budget Distribution CRUD (individual rows) ──────────────────────────────

const DIST_ALLOWED = new Set(["marketing","operations","logistics","finance","public_relations","tech","event_design","sponsorship","ticketing","volunteer_management","media","content","partnerships","other"]);

function parseDistBody(body: Record<string, unknown>): { category: string; amount: string; note: string | null } | { error: string } {
  const cat = typeof body.category === "string" ? body.category.trim() : "";
  const amt = typeof body.amount === "string" ? body.amount.trim() : (typeof body.amount === "number" ? String(body.amount) : "");
  const note = typeof body.note === "string" ? body.note.trim() || null : null;
  if (!DIST_ALLOWED.has(cat)) return { error: `Invalid category "${cat}"` };
  if (!amt || isNaN(Number(amt)) || Number(amt) < 0) return { error: "amount must be a non-negative number" };
  return { category: cat, amount: amt, note };
}

async function checkDistOverAlloc(dashboardId: number, excludeId: number | null, addAmount: number, db2: typeof db): Promise<{ error: string; code: string; allocated: number; confirmed: number } | null> {
  const sourceRows = await db2.select({ amount: initiativeBudgetSourcesTable.amount })
    .from(initiativeBudgetSourcesTable).where(eq(initiativeBudgetSourcesTable.dashboardId, dashboardId));
  const confirmedTotal = sourceRows.reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const existingRows = await db2.select({ id: initiativeBudgetDistributionsTable.id, amount: initiativeBudgetDistributionsTable.amount })
    .from(initiativeBudgetDistributionsTable).where(eq(initiativeBudgetDistributionsTable.dashboardId, dashboardId));
  const existingTotal = existingRows.filter(r => r.id !== excludeId).reduce((s, r) => s + (parseFloat(r.amount) || 0), 0);
  const allocTotal = existingTotal + addAmount;
  if (allocTotal > confirmedTotal + 0.01) {
    return { error: `Total allocation (${allocTotal.toLocaleString()} SAR) exceeds confirmed funding (${confirmedTotal.toLocaleString()} SAR).`, code: "OVER_ALLOCATED", allocated: allocTotal, confirmed: confirmedTotal };
  }
  return null;
}

router.post("/admin/initiative-dashboards/:dashboardId/budget-distributions", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const parsed = parseDistBody((req.body ?? {}) as Record<string, unknown>);
  if ("error" in parsed) { res.status(400).json({ error: parsed.error }); return; }
  try {
    const dashRows = await db.select({ id: initiativeDashboardsTable.id }).from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }
    const overErr = await checkDistOverAlloc(dashboardId, null, parseFloat(parsed.amount), db);
    if (overErr) { res.status(400).json(overErr); return; }
    const [inserted] = await db.insert(initiativeBudgetDistributionsTable).values({
      dashboardId, category: parsed.category, amount: parsed.amount, note: parsed.note, setByAdminId: req.adminUser?.userId ?? null,
    }).returning();
    await db.insert(initiativeLogsTable).values({ dashboardId, actorUserId: req.adminUser?.userId ?? null, action: "admin_budget_distribution_added", category: "admin", detail: JSON.stringify({ category: parsed.category, amount: parsed.amount }) });
    res.status(201).json({ ...inserted, createdAt: inserted.createdAt.toISOString(), updatedAt: inserted.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[POST budget-distribution]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/initiative-dashboards/:dashboardId/budget-distributions/:distId", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const distId = Number(req.params.distId);
  const body = (req.body ?? {}) as Record<string, unknown>;
  const amt = typeof body.amount === "string" ? body.amount.trim() : (typeof body.amount === "number" ? String(body.amount) : null);
  const note = typeof body.note === "string" ? body.note.trim() || null : undefined;
  if (amt !== null && (isNaN(Number(amt)) || Number(amt) < 0)) { res.status(400).json({ error: "amount must be non-negative" }); return; }
  try {
    const existing = await db.select().from(initiativeBudgetDistributionsTable).where(and(eq(initiativeBudgetDistributionsTable.id, distId), eq(initiativeBudgetDistributionsTable.dashboardId, dashboardId))).limit(1);
    if (!existing[0]) { res.status(404).json({ error: "Distribution row not found" }); return; }
    const newAmount = amt !== null ? parseFloat(amt) : parseFloat(existing[0].amount);
    const overErr = await checkDistOverAlloc(dashboardId, distId, newAmount, db);
    if (overErr) { res.status(400).json(overErr); return; }
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (amt !== null) updates.amount = amt;
    if (note !== undefined) updates.note = note;
    const [updated] = await db.update(initiativeBudgetDistributionsTable).set(updates).where(eq(initiativeBudgetDistributionsTable.id, distId)).returning();
    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[PATCH budget-distribution]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/initiative-dashboards/:dashboardId/budget-distributions/:distId", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const distId = Number(req.params.distId);
  try {
    const [deleted] = await db.delete(initiativeBudgetDistributionsTable)
      .where(and(eq(initiativeBudgetDistributionsTable.id, distId), eq(initiativeBudgetDistributionsTable.dashboardId, dashboardId)))
      .returning();
    if (!deleted) { res.status(404).json({ error: "Distribution row not found" }); return; }
    await db.insert(initiativeLogsTable).values({ dashboardId, actorUserId: req.adminUser?.userId ?? null, action: "admin_budget_distribution_deleted", category: "admin", detail: JSON.stringify({ category: deleted.category }) });
    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "[DELETE budget-distribution]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Finance Entry approve/reject (user-side — leader/finance_lead can also approve) ──

router.patch("/initiative-dashboard/:dashboardId/finance/:entryId/approve", async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const entryId = Number(req.params.entryId);
  try {
    const adminSession = lookupAdminSession(req.headers["x-admin-token"]);
    let actorUserId: number | null = null;
    if (adminSession) {
      actorUserId = adminSession.userId;
    } else {
      const userSession = lookupUserSession(req.headers["x-user-token"]);
      if (!userSession) { res.status(401).json({ error: "Unauthorized" }); return; }
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member || !["leader", "finance_lead"].includes(member.role)) {
        res.status(403).json({ error: "Only leader or finance_lead can approve finance entries" }); return;
      }
      actorUserId = userSession.userId;
    }
    const [updated] = await db.update(initiativeFinanceEntriesTable)
      .set({ approvalStatus: "approved", updatedAt: new Date() })
      .where(and(eq(initiativeFinanceEntriesTable.id, entryId), eq(initiativeFinanceEntriesTable.dashboardId, dashboardId)))
      .returning();
    if (!updated) { res.status(404).json({ error: "Finance entry not found" }); return; }
    await db.insert(initiativeLogsTable).values({
      dashboardId, actorUserId,
      action: "finance_entry_approved", category: "finance",
      detail: JSON.stringify({ entryId, itemName: updated.itemName }),
    });
    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[PATCH finance/approve]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/finance/:entryId/reject", async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const entryId = Number(req.params.entryId);
  const reason = typeof (req.body as Record<string, unknown>)?.reason === "string"
    ? ((req.body as Record<string, unknown>).reason as string).trim() : "";
  if (!reason) { res.status(400).json({ error: "Rejection reason is required" }); return; }
  try {
    const adminSession = lookupAdminSession(req.headers["x-admin-token"]);
    let actorUserId: number | null = null;
    if (adminSession) {
      actorUserId = adminSession.userId;
    } else {
      const userSession = lookupUserSession(req.headers["x-user-token"]);
      if (!userSession) { res.status(401).json({ error: "Unauthorized" }); return; }
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (!member || !["leader", "finance_lead"].includes(member.role)) {
        res.status(403).json({ error: "Only leader or finance_lead can reject finance entries" }); return;
      }
      actorUserId = userSession.userId;
    }
    const [updated] = await db.update(initiativeFinanceEntriesTable)
      .set({ approvalStatus: "rejected", rejectionReason: reason, updatedAt: new Date() })
      .where(and(eq(initiativeFinanceEntriesTable.id, entryId), eq(initiativeFinanceEntriesTable.dashboardId, dashboardId)))
      .returning();
    if (!updated) { res.status(404).json({ error: "Finance entry not found" }); return; }
    await db.insert(initiativeLogsTable).values({
      dashboardId, actorUserId,
      action: "finance_entry_rejected", category: "finance",
      detail: JSON.stringify({ entryId, itemName: updated.itemName, reason }),
    });
    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[PATCH finance/reject]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/initiative-dashboards/:dashboardId/budget-sources/:sourceId", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const sourceId = Number(req.params.sourceId);
  const body = (req.body ?? {}) as Record<string, unknown>;
  const ALLOWED_TYPES = new Set(["deanship", "sponsorship", "other"]);
  const updates: Record<string, unknown> = {};
  if (typeof body.sourceType === "string" && ALLOWED_TYPES.has(body.sourceType)) updates.sourceType = body.sourceType;
  if (typeof body.sourceName === "string" && body.sourceName.trim()) updates.sourceName = body.sourceName.trim();
  if (typeof body.amount === "string" || typeof body.amount === "number") {
    const amt = String(body.amount).trim();
    if (!isNaN(Number(amt)) && Number(amt) >= 0) updates.amount = amt;
  }
  if (Object.keys(updates).length === 0) { res.status(400).json({ error: "No valid fields to update" }); return; }
  try {
    const [updated] = await db.update(initiativeBudgetSourcesTable)
      .set(updates as Partial<typeof initiativeBudgetSourcesTable.$inferInsert>)
      .where(and(eq(initiativeBudgetSourcesTable.id, sourceId), eq(initiativeBudgetSourcesTable.dashboardId, dashboardId)))
      .returning();
    if (!updated) { res.status(404).json({ error: "Budget source not found" }); return; }
    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_budget_source_updated",
      category: "admin",
      detail: JSON.stringify({ sourceId, sourceName: updated.sourceName }),
    });
    res.json({ ...updated, createdAt: updated.createdAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[PATCH budget-source]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/admin/initiative-dashboards/:dashboardId/budget-sources/:sourceId", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const sourceId = Number(req.params.sourceId);

  try {
    const [deleted] = await db.delete(initiativeBudgetSourcesTable)
      .where(and(eq(initiativeBudgetSourcesTable.id, sourceId), eq(initiativeBudgetSourcesTable.dashboardId, dashboardId)))
      .returning();
    if (!deleted) { res.status(404).json({ error: "Budget source not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_budget_source_removed",
      category: "admin",
      detail: JSON.stringify({ sourceId, sourceType: deleted.sourceType, sourceName: deleted.sourceName, amount: deleted.amount }),
    });

    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "[DELETE budget-source]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/initiative-dashboards/:dashboardId/mark-reviewed", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);

  try {
    const now = new Date().toISOString();
    const [updated] = await db.update(initiativeDashboardsTable)
      .set({ reviewedAt: now, reviewedByAdminId: req.adminUser?.userId ?? null })
      .where(eq(initiativeDashboardsTable.id, dashboardId))
      .returning();
    if (!updated) { res.status(404).json({ error: "Dashboard not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_reviewed",
      category: "admin",
      detail: JSON.stringify({ reviewedAt: now }),
    });
    res.json({ reviewedAt: updated.reviewedAt });
  } catch (e) {
    req.log.error({ err: e }, "[admin POST initiative mark-reviewed]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/initiative-dashboards/:dashboardId/finance/:entryId/approve", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const entryId = Number(req.params.entryId);

  try {
    const [updated] = await db.update(initiativeFinanceEntriesTable)
      .set({ approvalStatus: "approved", updatedAt: new Date() })
      .where(and(eq(initiativeFinanceEntriesTable.id, entryId), eq(initiativeFinanceEntriesTable.dashboardId, dashboardId)))
      .returning();
    if (!updated) { res.status(404).json({ error: "Finance entry not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_finance_approved",
      category: "admin",
      detail: JSON.stringify({ entryId, itemName: updated.itemName }),
    });

    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[admin PATCH finance approve]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/admin/initiative-dashboards/:dashboardId/finance/:entryId/reject", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const entryId = Number(req.params.entryId);
  const { reason } = (req.body ?? {}) as Record<string, unknown>;
  const reasonStr = typeof reason === "string" ? reason.trim() : "";
  if (!reasonStr) { res.status(400).json({ error: "Rejection reason is required" }); return; }

  try {
    const [updated] = await db.update(initiativeFinanceEntriesTable)
      .set({ approvalStatus: "rejected", rejectionReason: reasonStr, updatedAt: new Date() })
      .where(and(eq(initiativeFinanceEntriesTable.id, entryId), eq(initiativeFinanceEntriesTable.dashboardId, dashboardId)))
      .returning();
    if (!updated) { res.status(404).json({ error: "Finance entry not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_finance_rejected",
      category: "admin",
      detail: JSON.stringify({ entryId, itemName: updated.itemName, reason }),
    });

    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[admin PATCH finance reject]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/initiative-dashboards/:dashboardId/finance", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);

  try {
    const entries = await db.select().from(initiativeFinanceEntriesTable)
      .where(eq(initiativeFinanceEntriesTable.dashboardId, dashboardId))
      .orderBy(asc(initiativeFinanceEntriesTable.createdAt));

    res.json(entries.map(e => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
      updatedAt: e.updatedAt.toISOString(),
    })));
  } catch (e) {
    req.log.error({ err: e }, "[admin GET initiative finance]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/initiative-dashboards/:dashboardId/finance", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);

  try {
    const dashRows = await db.select({ id: initiativeDashboardsTable.id })
      .from(initiativeDashboardsTable)
      .where(eq(initiativeDashboardsTable.id, dashboardId))
      .limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const v = validateFinanceEntryPayload((req.body ?? {}) as Record<string, unknown>, "create");
    if (!v.ok) { res.status(400).json({ error: v.error }); return; }

    const [inserted] = await db.insert(initiativeFinanceEntriesTable).values({
      dashboardId,
      ...v.normalized,
      estimatedCost: v.normalized.cost as string,
      approvalStatus: "approved",
      createdByUserId: req.adminUser?.userId ?? null,
    } as typeof initiativeFinanceEntriesTable.$inferInsert).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_finance_entry_created",
      category: "admin",
      detail: JSON.stringify({ entryId: inserted.id, itemName: inserted.itemName }),
    });

    let final = inserted;
    const initiativeName = await getInitiativeNameForDashboard(dashboardId);
    const recordId = await pushFinanceEntry(inserted, initiativeName);
    if (recordId && recordId !== inserted.airtableRecordId) {
      const [withAirtable] = await db.update(initiativeFinanceEntriesTable)
        .set({ airtableRecordId: recordId })
        .where(eq(initiativeFinanceEntriesTable.id, inserted.id))
        .returning();
      if (withAirtable) final = withAirtable;
    }

    res.json({ ...final, createdAt: final.createdAt.toISOString(), updatedAt: final.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[admin POST initiative finance]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Admin sets/unsets the linked Google Sheet / Excel URL for an initiative dashboard.
router.patch("/admin/initiative-dashboards/:dashboardId/finance-sheet", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  const { url } = (req.body ?? {}) as Record<string, unknown>;
  if (url !== null && (typeof url !== "string" || (url.length > 0 && !/^https?:\/\//i.test(url)))) {
    res.status(400).json({ error: "url must be an http(s) link or null" });
    return;
  }

  try {
    const [updated] = await db.update(initiativeDashboardsTable)
      .set({ financeSheetUrl: url ? String(url).trim() : null })
      .where(eq(initiativeDashboardsTable.id, dashboardId))
      .returning();
    if (!updated) { res.status(404).json({ error: "Dashboard not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_finance_sheet_url_set",
      category: "admin",
      detail: JSON.stringify({ url: updated.financeSheetUrl }),
    });

    res.json({ ok: true, financeSheetUrl: updated.financeSheetUrl });
  } catch (e) {
    req.log.error({ err: e }, "[admin PATCH finance-sheet]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// Live two-way sync with Airtable. Push: re-uploads every finance entry for this
// dashboard to the Airtable "Finance" table (creating or updating by Entry ID).
// Pull: reads the Airtable rows back so the admin UI can show what's currently
// in the live sheet.
router.post("/admin/initiative-dashboards/:dashboardId/finance-sheet/sync", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isFinite(dashboardId)) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  if (!isAirtableConfigured()) {
    res.status(503).json({ error: "Airtable is not configured. Set AIRTABLE_API_KEY and AIRTABLE_BASE_ID." });
    return;
  }

  try {
    const [dashboard] = await db.select().from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashboard) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const entries = await db.select().from(initiativeFinanceEntriesTable)
      .where(eq(initiativeFinanceEntriesTable.dashboardId, dashboardId));

    const initiativeName = await getInitiativeNameForDashboard(dashboardId);
    const bulk = await pushFinanceEntriesBulk(entries, initiativeName);
    for (const entry of entries) {
      const recordId = bulk.recordIdByEntryId.get(entry.id);
      if (recordId && recordId !== entry.airtableRecordId) {
        await db.update(initiativeFinanceEntriesTable)
          .set({ airtableRecordId: recordId })
          .where(eq(initiativeFinanceEntriesTable.id, entry.id));
      }
    }
    const pushed = bulk.pushed;
    const failed = bulk.failed;

    const airtableRows = await listFinanceRows(dashboardId);

    // Reconcile Airtable → DB for editable fields. For each Airtable row that
    // matches a local entry by Entry ID and dashboard, apply any value
    // differences back to Postgres so direct Airtable edits flow into the
    // website. Server-managed fields (approval status, timestamps,
    // dashboardId, createdByUserId) are never overwritten.
    const localById = new Map(entries.map(e => [e.id, e]));
    let pulled = 0;
    const orphanedAirtableRows: Array<{ recordId: string; entryId: number | null }> = [];
    for (const row of airtableRows) {
      if (row.entryId == null) {
        orphanedAirtableRows.push({ recordId: row.recordId, entryId: null });
        continue;
      }
      const local = localById.get(row.entryId);
      if (!local) {
        orphanedAirtableRows.push({ recordId: row.recordId, entryId: row.entryId });
        continue;
      }
      const updates = airtableRowToLocalUpdate(row);
      const diff: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(updates)) {
        const localVal = (local as unknown as Record<string, unknown>)[k];
        if (v !== localVal && !(v == null && localVal == null)) diff[k] = v;
      }
      if (Object.keys(diff).length > 0) {
        diff.updatedAt = new Date();
        await db.update(initiativeFinanceEntriesTable)
          .set(diff as Partial<typeof initiativeFinanceEntriesTable.$inferInsert>)
          .where(eq(initiativeFinanceEntriesTable.id, local.id));
        pulled += 1;
      }
    }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      category: "admin",
      action: "admin_finance_airtable_sync",
      detail: JSON.stringify({ pushed, failed, pulled, airtableRowCount: airtableRows.length, orphaned: orphanedAirtableRows.length }),
    });

    res.json({
      ok: true,
      provider: "airtable",
      pushed,
      failed,
      pulled,
      airtableRowCount: airtableRows.length,
      orphanedAirtableRows,
      airtableRows: airtableRows.slice(0, 25),
    });
  } catch (e) {
    req.log.error({ err: e }, "[admin POST finance-sheet/sync]");
    res.status(500).json({ error: "Internal server error", detail: e instanceof Error ? e.message : String(e) });
  }
});

router.post("/admin/initiative-dashboards/:dashboardId/reject", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const { reason } = (req.body ?? {}) as Record<string, unknown>;

  if (!reason || typeof reason !== "string" || !reason.trim()) {
    res.status(400).json({ error: "reason is required" });
    return;
  }

  try {
    const [updated] = await db.update(initiativeDashboardsTable)
      .set({ adminRejected: true, adminRejectionReason: reason.trim(), reviewedAt: new Date().toISOString(), reviewedByAdminId: req.adminUser?.userId ?? null })
      .where(eq(initiativeDashboardsTable.id, dashboardId))
      .returning();
    if (!updated) { res.status(404).json({ error: "Dashboard not found" }); return; }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: req.adminUser?.userId ?? null,
      action: "admin_initiative_rejected",
      category: "admin",
      detail: JSON.stringify({ reason: reason.trim() }),
    });

    res.json({ adminRejected: updated.adminRejected, adminRejectionReason: updated.adminRejectionReason, reviewedAt: updated.reviewedAt });
  } catch (e) {
    req.log.error({ err: e }, "[admin POST initiative reject]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/initiative-dashboards/:dashboardId/phases", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);

  try {
    const phases = await db.select().from(initiativePhasesTable)
      .where(eq(initiativePhasesTable.dashboardId, dashboardId))
      .orderBy(asc(initiativePhasesTable.order));

    res.json(phases.map(p => ({
      id: p.id,
      name: p.name,
      nameEn: p.nameEn,
      startDate: p.startDate,
      endDate: p.endDate,
      status: p.status,
      order: p.order,
    })));
  } catch (e) {
    req.log.error({ err: e }, "[admin GET initiative phases]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/:dashboardId/notes", async (req: AuthedRequest, res: Response) => {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  let authorized = false;
  if (adminToken) {
    const session = lookupAdminSession(adminToken);
    if (session && (session.role === "super_admin" || session.role === "admin")) authorized = true;
  }
  if (!authorized && token) {
    const userSession = lookupUserSession(token);
    if (userSession) {
      const member = await getDashboardMembership(dashboardId, userSession.userId);
      if (member) authorized = true;
    }
  }
  if (!authorized) { res.status(401).json({ error: "Unauthorized" }); return; }

  try {
    const notes = await db.select({
      id: initiativeNotesTable.id,
      dashboardId: initiativeNotesTable.dashboardId,
      content: initiativeNotesTable.content,
      context: initiativeNotesTable.context,
      authorId: initiativeNotesTable.authorId,
      createdAt: initiativeNotesTable.createdAt,
      updatedAt: initiativeNotesTable.updatedAt,
    }).from(initiativeNotesTable)
      .where(eq(initiativeNotesTable.dashboardId, dashboardId))
      .orderBy(desc(initiativeNotesTable.createdAt));
    res.json(notes.map(n => ({ ...n, createdAt: n.createdAt.toISOString(), updatedAt: n.updatedAt.toISOString() })));
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative notes]");
    res.status(500).json({ error: "Internal server error" });
  }
});

const BASE_NOTE_CONTEXTS = ["general", "timeline", "finance", "team", "marketing", "operations"];
const DEFAULT_CONTEXT = "general";

function sanitizeContext(ctx: unknown, allowedTrackKeys: string[] = []): string {
  if (typeof ctx !== "string") return DEFAULT_CONTEXT;
  const v = ctx.trim().toLowerCase();
  if (BASE_NOTE_CONTEXTS.includes(v)) return v;
  if (allowedTrackKeys.includes(v)) return v;
  return DEFAULT_CONTEXT;
}

async function getDashboardTracks(dashboardId: number): Promise<string[]> {
  const rows = await db.select({ tracks: initiativeDashboardsTable.tracks })
    .from(initiativeDashboardsTable)
    .where(eq(initiativeDashboardsTable.id, dashboardId))
    .limit(1);
  if (!rows[0]) return [];
  try { return JSON.parse(rows[0].tracks) as string[]; } catch { return []; }
}

router.post("/initiative-dashboard/:dashboardId/notes", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }
  const { content, context } = (req.body ?? {}) as { content?: unknown; context?: unknown };
  if (typeof content !== "string" || !content.trim()) { res.status(400).json({ error: "content required" }); return; }

  const adminSession = lookupAdminSession(req.headers["x-admin-token"]);
  const authorId = adminSession?.userId ?? null;

  try {
    const trackKeys = await getDashboardTracks(dashboardId);
    const [note] = await db.insert(initiativeNotesTable).values({
      dashboardId,
      content: content.trim(),
      context: sanitizeContext(context, trackKeys),
      authorId,
    }).returning();
    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: authorId,
      action: "admin_note_added",
      category: "admin",
      detail: JSON.stringify({ context: note.context }),
    });
    res.json({ ...note, createdAt: note.createdAt.toISOString(), updatedAt: note.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[POST initiative note]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/notes/:noteId", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const noteId = Number(req.params.noteId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0 || !Number.isInteger(noteId) || noteId <= 0) {
    res.status(400).json({ error: "Invalid id" }); return;
  }
  const { content, context } = (req.body ?? {}) as { content?: unknown; context?: unknown };
  if (typeof content !== "string" || !content.trim()) { res.status(400).json({ error: "content required" }); return; }

  try {
    const trackKeys = await getDashboardTracks(dashboardId);
    const [updated] = await db.update(initiativeNotesTable)
      .set({
        content: content.trim(),
        context: sanitizeContext(context, trackKeys),
        updatedAt: new Date(),
      })
      .where(and(eq(initiativeNotesTable.id, noteId), eq(initiativeNotesTable.dashboardId, dashboardId)))
      .returning();
    if (!updated) { res.status(404).json({ error: "Note not found" }); return; }
    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), updatedAt: updated.updatedAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[PATCH initiative note]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/initiative-dashboard/:dashboardId/notes/:noteId", requireRole("super_admin", "admin"), async (req, res) => {
  const dashboardId = Number(req.params.dashboardId);
  const noteId = Number(req.params.noteId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0 || !Number.isInteger(noteId) || noteId <= 0) {
    res.status(400).json({ error: "Invalid id" }); return;
  }
  try {
    await db.delete(initiativeNotesTable)
      .where(and(eq(initiativeNotesTable.id, noteId), eq(initiativeNotesTable.dashboardId, dashboardId)));
    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "[DELETE initiative note]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ─── Chat ────────────────────────────────────────────────────────────────────

async function assertChatAccess(dashboardId: number, req: Request, res: Response): Promise<{ senderId: number | null; senderRole: string } | null> {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) {
    return { senderId: adminSession.userId ?? null, senderRole: "admin" };
  }
  const userSession = lookupUserSession(token);
  if (!userSession) { res.status(401).json({ error: "Unauthorized" }); return null; }
  const member = await getDashboardMembership(dashboardId, userSession.userId);
  if (!member) { res.status(403).json({ error: "Forbidden" }); return null; }
  return { senderId: userSession.userId, senderRole: member.role };
}

router.get("/initiative-dashboard/:dashboardId/chat/dates", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }
  const access = await assertChatAccess(dashboardId, req, res);
  if (!access) return;
  try {
    const rows = await db.selectDistinct({ chatDate: initiativeChatMessagesTable.chatDate })
      .from(initiativeChatMessagesTable)
      .where(eq(initiativeChatMessagesTable.dashboardId, dashboardId))
      .orderBy(desc(initiativeChatMessagesTable.chatDate));
    res.json(rows.map(r => r.chatDate));
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative-dashboard chat/dates]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/:dashboardId/chat", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }
  const access = await assertChatAccess(dashboardId, req, res);
  if (!access) return;

  const today = new Date().toISOString().slice(0, 10);
  const dateParam = typeof req.query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date) ? req.query.date : today;

  try {
    const messages = await db.select({
      id: initiativeChatMessagesTable.id,
      dashboardId: initiativeChatMessagesTable.dashboardId,
      senderId: initiativeChatMessagesTable.senderId,
      senderRole: initiativeChatMessagesTable.senderRole,
      text: initiativeChatMessagesTable.text,
      attachments: initiativeChatMessagesTable.attachments,
      chatDate: initiativeChatMessagesTable.chatDate,
      createdAt: initiativeChatMessagesTable.createdAt,
      senderFirstName: usersTable.firstName,
      senderLastName: usersTable.lastName,
      senderPositionTitle: sql<string | null>`(SELECT title FROM initiative_team_positions WHERE assigned_user_id = ${initiativeChatMessagesTable.senderId} AND dashboard_id = ${initiativeChatMessagesTable.dashboardId} ORDER BY "order" ASC LIMIT 1)`,
      senderPositionTitleEn: sql<string | null>`(SELECT title_en FROM initiative_team_positions WHERE assigned_user_id = ${initiativeChatMessagesTable.senderId} AND dashboard_id = ${initiativeChatMessagesTable.dashboardId} ORDER BY "order" ASC LIMIT 1)`,
    })
      .from(initiativeChatMessagesTable)
      .leftJoin(usersTable, eq(initiativeChatMessagesTable.senderId, usersTable.id))
      .where(and(
        eq(initiativeChatMessagesTable.dashboardId, dashboardId),
        eq(initiativeChatMessagesTable.chatDate, dateParam),
      ))
      .orderBy(asc(initiativeChatMessagesTable.createdAt));

    res.json(messages.map(m => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
      attachments: (() => { try { return JSON.parse(m.attachments); } catch { return []; } })(),
      senderName: m.senderFirstName ? `${m.senderFirstName} ${m.senderLastName ?? ""}`.trim() : null,
      senderPositionTitle: m.senderPositionTitle ?? null,
      senderPositionTitleEn: m.senderPositionTitleEn ?? null,
    })));
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative-dashboard chat]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/:dashboardId/chat", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }
  const access = await assertChatAccess(dashboardId, req, res);
  if (!access) return;

  const { text, attachments } = (req.body ?? {}) as { text?: unknown; attachments?: unknown };
  if (typeof text !== "string" || !text.trim()) { res.status(400).json({ error: "text required" }); return; }

  const safeAttachments: Array<{ label: string; url: string }> = [];
  if (Array.isArray(attachments)) {
    for (const a of attachments) {
      if (a && typeof (a as Record<string, unknown>).label === "string" && typeof (a as Record<string, unknown>).url === "string") {
        safeAttachments.push({ label: (a as Record<string, unknown>).label as string, url: (a as Record<string, unknown>).url as string });
      }
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  try {
    const [inserted] = await db.insert(initiativeChatMessagesTable).values({
      dashboardId,
      senderId: access.senderId,
      senderRole: access.senderRole,
      text: text.trim(),
      attachments: JSON.stringify(safeAttachments),
      chatDate: today,
    }).returning();

    const userRow = access.senderId
      ? await db.select({ firstName: usersTable.firstName, lastName: usersTable.lastName })
          .from(usersTable).where(eq(usersTable.id, access.senderId)).limit(1)
      : [];

    const positionRow = access.senderId
      ? await db.select({ title: initiativeTeamPositionsTable.title, titleEn: initiativeTeamPositionsTable.titleEn })
          .from(initiativeTeamPositionsTable)
          .where(and(eq(initiativeTeamPositionsTable.assignedUserId, access.senderId), eq(initiativeTeamPositionsTable.dashboardId, dashboardId)))
          .orderBy(asc(initiativeTeamPositionsTable.order))
          .limit(1)
      : [];

    res.status(201).json({
      ...inserted,
      createdAt: inserted.createdAt.toISOString(),
      attachments: safeAttachments,
      senderName: userRow[0] ? `${userRow[0].firstName} ${userRow[0].lastName}`.trim() : null,
      senderPositionTitle: positionRow[0]?.title ?? null,
      senderPositionTitleEn: positionRow[0]?.titleEn ?? null,
    });
  } catch (e) {
    req.log.error({ err: e }, "[POST initiative-dashboard chat]");
    res.status(500).json({ error: "Internal server error" });
  }
});

function describeLog(action: string, detail: string): { ar: string; en: string } {
  let d: Record<string, string> = {};
  try { d = JSON.parse(detail) as Record<string, string>; } catch {}
  switch (action) {
    case "setup_complete": return { ar: "تم إطلاق لوحة التحكم", en: "Dashboard was launched" };
    case "phase_updated": return { ar: `تم تحديث مرحلة: ${d.phase ?? ""}`, en: `Phase updated: ${d.phase ?? ""}` };
    case "task_status_changed": return { ar: `تم تغيير حالة المهمة: ${d.title ?? ""}`, en: `Task updated: ${d.title ?? ""}` };
    case "task_created": return { ar: `تم إضافة مهمة: ${d.title ?? ""}`, en: `Task added: ${d.title ?? ""}` };
    case "task_deleted": return { ar: `تم حذف مهمة: ${d.title ?? ""}`, en: `Task deleted: ${d.title ?? ""}` };
    case "team_position_created": return { ar: `تم إضافة منصب: ${d.title ?? ""}`, en: `Position added: ${d.title ?? ""}` };
    case "team_position_updated": return { ar: `تم تحديث منصب: ${d.title ?? ""}`, en: `Position updated: ${d.title ?? ""}` };
    case "team_position_deleted": return { ar: `تم حذف منصب: ${d.title ?? ""}`, en: `Position deleted: ${d.title ?? ""}` };
    case "finance_entry_added": return { ar: `تم إضافة بند مالي: ${d.itemName ?? ""}`, en: `Finance item added: ${d.itemName ?? ""}` };
    case "finance_approved": return { ar: `تمت الموافقة على: ${d.itemName ?? ""}`, en: `Approved: ${d.itemName ?? ""}` };
    case "finance_rejected": return { ar: `تم رفض: ${d.itemName ?? ""}`, en: `Rejected: ${d.itemName ?? ""}` };
    case "note_added": return { ar: "تم إضافة ملاحظة إدارية", en: "Admin note added" };
    case "member_added": return { ar: "تم إضافة عضو جديد للفريق", en: "New team member added" };
    case "member_removed": return { ar: "تم إزالة عضو من الفريق", en: "Team member removed" };
    case "admin_status_changed": return { ar: `تم تغيير الحالة إلى: ${d.to ?? ""}`, en: `Status changed to: ${d.to ?? ""}` };
    case "admin_note_added": return { ar: "تم إضافة ملاحظة من الإشراف", en: "Supervisor note added" };
    case "admin_reviewed": return { ar: "تمت المراجعة الإدارية للمبادرة", en: "Initiative reviewed by admin" };
    case "alert_created": return { ar: "تم إضافة تنبيه جديد", en: "New alert added" };
    case "alert_resolved": return { ar: "تم إغلاق تنبيه", en: "Alert resolved" };
    case "chat_message": return { ar: "تم إرسال رسالة في المحادثة", en: "Chat message sent" };
    case "resource_added": return { ar: "تم إضافة مورد للمكتبة", en: "Resource added to library" };
    default: return { ar: action, en: action };
  }
}

async function assertReadAccess(dashboardId: number, req: Request, res: Response): Promise<boolean> {
  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  if (adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin")) return true;
  const userSession = lookupUserSession(token);
  if (!userSession) { res.status(401).json({ error: "Unauthorized" }); return false; }
  const dashRows = await db.select({ initiativeId: initiativeDashboardsTable.initiativeId })
    .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
  if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return false; }
  const initiative = await db.select({ userId: initiativesTable.userId })
    .from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
  const isSubmitter = initiative[0]?.userId === userSession.userId;
  if (!isSubmitter) {
    const member = await getDashboardMembership(dashboardId, userSession.userId);
    if (!member) { res.status(403).json({ error: "Forbidden" }); return false; }
  }
  return true;
}

router.get("/initiative-dashboard/:dashboardId/alerts", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }
  const ok = await assertReadAccess(dashboardId, req, res);
  if (!ok) return;
  const includeResolved = req.query.includeResolved === "true";
  try {
    const conditions = [eq(initiativeAlertsTable.dashboardId, dashboardId)];
    if (!includeResolved) conditions.push(isNull(initiativeAlertsTable.resolvedAt));
    const rows = await db.select().from(initiativeAlertsTable)
      .where(and(...conditions))
      .orderBy(desc(initiativeAlertsTable.createdAt));
    res.json(rows.map(r => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      resolvedAt: r.resolvedAt ? r.resolvedAt.toISOString() : null,
    })));
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative-dashboard alerts]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/:dashboardId/alerts", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  const isAdminUser = !!(adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin"));
  const userSession = lookupUserSession(token);

  let actorUserId: number | null = null;
  if (isAdminUser) {
    actorUserId = adminSession?.userId ?? null;
  } else if (userSession) {
    const member = await getDashboardMembership(dashboardId, userSession.userId);
    if (!member || (member.role !== "leader" && member.role !== "co_leader")) {
      res.status(403).json({ error: "Only leaders and admins can create alerts" });
      return;
    }
    actorUserId = userSession.userId;
  } else {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const { message, messageEn, severity, scopeType, scopeKey } = (req.body ?? {}) as Record<string, unknown>;
  if (typeof message !== "string" || !message.trim()) { res.status(400).json({ error: "message required" }); return; }

  const validSeverities = ["info", "warning", "critical"];
  const validScopeTypes = ["general", "track", "finance", "timeline"];
  const safeSeverity = validSeverities.includes(String(severity)) ? String(severity) : "info";
  const safeScopeType = validScopeTypes.includes(String(scopeType)) ? String(scopeType) : "general";

  try {
    const dashRows = await db.select({ id: initiativeDashboardsTable.id })
      .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const [inserted] = await db.insert(initiativeAlertsTable).values({
      dashboardId,
      message: message.trim(),
      messageEn: typeof messageEn === "string" ? messageEn.trim() : "",
      severity: safeSeverity,
      scopeType: safeScopeType,
      scopeKey: typeof scopeKey === "string" ? scopeKey.trim() || null : null,
      createdByUserId: actorUserId,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId,
      action: "alert_created",
      detail: JSON.stringify({ severity: safeSeverity, scope: safeScopeType }),
      category: "global",
    });

    res.status(201).json({ ...inserted, createdAt: inserted.createdAt.toISOString(), resolvedAt: null });
  } catch (e) {
    req.log.error({ err: e }, "[POST initiative-dashboard alerts]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/initiative-dashboard/:dashboardId/alerts/:alertId/resolve", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  const alertId = Number(req.params.alertId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }
  if (!Number.isInteger(alertId) || alertId <= 0) { res.status(400).json({ error: "Invalid alertId" }); return; }

  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  const isAdminUser = !!(adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin"));
  const userSession = lookupUserSession(token);

  let resolverUserId: number | null = null;
  if (isAdminUser) {
    resolverUserId = adminSession?.userId ?? null;
  } else if (userSession) {
    const member = await getDashboardMembership(dashboardId, userSession.userId);
    if (!member || (member.role !== "leader" && member.role !== "co_leader")) {
      res.status(403).json({ error: "Only leaders and admins can resolve alerts" });
      return;
    }
    resolverUserId = userSession.userId;
  } else {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    const alertRows = await db.select().from(initiativeAlertsTable)
      .where(and(eq(initiativeAlertsTable.id, alertId), eq(initiativeAlertsTable.dashboardId, dashboardId))).limit(1);
    if (!alertRows[0]) { res.status(404).json({ error: "Alert not found" }); return; }

    const [updated] = await db.update(initiativeAlertsTable)
      .set({ resolvedAt: new Date(), resolvedByUserId: resolverUserId })
      .where(eq(initiativeAlertsTable.id, alertId))
      .returning();

    res.json({ ...updated, createdAt: updated.createdAt.toISOString(), resolvedAt: updated.resolvedAt?.toISOString() ?? null });
  } catch (e) {
    req.log.error({ err: e }, "[PATCH initiative-dashboard alerts resolve]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/:dashboardId/activity", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }
  const ok = await assertReadAccess(dashboardId, req, res);
  if (!ok) return;
  const limit = Math.min(Number(req.query.limit) || 10, 30);
  try {
    const rows = await db.select({
      id: initiativeLogsTable.id,
      action: initiativeLogsTable.action,
      detail: initiativeLogsTable.detail,
      category: initiativeLogsTable.category,
      createdAt: initiativeLogsTable.createdAt,
      actorUserId: initiativeLogsTable.actorUserId,
      firstName: usersTable.firstName,
      lastName: usersTable.lastName,
    })
      .from(initiativeLogsTable)
      .leftJoin(usersTable, eq(initiativeLogsTable.actorUserId, usersTable.id))
      .where(eq(initiativeLogsTable.dashboardId, dashboardId))
      .orderBy(desc(initiativeLogsTable.createdAt))
      .limit(limit);

    res.json(rows.map(r => {
      const desc2 = describeLog(r.action, r.detail);
      const actorName = r.firstName ? `${r.firstName} ${r.lastName ?? ""}`.trim() : null;
      return {
        id: r.id,
        descriptionAr: desc2.ar,
        descriptionEn: desc2.en,
        actorName,
        createdAt: r.createdAt.toISOString(),
        category: r.category,
      };
    }));
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative-dashboard activity]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/:dashboardId/timeline-snapshot", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }
  const ok = await assertReadAccess(dashboardId, req, res);
  if (!ok) return;

  const today = new Date().toISOString().slice(0, 10);
  const in7 = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

  try {
    const allTasks = await db.select({
      id: initiativeTasksTable.id,
      title: initiativeTasksTable.title,
      titleEn: initiativeTasksTable.titleEn,
      status: initiativeTasksTable.status,
      dueDate: initiativeTasksTable.dueDate,
      trackKey: initiativeTasksTable.trackKey,
      createdAt: initiativeTasksTable.createdAt,
    })
      .from(initiativeTasksTable)
      .where(eq(initiativeTasksTable.dashboardId, dashboardId));

    const upcoming = allTasks
      .filter(t => t.dueDate && t.dueDate >= today && t.dueDate <= in7 && t.status !== "done")
      .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
      .slice(0, 5)
      .map(t => ({ ...t, createdAt: t.createdAt.toISOString() }));

    const overdue = allTasks
      .filter(t => t.dueDate && t.dueDate < today && t.status !== "done")
      .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""))
      .slice(0, 5)
      .map(t => ({ ...t, createdAt: t.createdAt.toISOString() }));

    const recentDone = allTasks
      .filter(t => t.status === "done")
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5)
      .map(t => ({ ...t, createdAt: t.createdAt.toISOString() }));

    res.json({ upcoming, overdue, recentDone });
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative-dashboard timeline-snapshot]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/initiative-dashboard/:dashboardId/resources", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const session = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);
  const isAdminAccess = !!(adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin"));

  if (!session && !isAdminAccess) { res.status(401).json({ error: "Unauthorized" }); return; }

  if (!isAdminAccess && session) {
    const dashRows = await db.select({ initiativeId: initiativeDashboardsTable.initiativeId })
      .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }
    const initiative = await db.select({ userId: initiativesTable.userId })
      .from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
    const isSubmitter = initiative[0]?.userId === session.userId;
    if (!isSubmitter) {
      const member = await getDashboardMembership(dashboardId, session.userId);
      if (!member) { res.status(403).json({ error: "Forbidden" }); return; }
    }
  }

  try {
    const rows = await db.select().from(initiativeResourcesTable)
      .where(eq(initiativeResourcesTable.dashboardId, dashboardId))
      .orderBy(asc(initiativeResourcesTable.createdAt));
    res.json(rows.map(r => ({ ...r, createdAt: r.createdAt.toISOString() })));
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative-dashboard resources]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/initiative-dashboard/:dashboardId/resources", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  if (!adminSession || (adminSession.role !== "admin" && adminSession.role !== "super_admin")) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }

  const { title, titleEn, description, category, relatedType, relatedTrack, url, fileRef } =
    (req.body ?? {}) as Record<string, unknown>;

  if (typeof title !== "string" || !title.trim()) { res.status(400).json({ error: "title required" }); return; }
  if (typeof category !== "string" || !category.trim()) { res.status(400).json({ error: "category required" }); return; }

  try {
    const dashRows = await db.select({ id: initiativeDashboardsTable.id })
      .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const [inserted] = await db.insert(initiativeResourcesTable).values({
      dashboardId,
      title: title.trim(),
      titleEn: typeof titleEn === "string" ? titleEn.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      category: category.trim(),
      relatedType: typeof relatedType === "string" ? relatedType.trim() || null : null,
      relatedTrack: typeof relatedTrack === "string" ? relatedTrack.trim() || null : null,
      url: typeof url === "string" ? url.trim() || null : null,
      fileRef: typeof fileRef === "string" ? fileRef.trim() || null : null,
    }).returning();

    res.status(201).json({ ...inserted, createdAt: inserted.createdAt.toISOString() });
  } catch (e) {
    req.log.error({ err: e }, "[POST initiative-dashboard resources]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// DELIVERABLES
// ──────────────────────────────────────────────────────────────────────────────

function computeDeliverableStatus(
  submission: typeof initiativeDeliverableSubmissionsTable.$inferSelect | null | undefined,
  deadline: string | null | undefined,
): string {
  const base = submission?.status ?? "pending";
  if ((base === "pending" || base === "needs_revision") && deadline) {
    const dl = new Date(deadline);
    if (!isNaN(dl.getTime()) && dl < new Date()) return "overdue";
  }
  return base;
}

function deliverableEffectiveStatus(
  submission: typeof initiativeDeliverableSubmissionsTable.$inferSelect | null | undefined,
  deadline: string | null | undefined,
): string {
  if (!submission) {
    // No submission yet — still check if deadline has passed
    if (deadline) {
      const dl = new Date(deadline);
      if (!isNaN(dl.getTime()) && dl < new Date()) return "overdue";
    }
    return "pending";
  }
  return computeDeliverableStatus(submission, deadline);
}

function deliverableRow(d: typeof initiativeDeliverablesTable.$inferSelect, submission?: typeof initiativeDeliverableSubmissionsTable.$inferSelect | null) {
  return {
    id: d.id,
    dashboardId: d.dashboardId,
    titleAr: d.titleAr,
    titleEn: d.titleEn,
    description: d.description,
    outputType: d.outputType,
    deadline: d.deadline,
    eventStage: d.eventStage,
    templateUrl: d.templateUrl,
    order: d.order,
    createdByAdminId: d.createdByAdminId,
    effectiveStatus: deliverableEffectiveStatus(submission, d.deadline),
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  };
}

function submissionRow(s: typeof initiativeDeliverableSubmissionsTable.$inferSelect, deadline?: string | null) {
  return {
    id: s.id,
    deliverableId: s.deliverableId,
    dashboardId: s.dashboardId,
    status: computeDeliverableStatus(s, deadline),
    submittedText: s.submittedText,
    submittedFileUrl: s.submittedFileUrl,
    submittedLinkUrl: s.submittedLinkUrl,
    submittedNote: s.submittedNote,
    reviewNote: s.reviewNote,
    submittedAt: s.submittedAt?.toISOString() ?? null,
    reviewedAt: s.reviewedAt?.toISOString() ?? null,
    reviewedByAdminId: s.reviewedByAdminId,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

// GET /initiative-dashboard/:dashboardId/deliverables — leader + admin
router.get("/initiative-dashboard/:dashboardId/deliverables", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid dashboardId" }); return; }

  const token = req.headers["x-user-token"];
  const adminToken = req.headers["x-admin-token"];
  const session = lookupUserSession(token);
  const adminSession = lookupAdminSession(adminToken);
  const isAdminAccess = !!(adminSession && (adminSession.role === "admin" || adminSession.role === "super_admin"));

  if (!session && !isAdminAccess) { res.status(401).json({ error: "Unauthorized" }); return; }

  // Non-admin users must be leader
  if (!isAdminAccess && session) {
    const dashRows = await db.select({ initiativeId: initiativeDashboardsTable.initiativeId })
      .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }
    const initiative = await db.select({ userId: initiativesTable.userId })
      .from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
    const isSubmitter = initiative[0]?.userId === session.userId;
    const memberRows = await db.select().from(initiativeMembersTable).where(
      and(eq(initiativeMembersTable.dashboardId, dashboardId), eq(initiativeMembersTable.userId, session.userId))
    ).limit(1);
    const memberRole = memberRows[0]?.role ?? null;
    const isLeader = isSubmitter || memberRole === "leader";
    if (!isLeader) { res.status(403).json({ error: "Only initiative leaders can view deliverables" }); return; }
  }

  try {
    const deliverables = await db.select().from(initiativeDeliverablesTable)
      .where(eq(initiativeDeliverablesTable.dashboardId, dashboardId))
      .orderBy(asc(initiativeDeliverablesTable.order), asc(initiativeDeliverablesTable.createdAt));

    const deliverableIds = deliverables.map(d => d.id);
    const submissions = deliverableIds.length > 0
      ? await db.select().from(initiativeDeliverableSubmissionsTable)
          .where(and(
            inArray(initiativeDeliverableSubmissionsTable.deliverableId, deliverableIds),
            eq(initiativeDeliverableSubmissionsTable.dashboardId, dashboardId),
          ))
      : [];

    const subMap = new Map(submissions.map(s => [s.deliverableId, s]));

    const result = deliverables.map(d => ({
      ...deliverableRow(d, subMap.get(d.id) ?? null),
      submission: subMap.has(d.id) ? submissionRow(subMap.get(d.id)!, d.deadline) : null,
    }));

    res.json(result);
  } catch (e) {
    req.log.error({ err: e }, "[GET initiative-dashboard deliverables]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /admin/initiative-dashboards/:id/deliverables — admin creates a deliverable
router.post("/admin/initiative-dashboards/:id/deliverables", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.id);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0) { res.status(400).json({ error: "Invalid id" }); return; }

  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  if (!adminSession || (adminSession.role !== "admin" && adminSession.role !== "super_admin")) {
    res.status(403).json({ error: "Admin access required" }); return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const { titleAr, titleEn, description, outputType, deadline, eventStage, templateUrl, order } = body;

  if (typeof titleAr !== "string" || !titleAr.trim()) { res.status(400).json({ error: "titleAr required" }); return; }

  const allowedOutputTypes = new Set(["file", "link", "text", "image", "document", "other"]);
  const ot = typeof outputType === "string" ? outputType : "file";
  if (!allowedOutputTypes.has(ot)) { res.status(400).json({ error: "Invalid outputType" }); return; }

  const allowedStages = new Set(["before_event", "during_event", "after_event"]);
  const es = typeof eventStage === "string" ? eventStage : "before_event";
  if (!allowedStages.has(es)) { res.status(400).json({ error: "Invalid eventStage" }); return; }

  try {
    const dashRows = await db.select({ id: initiativeDashboardsTable.id })
      .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
    if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }

    const [inserted] = await db.insert(initiativeDeliverablesTable).values({
      dashboardId,
      titleAr: titleAr.trim(),
      titleEn: typeof titleEn === "string" ? titleEn.trim() : "",
      description: typeof description === "string" ? description.trim() : "",
      outputType: ot,
      deadline: typeof deadline === "string" && deadline.trim() ? deadline.trim() : null,
      eventStage: es,
      templateUrl: typeof templateUrl === "string" && templateUrl.trim() ? templateUrl.trim() : null,
      order: typeof order === "number" ? order : 0,
      createdByAdminId: adminSession.userId ?? null,
    }).returning();

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: null,
      action: "deliverable_created",
      category: "admin",
      detail: JSON.stringify({ titleAr: inserted.titleAr, eventStage: inserted.eventStage }),
    });

    res.status(201).json({ ...deliverableRow(inserted, null), submission: null });
  } catch (e) {
    req.log.error({ err: e }, "[POST admin initiative-dashboards deliverables]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /admin/initiative-dashboards/:id/deliverables/:deliverableId — admin updates a deliverable
router.patch("/admin/initiative-dashboards/:id/deliverables/:deliverableId", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.id);
  const deliverableId = Number(req.params.deliverableId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0 || !Number.isInteger(deliverableId) || deliverableId <= 0) {
    res.status(400).json({ error: "Invalid id" }); return;
  }

  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  if (!adminSession || (adminSession.role !== "admin" && adminSession.role !== "super_admin")) {
    res.status(403).json({ error: "Admin access required" }); return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if (typeof body.titleAr === "string" && body.titleAr.trim()) updates.titleAr = body.titleAr.trim();
  if (typeof body.titleEn === "string") updates.titleEn = body.titleEn.trim();
  if (typeof body.description === "string") updates.description = body.description.trim();
  if (typeof body.outputType === "string") {
    const allowedOutputTypes = new Set(["file", "link", "text", "image", "document", "other"]);
    if (!allowedOutputTypes.has(body.outputType)) { res.status(400).json({ error: "Invalid outputType" }); return; }
    updates.outputType = body.outputType;
  }
  if (body.deadline !== undefined) updates.deadline = typeof body.deadline === "string" && body.deadline.trim() ? body.deadline.trim() : null;
  if (typeof body.eventStage === "string") {
    const allowedStages = new Set(["before_event", "during_event", "after_event"]);
    if (!allowedStages.has(body.eventStage)) { res.status(400).json({ error: "Invalid eventStage" }); return; }
    updates.eventStage = body.eventStage;
  }
  if (body.templateUrl !== undefined) updates.templateUrl = typeof body.templateUrl === "string" && body.templateUrl.trim() ? body.templateUrl.trim() : null;
  if (typeof body.order === "number") updates.order = body.order;

  try {
    const existing = await db.select().from(initiativeDeliverablesTable)
      .where(and(eq(initiativeDeliverablesTable.id, deliverableId), eq(initiativeDeliverablesTable.dashboardId, dashboardId)))
      .limit(1);
    if (!existing[0]) { res.status(404).json({ error: "Deliverable not found" }); return; }

    const [updated] = await db.update(initiativeDeliverablesTable)
      .set(updates).where(eq(initiativeDeliverablesTable.id, deliverableId)).returning();

    res.json(deliverableRow(updated));
  } catch (e) {
    req.log.error({ err: e }, "[PATCH admin initiative-dashboards deliverables]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /admin/initiative-dashboards/:id/deliverables/:deliverableId — admin deletes a deliverable
router.delete("/admin/initiative-dashboards/:id/deliverables/:deliverableId", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.id);
  const deliverableId = Number(req.params.deliverableId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0 || !Number.isInteger(deliverableId) || deliverableId <= 0) {
    res.status(400).json({ error: "Invalid id" }); return;
  }

  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  if (!adminSession || (adminSession.role !== "admin" && adminSession.role !== "super_admin")) {
    res.status(403).json({ error: "Admin access required" }); return;
  }

  try {
    const existing = await db.select().from(initiativeDeliverablesTable)
      .where(and(eq(initiativeDeliverablesTable.id, deliverableId), eq(initiativeDeliverablesTable.dashboardId, dashboardId)))
      .limit(1);
    if (!existing[0]) { res.status(404).json({ error: "Deliverable not found" }); return; }

    await db.delete(initiativeDeliverablesTable).where(eq(initiativeDeliverablesTable.id, deliverableId));

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: null,
      action: "deliverable_deleted",
      category: "admin",
      detail: JSON.stringify({ titleAr: existing[0].titleAr }),
    });

    res.json({ ok: true });
  } catch (e) {
    req.log.error({ err: e }, "[DELETE admin initiative-dashboards deliverables]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /initiative-dashboard/:dashboardId/deliverables/:deliverableId/submit — leader submits (no admin bypass)
router.patch("/initiative-dashboard/:dashboardId/deliverables/:deliverableId/submit", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  const deliverableId = Number(req.params.deliverableId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0 || !Number.isInteger(deliverableId) || deliverableId <= 0) {
    res.status(400).json({ error: "Invalid id" }); return;
  }

  const token = req.headers["x-user-token"];
  const session = lookupUserSession(token);

  // Leader-only: must be authenticated as a user (no admin bypass)
  if (!session) { res.status(401).json({ error: "Unauthorized" }); return; }

  // Verify requester is the initiative submitter or a member with role "leader"
  const dashRows = await db.select({ initiativeId: initiativeDashboardsTable.initiativeId })
    .from(initiativeDashboardsTable).where(eq(initiativeDashboardsTable.id, dashboardId)).limit(1);
  if (!dashRows[0]) { res.status(404).json({ error: "Dashboard not found" }); return; }
  const initiative = await db.select({ userId: initiativesTable.userId })
    .from(initiativesTable).where(eq(initiativesTable.id, dashRows[0].initiativeId)).limit(1);
  const isSubmitter = initiative[0]?.userId === session.userId;
  const memberRows = await db.select().from(initiativeMembersTable).where(
    and(eq(initiativeMembersTable.dashboardId, dashboardId), eq(initiativeMembersTable.userId, session.userId))
  ).limit(1);
  const memberRole = memberRows[0]?.role ?? null;
  const isLeader = isSubmitter || memberRole === "leader";
  if (!isLeader) { res.status(403).json({ error: "Only initiative leaders can submit deliverables" }); return; }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const { submittedText, submittedFileUrl, submittedLinkUrl, submittedNote } = body;

  // Require at least one content field
  const hasContent =
    (typeof submittedText === "string" && submittedText.trim()) ||
    (typeof submittedFileUrl === "string" && submittedFileUrl.trim()) ||
    (typeof submittedLinkUrl === "string" && submittedLinkUrl.trim());
  if (!hasContent) {
    res.status(400).json({ error: "Submission must include at least one of: submittedText, submittedFileUrl, or submittedLinkUrl" });
    return;
  }

  try {
    const deliverable = await db.select().from(initiativeDeliverablesTable)
      .where(and(eq(initiativeDeliverablesTable.id, deliverableId), eq(initiativeDeliverablesTable.dashboardId, dashboardId)))
      .limit(1);
    if (!deliverable[0]) { res.status(404).json({ error: "Deliverable not found" }); return; }

    const existing = await db.select().from(initiativeDeliverableSubmissionsTable)
      .where(and(
        eq(initiativeDeliverableSubmissionsTable.deliverableId, deliverableId),
        eq(initiativeDeliverableSubmissionsTable.dashboardId, dashboardId),
      )).limit(1);

    const now = new Date();
    let result: typeof initiativeDeliverableSubmissionsTable.$inferSelect;

    if (existing[0]) {
      // Only allow resubmission from needs_revision, rejected, or overdue states
      const currentStatus = existing[0].status;
      const allowedResubmitStatuses = new Set(["needs_revision", "rejected", "overdue"]);
      if (!allowedResubmitStatuses.has(currentStatus)) {
        res.status(409).json({
          error: `Cannot resubmit from status "${currentStatus}". Resubmission is only allowed after needs_revision, rejected, or overdue.`,
        });
        return;
      }
      const [updated] = await db.update(initiativeDeliverableSubmissionsTable)
        .set({
          status: "submitted",
          submittedText: typeof submittedText === "string" ? submittedText.trim() || null : null,
          submittedFileUrl: typeof submittedFileUrl === "string" ? submittedFileUrl.trim() || null : null,
          submittedLinkUrl: typeof submittedLinkUrl === "string" ? submittedLinkUrl.trim() || null : null,
          submittedNote: typeof submittedNote === "string" ? submittedNote.trim() || null : null,
          submittedAt: now,
          updatedAt: now,
        })
        .where(eq(initiativeDeliverableSubmissionsTable.id, existing[0].id))
        .returning();
      result = updated;
    } else {
      const [inserted] = await db.insert(initiativeDeliverableSubmissionsTable).values({
        deliverableId,
        dashboardId,
        status: "submitted",
        submittedText: typeof submittedText === "string" ? submittedText.trim() || null : null,
        submittedFileUrl: typeof submittedFileUrl === "string" ? submittedFileUrl.trim() || null : null,
        submittedLinkUrl: typeof submittedLinkUrl === "string" ? submittedLinkUrl.trim() || null : null,
        submittedNote: typeof submittedNote === "string" ? submittedNote.trim() || null : null,
        submittedAt: now,
      }).returning();
      result = inserted;
    }

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: session?.userId ?? null,
      action: "deliverable_submitted",
      category: "global",
      detail: JSON.stringify({ titleAr: deliverable[0].titleAr }),
    });

    res.status(201).json(submissionRow(result, deliverable[0].deadline));
  } catch (e) {
    req.log.error({ err: e }, "[PATCH initiative-dashboard deliverables submit]");
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /admin/initiative-dashboards/:dashboardId/deliverables/:deliverableId/review — admin reviews submission
router.patch("/admin/initiative-dashboards/:dashboardId/deliverables/:deliverableId/review", async (req: AuthedRequest, res: Response) => {
  const dashboardId = Number(req.params.dashboardId);
  const deliverableId = Number(req.params.deliverableId);
  if (!Number.isInteger(dashboardId) || dashboardId <= 0 || !Number.isInteger(deliverableId) || deliverableId <= 0) {
    res.status(400).json({ error: "Invalid id" }); return;
  }

  const adminToken = req.headers["x-admin-token"];
  const adminSession = lookupAdminSession(adminToken);
  if (!adminSession || (adminSession.role !== "admin" && adminSession.role !== "super_admin")) {
    res.status(403).json({ error: "Admin access required" }); return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const { action, reviewNote } = body;
  const allowedActions = new Set(["approve", "reject", "revision"]);
  if (typeof action !== "string" || !allowedActions.has(action)) {
    res.status(400).json({ error: "action must be approve|reject|revision" }); return;
  }
  if ((action === "reject" || action === "revision") && (typeof reviewNote !== "string" || !reviewNote.trim())) {
    res.status(400).json({ error: "reviewNote required for reject/revision" }); return;
  }

  try {
    // Look up the most recent submission for this deliverable in this dashboard
    const existing = await db.select().from(initiativeDeliverableSubmissionsTable)
      .where(and(
        eq(initiativeDeliverableSubmissionsTable.deliverableId, deliverableId),
        eq(initiativeDeliverableSubmissionsTable.dashboardId, dashboardId),
      )).limit(1);
    if (!existing[0]) { res.status(404).json({ error: "Submission not found" }); return; }

    const statusMap: Record<string, string> = { approve: "approved", reject: "rejected", revision: "needs_revision" };
    const newStatus = statusMap[action]!;
    const now = new Date();

    const [updated] = await db.update(initiativeDeliverableSubmissionsTable)
      .set({
        status: newStatus,
        reviewNote: typeof reviewNote === "string" ? reviewNote.trim() || null : null,
        reviewedAt: now,
        reviewedByAdminId: adminSession.userId ?? null,
        updatedAt: now,
      })
      .where(eq(initiativeDeliverableSubmissionsTable.id, existing[0].id))
      .returning();

    const deliverable = await db.select({ titleAr: initiativeDeliverablesTable.titleAr, deadline: initiativeDeliverablesTable.deadline })
      .from(initiativeDeliverablesTable).where(eq(initiativeDeliverablesTable.id, deliverableId)).limit(1);

    await db.insert(initiativeLogsTable).values({
      dashboardId,
      actorUserId: null,
      action: `deliverable_${action}d`,
      category: "admin",
      detail: JSON.stringify({ titleAr: deliverable[0]?.titleAr, reviewNote: updated.reviewNote }),
    });

    res.json(submissionRow(updated, deliverable[0]?.deadline));
  } catch (e) {
    req.log.error({ err: e }, "[PATCH admin initiative-dashboards deliverables review]");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
