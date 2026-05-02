import { Router, type IRouter, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod/v4";
import {
  db,
  usersTable,
  initiativesTable,
  initiativeDraftsTable,
  evaluationsTable,
  initiativeDashboardsTable,
  initiativeMembersTable,
  initiativePhasesTable,
  initiativeTasksTable,
  initiativeFinanceEntriesTable,
  initiativeTeamPositionsTable,
  initiativeNotesTable,
  initiativeChatMessagesTable,
  initiativeResourcesTable,
  initiativeLogsTable,
  initiativeAlertsTable,
  adminAuditLogsTable,
  insertUserSchema,
  insertInitiativeSchema,
  insertEvaluationSchema,
  insertInitiativeDashboardSchema,
  insertInitiativeMemberSchema,
  insertInitiativePhaseSchema,
  insertInitiativeTaskSchema,
  insertInitiativeFinanceEntrySchema,
  insertInitiativeTeamPositionSchema,
  insertInitiativeNoteSchema,
  insertInitiativeChatMessageSchema,
  insertInitiativeResourceSchema,
  insertInitiativeLogSchema,
  insertInitiativeAlertSchema,
  insertAdminAuditLogSchema,
  insertInitiativeDraftSchema,
} from "@workspace/db";
import {
  asc, desc, eq, sql, and, or, ilike, count, gte, lte,
} from "drizzle-orm";
import { getTableConfig, type PgTable, type PgColumn } from "drizzle-orm/pg-core";
import { requireRole, type AdminSession } from "./adminAuth";

const router: IRouter = Router();

interface TableEntry {
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  table: PgTable;
  insertAllowed: boolean;
  mutateAllowed: boolean;
  hiddenColumns: string[];
  passwordColumns: string[];
  insertSchema: z.ZodTypeAny;
}

const TABLE_REGISTRY: Record<string, TableEntry> = {
  users: {
    ar: "المستخدمون", en: "Users",
    descAr: "حسابات الطلاب والإداريين والمقيّمين",
    descEn: "Student, admin and evaluator accounts",
    table: usersTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: ["password"], passwordColumns: ["password"],
    insertSchema: insertUserSchema,
  },
  initiatives: {
    ar: "المبادرات", en: "Initiatives",
    descAr: "طلبات المبادرات الطلابية",
    descEn: "Student initiative submissions",
    table: initiativesTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeSchema,
  },
  initiative_drafts: {
    ar: "مسودات المبادرات", en: "Initiative Drafts",
    descAr: "مسودات نموذج التقديم المحفوظة تلقائياً",
    descEn: "Auto-saved submission form drafts",
    table: initiativeDraftsTable, insertAllowed: false, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeDraftSchema,
  },
  evaluations: {
    ar: "التقييمات", en: "Evaluations",
    descAr: "تقييمات لجنة التحكيم للمبادرات",
    descEn: "Reviewer scores for initiatives",
    table: evaluationsTable, insertAllowed: false, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertEvaluationSchema,
  },
  initiative_dashboards: {
    ar: "لوحات المبادرات", en: "Initiative Dashboards",
    descAr: "لوحات إدارة المبادرات المقبولة",
    descEn: "Management dashboards for accepted initiatives",
    table: initiativeDashboardsTable, insertAllowed: false, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeDashboardSchema,
  },
  initiative_members: {
    ar: "أعضاء المبادرات", en: "Initiative Members",
    descAr: "أعضاء فرق العمل ضمن لوحات المبادرات",
    descEn: "Team members within initiative dashboards",
    table: initiativeMembersTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeMemberSchema,
  },
  initiative_phases: {
    ar: "مراحل المبادرات", en: "Initiative Phases",
    descAr: "المراحل الزمنية للمبادرة",
    descEn: "Time-based phases of each initiative",
    table: initiativePhasesTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativePhaseSchema,
  },
  initiative_tasks: {
    ar: "مهام المبادرات", en: "Initiative Tasks",
    descAr: "مهام الفريق ضمن مراحل المبادرة",
    descEn: "Team tasks within initiative phases",
    table: initiativeTasksTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeTaskSchema,
  },
  initiative_finance_entries: {
    ar: "البنود المالية", en: "Finance Entries",
    descAr: "بنود الميزانية والمصاريف",
    descEn: "Budget items and expenses",
    table: initiativeFinanceEntriesTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeFinanceEntrySchema,
  },
  initiative_team_positions: {
    ar: "مناصب الفرق", en: "Team Positions",
    descAr: "الهيكل التنظيمي لفرق المبادرات",
    descEn: "Organizational structure of initiative teams",
    table: initiativeTeamPositionsTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeTeamPositionSchema,
  },
  initiative_notes: {
    ar: "الملاحظات", en: "Initiative Notes",
    descAr: "ملاحظات الفرق", descEn: "Team notes",
    table: initiativeNotesTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeNoteSchema,
  },
  initiative_chat_messages: {
    ar: "رسائل المحادثة", en: "Chat Messages",
    descAr: "رسائل غرف محادثة المبادرة",
    descEn: "Initiative chat-room messages",
    table: initiativeChatMessagesTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeChatMessageSchema,
  },
  initiative_resources: {
    ar: "موارد المبادرات", en: "Initiative Resources",
    descAr: "روابط وموارد مرفقة بالمبادرة",
    descEn: "Links and resources attached to initiatives",
    table: initiativeResourcesTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeResourceSchema,
  },
  initiative_logs: {
    ar: "سجلات النشاط", en: "Activity Logs",
    descAr: "سجلات نشاط لوحات المبادرات",
    descEn: "Activity logs from initiative dashboards",
    table: initiativeLogsTable, insertAllowed: false, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeLogSchema,
  },
  initiative_alerts: {
    ar: "التنبيهات", en: "Alerts",
    descAr: "تنبيهات داخل لوحات المبادرات",
    descEn: "Alerts within initiative dashboards",
    table: initiativeAlertsTable, insertAllowed: true, mutateAllowed: true,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertInitiativeAlertSchema,
  },
  admin_audit_logs: {
    ar: "سجل تعديلات المدير", en: "Admin Audit Log",
    descAr: "سجل عمليات الإضافة/التعديل/الحذف من صفحة قواعد البيانات (للقراءة فقط)",
    descEn: "Add/edit/delete operations from the Databases page (read-only)",
    table: adminAuditLogsTable, insertAllowed: false, mutateAllowed: false,
    hiddenColumns: [], passwordColumns: [],
    insertSchema: insertAdminAuditLogSchema,
  },
};

const SENSITIVE_COL_NAMES = new Set([
  "id", "role", "status", "slug", "email", "student_id", "password", "created_at",
]);

interface ColumnMeta {
  name: string;
  jsName: string;
  dataType: string;
  isPrimary: boolean;
  isForeignKey: boolean;
  notNull: boolean;
  hasDefault: boolean;
  isSensitive: boolean;
  isPassword: boolean;
  editable: boolean;
}

function getColumnsMeta(entry: TableEntry): ColumnMeta[] {
  const cfg = getTableConfig(entry.table);
  return cfg.columns.map((col) => {
    const dbName = col.name;
    const isPassword = entry.passwordColumns.includes(dbName);
    const isPrimary = col.primary;
    const isForeignKey = /_id$/.test(dbName) && !isPrimary;
    const isCreatedAt = dbName === "created_at" || dbName === "updated_at";
    const isSensitive =
      SENSITIVE_COL_NAMES.has(dbName) || isForeignKey || isPassword || isPrimary || isCreatedAt;
    return {
      name: dbName,
      jsName: getJsKeyForColumn(entry.table, dbName),
      dataType: String(col.dataType ?? col.columnType ?? "text"),
      isPrimary,
      isForeignKey,
      notNull: col.notNull,
      hasDefault: col.hasDefault,
      isSensitive,
      isPassword,
      editable: !isPrimary && !isCreatedAt,
    };
  });
}

function getJsKeyForColumn(table: PgTable, dbName: string): string {
  const cols = table as unknown as Record<string, PgColumn>;
  for (const key of Object.keys(cols)) {
    const c = cols[key];
    if (c && typeof c === "object" && "name" in c && (c as PgColumn).name === dbName) {
      return key;
    }
  }
  return dbName;
}

function stripHidden(row: Record<string, unknown>, hidden: string[], passwordCols: string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (passwordCols.includes(toSnake(k))) {
      out[k] = v == null || v === "" ? null : "__password_set__";
      continue;
    }
    if (hidden.includes(toSnake(k))) continue;
    out[k] = v;
  }
  return out;
}

function toSnake(s: string): string {
  return s.replace(/[A-Z]/g, (m) => "_" + m.toLowerCase());
}

function getColumnByDbName(table: PgTable, dbName: string): PgColumn | undefined {
  const cols = table as unknown as Record<string, PgColumn>;
  for (const key of Object.keys(cols)) {
    const c = cols[key];
    if (c && typeof c === "object" && "name" in c && (c as PgColumn).name === dbName) {
      return c;
    }
  }
  return undefined;
}

interface FkReference {
  fromTable: string;
  fromColumn: string;
  fromColumnJs: string;
}

let FK_REVERSE_MAP_CACHE: Map<string, FkReference[]> | null = null;
function getFkReverseMap(): Map<string, FkReference[]> {
  if (FK_REVERSE_MAP_CACHE) return FK_REVERSE_MAP_CACHE;
  const map = new Map<string, FkReference[]>();
  for (const [tableName, entry] of Object.entries(TABLE_REGISTRY)) {
    const cfg = getTableConfig(entry.table);
    for (const fk of cfg.foreignKeys) {
      const ref = fk.reference();
      const targetCfg = getTableConfig(ref.foreignTable);
      const targetName = targetCfg.name;
      for (let i = 0; i < ref.columns.length; i++) {
        const fromCol = ref.columns[i];
        if (!fromCol) continue;
        const list = map.get(targetName) ?? [];
        list.push({
          fromTable: tableName,
          fromColumn: fromCol.name,
          fromColumnJs: getJsKeyForColumn(entry.table, fromCol.name),
        });
        map.set(targetName, list);
      }
    }
  }
  FK_REVERSE_MAP_CACHE = map;
  return map;
}

router.get("/admin/databases", requireRole("super_admin", "admin"), async (req: Request, res: Response) => {
  try {
    const result = [];
    for (const [name, entry] of Object.entries(TABLE_REGISTRY)) {
      try {
        const rows = await db.select({ c: count() }).from(entry.table);
        result.push({
          name,
          ar: entry.ar, en: entry.en,
          descAr: entry.descAr, descEn: entry.descEn,
          insertAllowed: entry.insertAllowed,
          mutateAllowed: entry.mutateAllowed,
          rowCount: Number(rows[0]?.c ?? 0),
        });
      } catch (err) {
        req.log.error({ err, table: name }, "[admin-databases] count failed");
        result.push({
          name, ar: entry.ar, en: entry.en,
          descAr: entry.descAr, descEn: entry.descEn,
          insertAllowed: entry.insertAllowed,
          mutateAllowed: entry.mutateAllowed,
          rowCount: 0,
        });
      }
    }
    res.json(result);
  } catch (e) {
    req.log.error({ err: e }, "[admin-databases GET list]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/databases/:table", requireRole("super_admin", "admin"), async (req: Request, res: Response) => {
  const tableName = String(req.params.table);
  const entry = TABLE_REGISTRY[tableName];
  if (!entry) { res.status(404).json({ error: "Unknown table" }); return; }

  const search = String(req.query.search ?? "").trim();
  const sortCol = String(req.query.sort ?? "");
  const order = String(req.query.order ?? "asc").toLowerCase() === "desc" ? "desc" : "asc";
  const page = Math.max(1, Number(req.query.page ?? 1));
  const pageSize = Math.min(200, Math.max(1, Number(req.query.pageSize ?? 50)));

  try {
    const cols = getColumnsMeta(entry);
    const tableCols = entry.table as unknown as Record<string, PgColumn>;

    let whereClause = undefined as ReturnType<typeof and> | undefined;
    if (search) {
      const ors = cols
        .filter((c) => c.dataType === "string" && !c.isPassword)
        .map((c) => {
          const col = tableCols[c.jsName];
          if (!col) return null;
          return ilike(sql`${col}::text`, `%${search}%`);
        })
        .filter((x): x is NonNullable<typeof x> => x != null);
      if (ors.length > 0) whereClause = or(...ors);
    }

    for (const [key, val] of Object.entries(req.query)) {
      let raw: string | null = null;
      if (key.startsWith("filter_")) {
        raw = key.slice("filter_".length);
      } else {
        const bracket = key.match(/^filter\[(.+)\]$/);
        if (bracket) raw = bracket[1]!;
      }
      if (raw === null) continue;
      const v = String(val);
      if (v === "") continue;

      let colName = raw;
      const m = colName.match(/^(eq|gte|lte)_(.+)$/);
      const op: "contains" | "eq" | "gte" | "lte" = m
        ? (m[1] as "eq" | "gte" | "lte")
        : "contains";
      if (m) colName = m[2]!;

      const meta = cols.find((c) => c.name === colName || c.jsName === colName);
      if (!meta || meta.isPassword) continue;
      const col = tableCols[meta.jsName];
      if (!col) continue;

      let cond;
      if (op === "eq") {
        if (meta.dataType === "boolean") {
          cond = eq(col, v === "true" || v === "1");
        } else if (meta.dataType === "number") {
          const n = Number(v);
          if (!Number.isFinite(n)) continue;
          cond = eq(col, n);
        } else {
          cond = eq(sql`${col}::text`, v);
        }
      } else if (op === "gte") {
        if (meta.dataType === "number") {
          const n = Number(v);
          if (!Number.isFinite(n)) continue;
          cond = gte(col, n);
        } else {
          cond = gte(sql`${col}::text`, v);
        }
      } else if (op === "lte") {
        if (meta.dataType === "number") {
          const n = Number(v);
          if (!Number.isFinite(n)) continue;
          cond = lte(col, n);
        } else {
          cond = lte(sql`${col}::text`, v);
        }
      } else {
        cond = ilike(sql`${col}::text`, `%${v}%`);
      }
      whereClause = whereClause ? and(whereClause, cond) : cond;
    }

    let sortColumn: PgColumn | undefined;
    if (sortCol) {
      const meta = cols.find((c) => c.name === sortCol || c.jsName === sortCol);
      if (meta) sortColumn = tableCols[meta.jsName];
    }
    let effectiveOrder = order;
    if (!sortColumn) {
      if (tableName === "admin_audit_logs") {
        const createdAtCol = tableCols["createdAt"];
        if (createdAtCol) {
          sortColumn = createdAtCol;
          effectiveOrder = req.query.sort ? order : "desc";
        }
      } else {
        const idMeta = cols.find((c) => c.isPrimary);
        if (idMeta) sortColumn = tableCols[idMeta.jsName];
      }
    }

    const baseQuery = db.select().from(entry.table);
    const filtered = whereClause ? baseQuery.where(whereClause) : baseQuery;
    const ordered = sortColumn ? filtered.orderBy(effectiveOrder === "desc" ? desc(sortColumn) : asc(sortColumn)) : filtered;
    const rows = await ordered.limit(pageSize).offset((page - 1) * pageSize);

    const countQuery = db.select({ c: count() }).from(entry.table);
    const totalRows = await (whereClause ? countQuery.where(whereClause) : countQuery);
    const total = Number(totalRows[0]?.c ?? 0);

    const sanitized = rows.map((r) => stripHidden(r as Record<string, unknown>, entry.hiddenColumns, entry.passwordColumns));

    res.json({
      table: tableName,
      ar: entry.ar, en: entry.en,
      insertAllowed: entry.insertAllowed,
      mutateAllowed: entry.mutateAllowed,
      columns: cols,
      passwordColumns: entry.passwordColumns,
      rows: sanitized,
      total, page, pageSize,
    });
  } catch (e) {
    req.log.error({ err: e, table: tableName }, "[admin-databases GET rows]");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/databases/:table/:id/dependents", requireRole("super_admin", "admin"), async (req: Request, res: Response) => {
  const tableName = String(req.params.table);
  const entry = TABLE_REGISTRY[tableName];
  if (!entry) { res.status(404).json({ error: "Unknown table" }); return; }
  const rowId = Number(req.params.id);
  if (!Number.isInteger(rowId)) { res.status(400).json({ error: "Invalid id" }); return; }

  try {
    const refs = getFkReverseMap().get(tableName) ?? [];
    const dependents: { table: string; column: string; count: number }[] = [];
    for (const ref of refs) {
      const depEntry = TABLE_REGISTRY[ref.fromTable];
      if (!depEntry) continue;
      const depTableCols = depEntry.table as unknown as Record<string, PgColumn>;
      const depCol = depTableCols[ref.fromColumnJs];
      if (!depCol) continue;
      const r = await db.select({ c: count() }).from(depEntry.table).where(eq(depCol, rowId));
      const c = Number(r[0]?.c ?? 0);
      if (c > 0) dependents.push({ table: ref.fromTable, column: ref.fromColumn, count: c });
    }
    res.json({ dependents });
  } catch (e) {
    req.log.error({ err: e, table: tableName, id: rowId }, "[admin-databases dependents]");
    res.status(500).json({ error: "Internal server error" });
  }
});

function diff(before: Record<string, unknown>, after: Record<string, unknown>, passwordCols: string[]): Record<string, { from: unknown; to: unknown }> {
  const out: Record<string, { from: unknown; to: unknown }> = {};
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  for (const k of keys) {
    const a = before[k];
    const b = after[k];
    if (passwordCols.includes(toSnake(k))) {
      if (a !== b) out[k] = { from: a == null || a === "" ? null : "__password_set__", to: b == null || b === "" ? null : "__password_set__" };
      continue;
    }
    const aJson = JSON.stringify(a);
    const bJson = JSON.stringify(b);
    if (aJson !== bJson) out[k] = { from: a, to: b };
  }
  return out;
}

function sanitizeForAudit(record: Record<string, unknown>, passwordCols: string[]): Record<string, unknown> {
  if (passwordCols.length === 0) return record;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(record)) {
    if (passwordCols.includes(toSnake(k))) {
      out[k] = v == null || v === "" ? null : "__password_redacted__";
    } else {
      out[k] = v;
    }
  }
  return out;
}

type DbExecutor = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

async function writeAudit(
  tx: DbExecutor,
  admin: AdminSession,
  tableName: string,
  rowId: string | number,
  action: "insert" | "update" | "delete",
  changes: Record<string, unknown>,
  passwordCols: string[],
) {
  const safe = sanitizeForAudit(changes, passwordCols);
  await tx.insert(adminAuditLogsTable).values({
    actorAdminId: admin.userId,
    actorEmail: admin.email,
    actorRole: admin.role,
    tableName,
    rowId: String(rowId),
    action,
    changes: safe as never,
  });
}

function normalizeInsertChanges(payload: Record<string, unknown>): Record<string, { from: null; to: unknown }> {
  const out: Record<string, { from: null; to: unknown }> = {};
  for (const [k, v] of Object.entries(payload)) {
    out[k] = { from: null, to: v };
  }
  return out;
}

function normalizeDeleteChanges(before: Record<string, unknown>): Record<string, { from: unknown; to: null }> {
  const out: Record<string, { from: unknown; to: null }> = {};
  for (const [k, v] of Object.entries(before)) {
    if (v === null || v === undefined) continue;
    out[k] = { from: v, to: null };
  }
  return out;
}

const LOCKED_FIELDS = new Set(["id", "createdAt", "created_at"]);

function coerceValue(meta: ColumnMeta, raw: unknown): unknown {
  if (raw === null || raw === undefined) return null;
  if (raw === "" && !meta.notNull) return null;
  switch (meta.dataType) {
    case "number":
      if (typeof raw === "number") return raw;
      if (typeof raw === "string") {
        if (raw.trim() === "") return null;
        const n = Number(raw);
        return Number.isFinite(n) ? n : raw;
      }
      return raw;
    case "boolean":
      if (typeof raw === "boolean") return raw;
      if (typeof raw === "string") return raw === "true" || raw === "1";
      return Boolean(raw);
    case "date":
      if (raw instanceof Date) return raw;
      if (typeof raw === "string" || typeof raw === "number") {
        const d = new Date(raw);
        return isNaN(d.getTime()) ? raw : d;
      }
      return raw;
    default:
      return raw;
  }
}

async function buildPayload(
  entry: TableEntry,
  body: Record<string, unknown>,
  isUpdate: boolean,
): Promise<{ payload: Record<string, unknown>; error?: string }> {
  const cols = getColumnsMeta(entry);
  const colJsNames = new Set(cols.map((c) => c.jsName));
  const colDbNames = new Set(cols.map((c) => c.name));
  const unknown = Object.keys(body).filter((k) => !colJsNames.has(k) && !colDbNames.has(k));
  if (unknown.length > 0) {
    return { payload: {}, error: `Unknown column(s) for table: ${unknown.join(", ")}` };
  }
  const lockedAttempted = Object.keys(body).filter((k) => LOCKED_FIELDS.has(k));
  if (isUpdate && lockedAttempted.length > 0) {
    return { payload: {}, error: `Locked field(s) cannot be edited: ${lockedAttempted.join(", ")}` };
  }
  const coerced: Record<string, unknown> = {};
  for (const meta of cols) {
    const provided = (meta.jsName in body) || (meta.name in body);
    if (!provided) continue;
    if (!meta.editable) continue;
    if (isUpdate && meta.isPrimary) continue;
    const raw = body[meta.jsName] ?? body[meta.name];
    if (meta.isPassword) {
      if (raw == null || raw === "" || raw === "__password_set__") continue;
      coerced[meta.jsName] = await bcrypt.hash(String(raw), 10);
      continue;
    }
    coerced[meta.jsName] = coerceValue(meta, raw);
  }

  let schema = entry.insertSchema;
  if (isUpdate && schema instanceof z.ZodObject) {
    schema = schema.partial();
  } else if (isUpdate && "partial" in schema && typeof (schema as { partial?: unknown }).partial === "function") {
    schema = (schema as unknown as { partial: () => z.ZodTypeAny }).partial();
  }

  const validated = schema.safeParse(coerced);
  if (!validated.success) {
    const issue = validated.error.issues[0];
    const path = issue?.path?.join(".") ?? "";
    return { payload: {}, error: path ? `${path}: ${issue?.message ?? "invalid"}` : (issue?.message ?? "Validation failed") };
  }
  const data = validated.data as Record<string, unknown>;
  const dropped = Object.keys(coerced).filter((k) => !(k in data));
  if (dropped.length > 0) {
    return { payload: {}, error: `Unknown column(s) for table: ${dropped.join(", ")}` };
  }
  return { payload: data };
}

router.post("/admin/databases/:table", requireRole("super_admin", "admin"), async (req: Request, res: Response) => {
  const tableName = String(req.params.table);
  const entry = TABLE_REGISTRY[tableName];
  if (!entry) { res.status(404).json({ error: "Unknown table" }); return; }
  if (!entry.insertAllowed) { res.status(403).json({ error: "Insert not allowed for this table" }); return; }

  try {
    const built = await buildPayload(entry, (req.body ?? {}) as Record<string, unknown>, false);
    if (built.error) { res.status(400).json({ error: built.error }); return; }
    const payload = built.payload;

    const row = await db.transaction(async (tx) => {
      const inserted = await tx.insert(entry.table).values(payload as never).returning();
      const r = inserted[0] as Record<string, unknown> | undefined;
      if (r) {
        await writeAudit(tx, req.adminUser!, tableName, (r.id as number | string) ?? "", "insert", normalizeInsertChanges(payload), entry.passwordColumns);
      }
      return r;
    });
    res.json(row ? stripHidden(row, entry.hiddenColumns, entry.passwordColumns) : null);
  } catch (e: unknown) {
    req.log.error({ err: e, table: tableName }, "[admin-databases POST]");
    const msg = e instanceof Error ? e.message : "Internal server error";
    res.status(400).json({ error: msg });
  }
});

router.patch("/admin/databases/:table/:id", requireRole("super_admin", "admin"), async (req: Request, res: Response) => {
  const tableName = String(req.params.table);
  const entry = TABLE_REGISTRY[tableName];
  if (!entry) { res.status(404).json({ error: "Unknown table" }); return; }
  if (!entry.mutateAllowed) { res.status(403).json({ error: "This table is read-only" }); return; }

  const rowId = Number(req.params.id);
  if (!Number.isInteger(rowId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const idCol = getColumnByDbName(entry.table, "id");
  if (!idCol) { res.status(400).json({ error: "Table has no id column" }); return; }

  try {
    const built = await buildPayload(entry, (req.body ?? {}) as Record<string, unknown>, true);
    if (built.error) { res.status(400).json({ error: built.error }); return; }
    const payload = built.payload;

    const updated = await db.transaction(async (tx) => {
      const beforeRows = await tx.select().from(entry.table).where(eq(idCol, rowId)).limit(1);
      const before = beforeRows[0] as Record<string, unknown> | undefined;
      if (!before) throw new Error("__NOT_FOUND__");

      if (Object.keys(payload).length === 0) return before;

      const updatedRows = await tx.update(entry.table).set(payload as never).where(eq(idCol, rowId)).returning();
      const u = updatedRows[0] as Record<string, unknown> | undefined;
      if (u) {
        const changes = diff(before, u, entry.passwordColumns);
        if (Object.keys(changes).length > 0) {
          await writeAudit(tx, req.adminUser!, tableName, rowId, "update", changes, entry.passwordColumns);
        }
      }
      return u;
    });

    res.json(updated ? stripHidden(updated, entry.hiddenColumns, entry.passwordColumns) : null);
  } catch (e: unknown) {
    if (e instanceof Error && e.message === "__NOT_FOUND__") {
      res.status(404).json({ error: "Row not found" });
      return;
    }
    req.log.error({ err: e, table: tableName, id: rowId }, "[admin-databases PATCH]");
    const msg = e instanceof Error ? e.message : "Internal server error";
    res.status(400).json({ error: msg });
  }
});

router.delete("/admin/databases/:table/:id", requireRole("super_admin", "admin"), async (req: Request, res: Response) => {
  const tableName = String(req.params.table);
  const entry = TABLE_REGISTRY[tableName];
  if (!entry) { res.status(404).json({ error: "Unknown table" }); return; }
  if (!entry.mutateAllowed) { res.status(403).json({ error: "This table is read-only" }); return; }

  const rowId = Number(req.params.id);
  if (!Number.isInteger(rowId)) { res.status(400).json({ error: "Invalid id" }); return; }

  const idCol = getColumnByDbName(entry.table, "id");
  if (!idCol) { res.status(400).json({ error: "Table has no id column" }); return; }

  try {
    await db.transaction(async (tx) => {
      const beforeRows = await tx.select().from(entry.table).where(eq(idCol, rowId)).limit(1);
      const before = beforeRows[0] as Record<string, unknown> | undefined;
      if (!before) throw new Error("__NOT_FOUND__");

      await tx.delete(entry.table).where(eq(idCol, rowId));
      await writeAudit(tx, req.adminUser!, tableName, rowId, "delete", normalizeDeleteChanges(before), entry.passwordColumns);
    });
    res.json({ ok: true });
  } catch (e: unknown) {
    if (e instanceof Error && e.message === "__NOT_FOUND__") {
      res.status(404).json({ error: "Row not found" });
      return;
    }
    req.log.error({ err: e, table: tableName, id: rowId }, "[admin-databases DELETE]");
    const msg = e instanceof Error ? e.message : "Internal server error";
    res.status(400).json({ error: msg });
  }
});

export default router;
