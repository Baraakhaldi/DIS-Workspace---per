import { useState, useEffect, useCallback, type CSSProperties } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { isAdminAuthenticated, getStoredAdminRole } from "./admin-login";
import {
  fetchAdminDbTables, fetchAdminDbRows, fetchAdminDbDependents,
  adminDbInsertRow, adminDbUpdateRow, adminDbDeleteRow, adminLogout,
  type AdminDbTableInfo, type AdminDbRowsResponse, type AdminDbColumn, type AdminDbDependent,
} from "@/lib/api";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";

const SESSION_KEY = "k_admin_auth";
const PAGE_SIZE = 50;

const SENSITIVE_NAMES = new Set(["id", "role", "status", "slug", "email", "student_id", "password", "created_at"]);

const ENUM_OPTIONS: Record<string, string[]> = {
  role: ["super_admin", "admin", "evaluator", "user"],
  status: ["pending", "approved", "rejected", "in_progress", "completed", "active", "inactive"],
  severity: ["info", "warning", "error", "critical"],
  action: ["insert", "update", "delete"],
  gender: ["male", "female"],
};

function isSensitiveCol(col: AdminDbColumn): boolean {
  return col.isSensitive || col.isPassword || col.isPrimary || col.isForeignKey || SENSITIVE_NAMES.has(col.name);
}

function formatCellValue(v: unknown, col: AdminDbColumn, opts?: { tableName?: string }): string {
  if (v === null || v === undefined) return "—";
  if (col.isPassword) return v === "__password_set__" ? "(set)" : "(empty)";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (opts?.tableName === "admin_audit_logs" && col.name === "changes" && typeof v === "object") {
    try {
      const s = JSON.stringify(v);
      return s.length > 80 ? s.slice(0, 80) + "…" : s;
    } catch { return String(v); }
  }
  if (typeof v === "object") {
    try { return JSON.stringify(v); } catch { return String(v); }
  }
  if (col.dataType === "date" || col.name === "created_at" || col.name === "updated_at") {
    try { return new Date(String(v)).toLocaleString(); } catch { return String(v); }
  }
  const s = String(v);
  return s.length > 80 ? s.slice(0, 80) + "…" : s;
}

function renderColumnFilter(c: AdminDbColumn, filters: Record<string, string>, setFilters: (f: Record<string, string>) => void, ar: boolean) {
  if (c.isPassword) return null;
  const enumKey = ENUM_OPTIONS[c.name];
  const baseStyle: CSSProperties = {
    padding: "0.25rem 0.4rem",
    background: "var(--k-bg)", border: "1px solid var(--k-divider)",
    borderRadius: "0.3rem", color: "var(--k-fg)",
    fontSize: "0.72rem", fontFamily: "monospace",
    boxSizing: "border-box",
  };
  if (enumKey) {
    return (
      <select
        value={filters[`eq_${c.jsName}`] ?? ""}
        onChange={(e) => setFilters({ ...filters, [`eq_${c.jsName}`]: e.target.value })}
        style={{ ...baseStyle, width: "100%" }}
      >
        <option value="">{ar ? "كل القيم" : "any"}</option>
        {enumKey.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    );
  }
  if (c.dataType === "boolean") {
    return (
      <select
        value={filters[`eq_${c.jsName}`] ?? ""}
        onChange={(e) => setFilters({ ...filters, [`eq_${c.jsName}`]: e.target.value })}
        style={{ ...baseStyle, width: "100%" }}
      >
        <option value="">{ar ? "أي" : "any"}</option>
        <option value="true">true</option>
        <option value="false">false</option>
      </select>
    );
  }
  if (c.dataType === "number") {
    return (
      <div style={{ display: "flex", gap: "0.2rem" }}>
        <input
          value={filters[`gte_${c.jsName}`] ?? ""}
          onChange={(e) => setFilters({ ...filters, [`gte_${c.jsName}`]: e.target.value })}
          placeholder={ar ? "≥" : "≥"}
          style={{ ...baseStyle, width: "50%" }}
          inputMode="numeric"
        />
        <input
          value={filters[`lte_${c.jsName}`] ?? ""}
          onChange={(e) => setFilters({ ...filters, [`lte_${c.jsName}`]: e.target.value })}
          placeholder={ar ? "≤" : "≤"}
          style={{ ...baseStyle, width: "50%" }}
          inputMode="numeric"
        />
      </div>
    );
  }
  return (
    <input
      value={filters[c.jsName] ?? ""}
      onChange={(e) => setFilters({ ...filters, [c.jsName]: e.target.value })}
      placeholder={ar ? "تصفية…" : "filter…"}
      style={{ ...baseStyle, width: "100%" }}
    />
  );
}

export default function AdminDatabasesPage() {
  const [, setLocation] = useLocation();
  const { dir, lang } = useLanguage();
  const ar = lang === "ar";

  const [adminRole, setAdminRole] = useState("");
  const [tables, setTables] = useState<AdminDbTableInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTable, setActiveTable] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdminAuthenticated()) { setLocation("/admin"); return; }
    const role = getStoredAdminRole();
    setAdminRole(role);
    if (role !== "super_admin" && role !== "admin") {
      setLocation("/admin/dashboard");
      return;
    }
    fetchAdminDbTables()
      .then(t => { setTables(t); setLoading(false); })
      .catch((e: unknown) => {
        const msg = e instanceof Error ? e.message : "";
        if (/\b403\b|forbidden/i.test(msg)) {
          // Stale or tampered localStorage role: API is the source of truth.
          setLocation("/admin/dashboard");
          return;
        }
        setError(ar ? "تعذر تحميل قائمة الجداول" : "Failed to load tables");
        setLoading(false);
      });
  }, [setLocation, ar]);

  async function handleLogout() {
    await adminLogout();
    localStorage.removeItem(SESSION_KEY);
    setLocation("/admin");
  }

  async function refreshTables() {
    try {
      const t = await fetchAdminDbTables();
      setTables(t);
    } catch { /* ignore */ }
  }

  const btnBase: CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  const card: CSSProperties = {
    background: "var(--k-bg-2)",
    border: "1px solid var(--k-divider)",
    borderRadius: "1rem",
    padding: "1.25rem 1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.85rem",
    cursor: "pointer",
  };

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      <div style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "var(--k-nav-bg)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--k-nav-border)",
        padding: "0 1.5rem",
        height: 60,
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
          <button
            onClick={() => activeTable ? setActiveTable(null) : setLocation("/admin/dashboard")}
            style={{ ...btnBase, background: "transparent", border: "none", padding: "0.4rem", color: "var(--k-fg-muted)", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.35rem" }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d={ar ? "M6 3l5 5-5 5" : "M10 3L5 8l5 5"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {activeTable ? (ar ? "كل الجداول" : "All Tables") : (ar ? "لوحة الإدارة" : "Admin Dashboard")}
          </button>
          <span style={{ color: "var(--k-fg-faint)", fontSize: "0.8rem" }}>/</span>
          <span style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "0.95rem", color: "var(--k-fg)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {ar ? "قواعد البيانات" : "Databases"}
            {activeTable && <span style={{ color: "var(--k-fg-faint)", marginInlineStart: "0.5rem" }}>· {activeTable}</span>}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <ThemeToggle />
          <LanguageToggle />
          <button
            onClick={handleLogout}
            style={{ ...btnBase, padding: "0.35rem 0.8rem", background: "transparent", border: "1px solid var(--k-border-weak)", fontSize: "0.8rem", color: "var(--k-fg-60)" }}
          >
            {ar ? "خروج" : "Logout"}
          </button>
        </div>
      </div>

      <div style={{ flex: 1, padding: "2rem 1.5rem", maxWidth: 1400, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        {!activeTable ? (
          <>
            <div style={{ marginBottom: "1.5rem" }}>
              <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.7rem", color: "var(--k-fg)", margin: 0 }}>
                {ar ? "إدارة قواعد البيانات" : "Database Management"}
              </h1>
              <p style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem", margin: "0.4rem 0 0" }}>
                {ar
                  ? "عرض وتعديل البيانات الخام لكل جدول. التعديلات تنعكس فوراً على جميع الصفحات الأخرى."
                  : "View and edit raw data for every table. Changes reflect immediately across all pages."}
              </p>
              {adminRole && (
                <p style={{ color: "var(--k-c-amber)", fontSize: "0.78rem", margin: "0.5rem 0 0" }}>
                  {ar
                    ? "تحذير: التعديل المباشر للبيانات قد يؤدي إلى عدم اتساق. كل عملية مسجَّلة في سجل التدقيق."
                    : "Warning: Direct edits may cause inconsistency. Every operation is recorded in the audit log."}
                </p>
              )}
            </div>

            {loading ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 200, color: "var(--k-fg-muted)" }}>
                {ar ? "جاري التحميل…" : "Loading…"}
              </div>
            ) : error ? (
              <div style={{ padding: "1rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)" }}>
                {error}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" }}>
                {tables.map(t => (
                  <div
                    key={t.name}
                    style={card}
                    onClick={() => setActiveTable(t.name)}
                    onKeyDown={(e) => { if (e.key === "Enter") setActiveTable(t.name); }}
                    role="button"
                    tabIndex={0}
                    data-admin-db-card={t.name}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1rem", color: "var(--k-fg)" }}>
                          {ar ? t.ar : t.en}
                        </div>
                        <code style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", fontFamily: "monospace" }}>{t.name}</code>
                      </div>
                      <span style={{
                        padding: "0.2rem 0.7rem", flexShrink: 0,
                        background: "var(--k-teal-18)", color: "var(--k-teal)",
                        border: "1px solid var(--k-teal-45)",
                        borderRadius: "999px", fontSize: "0.75rem", fontWeight: 800,
                      }}>
                        {t.rowCount.toLocaleString(ar ? "ar-SA" : "en-US")}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", lineHeight: 1.5 }}>
                      {ar ? t.descAr : t.descEn}
                    </div>
                    {!t.mutateAllowed ? (
                      <span style={{ fontSize: "0.7rem", padding: "0.15rem 0.5rem", background: "var(--k-c-amber-bg, var(--k-bg))", color: "var(--k-c-amber)", border: "1px solid var(--k-c-amber)", borderRadius: "999px", alignSelf: "flex-start", fontWeight: 700 }}>
                        {ar ? "للقراءة فقط" : "Read-only"}
                      </span>
                    ) : !t.insertAllowed && (
                      <span style={{ fontSize: "0.7rem", padding: "0.15rem 0.5rem", background: "var(--k-bg)", color: "var(--k-fg-faint)", border: "1px solid var(--k-divider)", borderRadius: "999px", alignSelf: "flex-start" }}>
                        {ar ? "للقراءة + التعديل + الحذف فقط" : "Read + edit + delete only"}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <RawTableView
            tableName={activeTable}
            insertAllowed={tables.find(t => t.name === activeTable)?.insertAllowed ?? false}
            mutateAllowed={tables.find(t => t.name === activeTable)?.mutateAllowed ?? true}
            onMutated={refreshTables}
          />
        )}
      </div>
    </div>
  );
}

function RawTableView({ tableName, insertAllowed, mutateAllowed, onMutated }: { tableName: string; insertAllowed: boolean; mutateAllowed: boolean; onMutated: () => void }) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const [data, setData] = useState<AdminDbRowsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [sort, setSort] = useState<{ col: string; order: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  const [editingRow, setEditingRow] = useState<Record<string, unknown> | null>(null);
  const [viewingRow, setViewingRow] = useState<Record<string, unknown> | null>(null);
  const [adding, setAdding] = useState(false);
  const [deletingRow, setDeletingRow] = useState<Record<string, unknown> | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [dependents, setDependents] = useState<AdminDbDependent[] | null>(null);
  const [colFilters, setColFilters] = useState<Record<string, string>>({});
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = setTimeout(() => setActiveFilters(colFilters), 350);
    return () => clearTimeout(t);
  }, [colFilters]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchAdminDbRows(tableName, {
        search,
        sort: sort?.col,
        order: sort?.order,
        page,
        pageSize: PAGE_SIZE,
        filters: activeFilters,
      });
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }, [tableName, search, sort, page, activeFilters]);

  useEffect(() => {
    if (!deletingRow) { setDependents(null); return; }
    const id = deletingRow.id as number;
    fetchAdminDbDependents(tableName, id)
      .then(r => setDependents(r.dependents))
      .catch(() => setDependents([]));
  }, [deletingRow, tableName]);

  useEffect(() => { void load(); }, [load]);

  function toggleSort(col: string) {
    setPage(1);
    setSort(prev => {
      if (!prev || prev.col !== col) return { col, order: "asc" };
      if (prev.order === "asc") return { col, order: "desc" };
      return null;
    });
  }

  async function handleDelete() {
    if (!deletingRow || !data) return;
    const id = deletingRow.id as number;
    try {
      await adminDbDeleteRow(tableName, id);
      setDeletingRow(null);
      setDeleteConfirmText("");
      void load();
      onMutated();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to delete");
    }
  }

  const inputStyle: CSSProperties = {
    padding: "0.5rem 0.8rem",
    background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
    borderRadius: "0.55rem", color: "var(--k-fg)",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem",
  };

  return (
    <div>
      <div style={{ display: "flex", gap: "0.6rem", marginBottom: "1rem", flexWrap: "wrap", alignItems: "center" }}>
        <form
          onSubmit={(e) => { e.preventDefault(); setPage(1); setSearch(searchInput); }}
          style={{ display: "flex", gap: "0.5rem", flex: 1, minWidth: 220 }}
        >
          <input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder={ar ? "بحث في كل الأعمدة النصية…" : "Search all text columns…"}
            style={{ ...inputStyle, flex: 1 }}
          />
          <button
            type="submit"
            style={{ ...inputStyle, background: "var(--k-teal)", color: "#fff", border: "none", cursor: "pointer", fontWeight: 700 }}
          >
            {ar ? "بحث" : "Search"}
          </button>
          {search && (
            <button
              type="button"
              onClick={() => { setSearchInput(""); setSearch(""); setPage(1); }}
              style={{ ...inputStyle, background: "transparent", cursor: "pointer" }}
            >
              {ar ? "مسح" : "Clear"}
            </button>
          )}
        </form>
        {insertAllowed && (
          <button
            onClick={() => setAdding(true)}
            style={{ ...inputStyle, background: "var(--k-teal)", color: "#fff", border: "none", cursor: "pointer", fontWeight: 700 }}
          >
            + {ar ? "إضافة سجل" : "Add Row"}
          </button>
        )}
      </div>

      {loading ? (
        <div style={{ padding: "2rem", textAlign: "center", color: "var(--k-fg-muted)" }}>
          {ar ? "جاري التحميل…" : "Loading…"}
        </div>
      ) : error ? (
        <div style={{ padding: "1rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)" }}>
          {error}
        </div>
      ) : !data ? null : (
        <>
          <div style={{ overflowX: "auto", border: "1px solid var(--k-divider)", borderRadius: "0.75rem", background: "var(--k-bg-2)" }}>
            <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 600, fontSize: "0.82rem" }}>
              <thead style={{ background: "var(--k-bg)" }}>
                <tr>
                  {data.columns.map(c => (
                    <th
                      key={c.name}
                      onClick={() => toggleSort(c.jsName)}
                      style={{
                        padding: "0.6rem 0.8rem",
                        textAlign: "start",
                        fontWeight: 700,
                        color: isSensitiveCol(c) ? "var(--k-c-amber)" : "var(--k-fg)",
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                        borderBottom: "1px solid var(--k-divider)",
                        userSelect: "none",
                      }}
                      title={isSensitiveCol(c) ? (ar ? "حقل حساس" : "Sensitive field") : undefined}
                    >
                      {isSensitiveCol(c) && <span style={{ marginInlineEnd: "0.3rem" }}>⚠</span>}
                      {c.name}
                      {sort?.col === c.jsName && (
                        <span style={{ marginInlineStart: "0.4rem", color: "var(--k-teal)" }}>
                          {sort.order === "asc" ? "▲" : "▼"}
                        </span>
                      )}
                    </th>
                  ))}
                  <th style={{ padding: "0.6rem 0.8rem", borderBottom: "1px solid var(--k-divider)" }}></th>
                </tr>
                <tr>
                  {data.columns.map(c => (
                    <th key={c.name} style={{ padding: "0.3rem 0.5rem", borderBottom: "1px solid var(--k-divider)", background: "var(--k-bg-2)" }}>
                      {renderColumnFilter(c, colFilters, (f) => { setPage(1); setColFilters(f); }, ar)}
                    </th>
                  ))}
                  <th style={{ padding: "0.3rem 0.5rem", borderBottom: "1px solid var(--k-divider)", background: "var(--k-bg-2)" }}></th>
                </tr>
              </thead>
              <tbody>
                {data.rows.length === 0 ? (
                  <tr>
                    <td colSpan={data.columns.length + 1} style={{ padding: "2rem", textAlign: "center", color: "var(--k-fg-faint)" }}>
                      {ar ? "لا توجد سجلات" : "No rows"}
                    </td>
                  </tr>
                ) : data.rows.map((row, idx) => (
                  <tr key={String(row.id ?? idx)} data-row-id={String(row.id ?? "")} style={{ borderBottom: "1px solid var(--k-divider)" }}>
                    {data.columns.map(c => (
                      <td
                        key={c.name}
                        style={{
                          padding: "0.55rem 0.8rem",
                          color: "var(--k-fg)",
                          fontFamily: c.isPrimary || c.isForeignKey || c.dataType === "number" ? "monospace" : undefined,
                          maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}
                      >
                        {formatCellValue(row[c.jsName], c, { tableName })}
                      </td>
                    ))}
                    <td style={{ padding: "0.4rem 0.6rem", whiteSpace: "nowrap" }}>
                      <button onClick={() => setViewingRow(row)} style={miniBtn("var(--k-teal)")}>{ar ? "عرض" : "View"}</button>
                      {mutateAllowed && (
                        <>
                          <button data-test-edit onClick={() => setEditingRow(row)} style={miniBtn("var(--k-c-blue)")}>{ar ? "تعديل" : "Edit"}</button>
                          <button data-test-delete onClick={() => { setDeletingRow(row); setDeleteConfirmText(""); }} style={miniBtn("var(--k-c-orange)")}>{ar ? "حذف" : "Delete"}</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)" }}>
              {ar
                ? `إجمالي: ${data.total.toLocaleString("ar-SA")} سجل · صفحة ${page} من ${Math.max(1, Math.ceil(data.total / PAGE_SIZE))}`
                : `Total: ${data.total.toLocaleString()} rows · Page ${page} of ${Math.max(1, Math.ceil(data.total / PAGE_SIZE))}`}
            </div>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <button disabled={page === 1} onClick={() => setPage(p => p - 1)} style={pageBtn(page === 1)}>
                {ar ? "السابق" : "Prev"}
              </button>
              <button
                disabled={page * PAGE_SIZE >= data.total}
                onClick={() => setPage(p => p + 1)}
                style={pageBtn(page * PAGE_SIZE >= data.total)}
              >
                {ar ? "التالي" : "Next"}
              </button>
            </div>
          </div>
        </>
      )}

      {viewingRow && data && (
        <RowDetailModal row={viewingRow} columns={data.columns} onClose={() => setViewingRow(null)} ar={ar} tableName={tableName} />
      )}

      {editingRow && data && (
        <EditRowModal
          tableName={tableName}
          row={editingRow}
          columns={data.columns}
          onClose={() => setEditingRow(null)}
          onSaved={() => { setEditingRow(null); void load(); onMutated(); }}
          ar={ar}
        />
      )}

      {adding && data && (
        <EditRowModal
          tableName={tableName}
          row={null}
          columns={data.columns}
          onClose={() => setAdding(false)}
          onSaved={() => { setAdding(false); void load(); onMutated(); }}
          ar={ar}
        />
      )}

      {deletingRow && (
        <Modal onClose={() => setDeletingRow(null)} ar={ar}>
          <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontSize: "1.1rem", color: "var(--k-c-orange)", marginTop: 0 }}>
            {ar ? "تأكيد الحذف" : "Confirm Delete"}
          </h3>
          <p style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
            {ar
              ? `هل تريد حذف هذا السجل من جدول "${tableName}"؟ هذا الإجراء لا يمكن التراجع عنه.`
              : `Delete this row from "${tableName}"? This action cannot be undone.`}
          </p>
          {dependents === null ? (
            <div style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)" }}>
              {ar ? "جاري فحص البيانات المرتبطة…" : "Checking related data…"}
            </div>
          ) : dependents.length > 0 ? (
            <div style={{ background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", padding: "0.65rem 0.8rem", borderRadius: "0.5rem", marginBottom: "0.8rem" }}>
              <div style={{ color: "var(--k-c-orange)", fontWeight: 700, fontSize: "0.82rem", marginBottom: "0.35rem" }}>
                ⚠ {ar ? "بيانات مرتبطة:" : "Related data found:"}
              </div>
              <ul style={{ margin: 0, paddingInlineStart: "1.2rem", color: "var(--k-fg)", fontSize: "0.78rem", fontFamily: "monospace" }}>
                {dependents.map(d => (
                  <li key={`${d.table}.${d.column}`}>
                    {d.table}.{d.column}: <strong>{d.count}</strong> {ar ? "صف" : "row(s)"}
                  </li>
                ))}
              </ul>
              <div style={{ fontSize: "0.74rem", color: "var(--k-fg-muted)", marginTop: "0.4rem" }}>
                {ar
                  ? "بعض هذه البيانات قد تُحذف تلقائياً (cascade)، وبعضها قد يمنع الحذف."
                  : "Some of these may cascade-delete, others may block the delete."}
              </div>
            </div>
          ) : (
            <div style={{ fontSize: "0.78rem", color: "var(--k-c-green, var(--k-fg-faint))", marginBottom: "0.5rem" }}>
              {ar ? "✓ لا توجد بيانات مرتبطة." : "✓ No related data found."}
            </div>
          )}
          <p style={{ fontSize: "0.85rem", color: "var(--k-fg)" }}>
            {ar ? "اكتب " : "Type "}<code style={{ background: "var(--k-bg)", padding: "0.1rem 0.4rem", borderRadius: 4, color: "var(--k-c-orange)" }}>DELETE</code>{ar ? " للتأكيد:" : " to confirm:"}
          </p>
          <input
            value={deleteConfirmText}
            onChange={e => setDeleteConfirmText(e.target.value)}
            style={{ ...inputStyle, width: "100%", boxSizing: "border-box", marginTop: "0.3rem" }}
            autoFocus
          />
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", justifyContent: "flex-end" }}>
            <button onClick={() => setDeletingRow(null)} style={{ ...inputStyle, background: "transparent", cursor: "pointer" }}>
              {ar ? "إلغاء" : "Cancel"}
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteConfirmText !== "DELETE" || dependents === null}
              title={dependents === null ? (ar ? "جاري فحص التبعيات…" : "Checking dependents…") : undefined}
              style={{
                ...inputStyle,
                background: deleteConfirmText === "DELETE" && dependents !== null ? "var(--k-c-orange)" : "var(--k-bg)",
                color: deleteConfirmText === "DELETE" && dependents !== null ? "#fff" : "var(--k-fg-faint)",
                border: "none",
                cursor: deleteConfirmText === "DELETE" && dependents !== null ? "pointer" : "not-allowed",
                fontWeight: 700,
              }}
            >
              {dependents === null ? (ar ? "فحص…" : "Checking…") : (ar ? "حذف نهائي" : "Delete")}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function miniBtn(color: string): CSSProperties {
  return {
    background: "transparent",
    border: `1px solid ${color}`,
    color,
    padding: "0.25rem 0.55rem",
    borderRadius: "0.4rem",
    fontSize: "0.72rem",
    fontWeight: 700,
    cursor: "pointer",
    marginInlineEnd: "0.3rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
  };
}

function pageBtn(disabled: boolean): CSSProperties {
  return {
    padding: "0.4rem 0.9rem",
    background: disabled ? "var(--k-bg)" : "var(--k-bg-2)",
    border: "1px solid var(--k-border)",
    borderRadius: "0.5rem",
    color: disabled ? "var(--k-fg-faint)" : "var(--k-fg)",
    cursor: disabled ? "not-allowed" : "pointer",
    fontSize: "0.82rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
  };
}

function Modal({ children, onClose, ar }: { children: React.ReactNode; onClose: () => void; ar: boolean }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(0,0,0,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "1rem",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        dir={ar ? "rtl" : "ltr"}
        style={{
          background: "var(--k-bg-2)",
          border: "1px solid var(--k-divider)",
          borderRadius: "1rem",
          padding: "1.25rem 1.5rem",
          maxWidth: 720, width: "100%",
          maxHeight: "85vh",
          overflowY: "auto",
          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function RowDetailModal({ row, columns, onClose, ar, tableName }: { row: Record<string, unknown>; columns: AdminDbColumn[]; onClose: () => void; ar: boolean; tableName?: string }) {
  return (
    <Modal onClose={onClose} ar={ar}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
          {ar ? "تفاصيل السجل" : "Row Details"}
        </h3>
        <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--k-fg-muted)", fontSize: "1.2rem" }}>×</button>
      </div>
      <div style={{ marginTop: "1rem", display: "grid", gap: "0.7rem" }}>
        {columns.map(c => {
          const val = row[c.jsName];
          let display: string;
          const isAuditChanges = tableName === "admin_audit_logs" && c.name === "changes";
          if (val === null || val === undefined) display = "—";
          else if (c.isPassword) display = val === "__password_set__" ? "(set)" : "(empty)";
          else if (isAuditChanges && typeof val === "object") {
            try { display = JSON.stringify(val, null, 2); } catch { display = String(val); }
          }
          else if (typeof val === "object") { try { display = JSON.stringify(val, null, 2); } catch { display = String(val); } }
          else display = String(val);
          return (
            <div key={c.name}>
              <div style={{ fontSize: "0.72rem", color: isSensitiveCol(c) ? "var(--k-c-amber)" : "var(--k-fg-faint)", fontWeight: 700, fontFamily: "monospace" }}>
                {isSensitiveCol(c) && "⚠ "}{c.name} <span style={{ opacity: 0.6 }}>({c.dataType})</span>
              </div>
              <div style={{
                background: "var(--k-bg)",
                padding: "0.5rem 0.7rem",
                borderRadius: "0.4rem",
                color: "var(--k-fg)",
                fontFamily: "monospace",
                fontSize: "0.8rem",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                marginTop: "0.2rem",
                maxHeight: 240, overflowY: "auto",
              }}>
                {display}
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

function EditRowModal({
  tableName, row, columns, onClose, onSaved, ar,
}: {
  tableName: string;
  row: Record<string, unknown> | null;
  columns: AdminDbColumn[];
  onClose: () => void;
  onSaved: () => void;
  ar: boolean;
}) {
  const editableCols = columns.filter(c => c.editable);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const c of editableCols) {
      const v = row?.[c.jsName];
      if (c.isPassword) init[c.jsName] = "";
      else if (v === null || v === undefined) init[c.jsName] = "";
      else if (typeof v === "object") { try { init[c.jsName] = JSON.stringify(v); } catch { init[c.jsName] = String(v); } }
      else init[c.jsName] = String(v);
    }
    return init;
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [pendingConfirm, setPendingConfirm] = useState<string[] | null>(null);

  const isUpdate = !!row;

  function buildPayload(): Record<string, unknown> {
    const payload: Record<string, unknown> = {};
    for (const c of editableCols) {
      const newVal = values[c.jsName];
      if (c.isPassword) {
        if (newVal && newVal !== "__password_set__") payload[c.jsName] = newVal;
        continue;
      }
      const original = row?.[c.jsName];
      const originalStr = original === null || original === undefined
        ? ""
        : typeof original === "object"
        ? (() => { try { return JSON.stringify(original); } catch { return String(original); } })()
        : String(original);
      if (isUpdate && newVal === originalStr) continue;
      if (!isUpdate && (newVal === "" || newVal === undefined) && (!c.notNull || c.hasDefault)) {
        continue;
      }
      if (c.dataType === "boolean") {
        if (!isUpdate && (newVal === "" || newVal === undefined)) continue;
        payload[c.jsName] = newVal === "true" || newVal === "1";
      } else if (c.dataType === "number") {
        payload[c.jsName] = newVal === "" ? null : Number(newVal);
      } else {
        payload[c.jsName] = newVal === "" ? null : newVal;
      }
    }
    return payload;
  }

  function getChangedSensitive(): string[] {
    const sensitiveChanged: string[] = [];
    for (const c of editableCols) {
      if (!isSensitiveCol(c)) continue;
      const newVal = values[c.jsName];
      if (c.isPassword) {
        if (newVal) sensitiveChanged.push(c.name);
        continue;
      }
      const original = row?.[c.jsName];
      const originalStr = original === null || original === undefined ? "" : typeof original === "object" ? JSON.stringify(original) : String(original);
      if (!isUpdate && newVal !== "") sensitiveChanged.push(c.name);
      else if (isUpdate && newVal !== originalStr) sensitiveChanged.push(c.name);
    }
    return sensitiveChanged;
  }

  async function doSave() {
    const payload = buildPayload();
    if (Object.keys(payload).length === 0) {
      onClose();
      return;
    }
    setSaving(true); setErr("");
    try {
      if (isUpdate) {
        await adminDbUpdateRow(tableName, row!.id as number, payload);
      } else {
        await adminDbInsertRow(tableName, payload);
      }
      onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  function attemptSave() {
    const sensitive = getChangedSensitive();
    if (sensitive.length > 0) {
      setPendingConfirm(sensitive);
    } else {
      void doSave();
    }
  }

  const fieldStyle: CSSProperties = {
    padding: "0.5rem 0.7rem",
    background: "var(--k-bg)", border: "1px solid var(--k-border)",
    borderRadius: "0.45rem", color: "var(--k-fg)",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem",
    width: "100%", boxSizing: "border-box",
  };

  return (
    <Modal onClose={onClose} ar={ar}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontSize: "1.1rem", color: "var(--k-fg)", margin: 0 }}>
          {isUpdate ? (ar ? "تعديل سجل" : "Edit Row") : (ar ? "إضافة سجل جديد" : "Add New Row")}
        </h3>
        <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--k-fg-muted)", fontSize: "1.2rem" }}>×</button>
      </div>
      <div style={{ marginTop: "1rem", display: "grid", gap: "0.8rem" }}>
        {editableCols.map(c => (
          <div key={c.name}>
            <label style={{
              display: "block", fontSize: "0.72rem", marginBottom: "0.25rem",
              color: isSensitiveCol(c) ? "var(--k-c-amber)" : "var(--k-fg-muted)",
              fontWeight: 700, fontFamily: "monospace",
            }}>
              {isSensitiveCol(c) && "⚠ "}
              {c.name} <span style={{ opacity: 0.6 }}>({c.dataType}{c.notNull ? "" : "?"})</span>
              {c.isPassword && <span style={{ marginInlineStart: "0.4rem", color: "var(--k-fg-faint)" }}>{ar ? "(فارغ = لا تغيير)" : "(blank = no change)"}</span>}
            </label>
            {c.dataType === "boolean" ? (
              <select value={values[c.jsName] ?? ""} onChange={e => setValues(v => ({ ...v, [c.jsName]: e.target.value }))} style={fieldStyle}>
                <option value="false">false</option>
                <option value="true">true</option>
              </select>
            ) : c.isPassword ? (
              <input
                type="password"
                value={values[c.jsName] ?? ""}
                onChange={e => setValues(v => ({ ...v, [c.jsName]: e.target.value }))}
                placeholder={ar ? "كلمة مرور جديدة" : "New password"}
                style={fieldStyle}
              />
            ) : (values[c.jsName]?.length ?? 0) > 60 ? (
              <textarea
                value={values[c.jsName] ?? ""}
                onChange={e => setValues(v => ({ ...v, [c.jsName]: e.target.value }))}
                rows={4}
                style={{ ...fieldStyle, resize: "vertical", fontFamily: "monospace" }}
              />
            ) : (
              <input
                data-test-field={c.jsName}
                value={values[c.jsName] ?? ""}
                onChange={e => setValues(v => ({ ...v, [c.jsName]: e.target.value }))}
                style={fieldStyle}
              />
            )}
          </div>
        ))}
      </div>
      {err && (
        <div style={{ marginTop: "0.8rem", padding: "0.6rem", background: "var(--k-c-orange-bg)", color: "var(--k-c-orange)", borderRadius: "0.4rem", fontSize: "0.82rem" }}>
          {err}
        </div>
      )}
      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "1.2rem" }}>
        <button onClick={onClose} style={{ ...fieldStyle, width: "auto", background: "transparent", cursor: "pointer" }}>
          {ar ? "إلغاء" : "Cancel"}
        </button>
        <button
          data-test-save
          onClick={attemptSave}
          disabled={saving}
          style={{ ...fieldStyle, width: "auto", background: "var(--k-teal)", color: "#fff", border: "none", cursor: saving ? "wait" : "pointer", fontWeight: 700 }}
        >
          {saving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "حفظ" : "Save")}
        </button>
      </div>

      {pendingConfirm && (
        <Modal onClose={() => setPendingConfirm(null)} ar={ar}>
          <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontSize: "1.1rem", color: "var(--k-c-amber)", marginTop: 0 }}>
            ⚠ {ar ? "تأكيد تعديل حقل حساس" : "Confirm sensitive field change"}
          </h3>
          <p style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem" }}>
            {ar ? "أنت على وشك تعديل الحقول الحساسة التالية:" : "You are about to modify the following sensitive fields:"}
          </p>
          <ul style={{ color: "var(--k-fg)", fontFamily: "monospace", fontSize: "0.85rem" }}>
            {pendingConfirm.map(n => <li key={n}>{n}</li>)}
          </ul>
          <p style={{ color: "var(--k-fg-muted)", fontSize: "0.82rem" }}>
            {ar ? "هذه الحقول قد تؤثر على السلامة المرجعية أو تسجيل الدخول. هل أنت متأكد؟" : "These fields may affect referential integrity or authentication. Are you sure?"}
          </p>
          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end", marginTop: "1rem" }}>
            <button onClick={() => setPendingConfirm(null)} style={{ ...fieldStyle, width: "auto", background: "transparent", cursor: "pointer" }}>
              {ar ? "إلغاء" : "Cancel"}
            </button>
            <button
              onClick={() => { setPendingConfirm(null); void doSave(); }}
              style={{ ...fieldStyle, width: "auto", background: "var(--k-c-amber)", color: "#fff", border: "none", cursor: "pointer", fontWeight: 700 }}
            >
              {ar ? "تأكيد التعديل" : "Confirm change"}
            </button>
          </div>
        </Modal>
      )}
    </Modal>
  );
}
