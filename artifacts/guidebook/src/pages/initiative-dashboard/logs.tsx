import React, { useEffect, useState, useCallback } from "react";
import { useLanguage } from "@/lib/i18n";
import type { ApiInitiativeDashboard } from "@/lib/api";
import { fetchDashboardLogs, type ApiInitiativeLog } from "@/lib/api";

interface LogsSectionProps {
  dashboard: ApiInitiativeDashboard;
  userRole: string;
}

type LogTab = "global" | "track" | "personal" | "admin";

const TAB_CONFIG: { key: LogTab; ar: string; en: string; color: string }[] = [
  { key: "global",   ar: "العام",       en: "Global",      color: "var(--k-teal)" },
  { key: "track",    ar: "المسار",      en: "Track",       color: "var(--k-c-blue)" },
  { key: "personal", ar: "الشخصي",     en: "Personal",    color: "var(--k-c-purple)" },
  { key: "admin",    ar: "الإدارة",     en: "Admin/Audit", color: "var(--k-c-amber)" },
];

const ACTION_LABELS: Record<string, { ar: string; en: string; type: LogTab }> = {
  setup_complete:         { ar: "اكتمال إعداد لوحة التحكم",     en: "Dashboard setup completed",     type: "global" },
  phase_created:          { ar: "إضافة مرحلة جديدة",           en: "Phase created",                  type: "global" },
  phase_updated:          { ar: "تحديث مرحلة",                  en: "Phase updated",                  type: "global" },
  task_created:           { ar: "إضافة مهمة جديدة",             en: "Task created",                   type: "track" },
  task_updated:           { ar: "تحديث مهمة",                   en: "Task updated",                   type: "track" },
  finance_entry_created:  { ar: "إضافة بند مالي",               en: "Finance entry created",          type: "track" },
  finance_entry_updated:  { ar: "تحديث بند مالي",               en: "Finance entry updated",          type: "track" },
  finance_approved:       { ar: "موافقة على بند مالي",           en: "Finance item approved",          type: "admin" },
  finance_rejected:       { ar: "رفض بند مالي",                 en: "Finance item rejected",          type: "admin" },
  team_position_created:  { ar: "إضافة منصب في الفريق",         en: "Team position created",          type: "global" },
  team_position_updated:  { ar: "تحديث منصب في الفريق",         en: "Team position updated",          type: "global" },
  team_position_deleted:  { ar: "حذف منصب من الفريق",           en: "Team position deleted",          type: "global" },
  admin_status_changed:   { ar: "تغيير حالة المبادرة",          en: "Initiative status changed",      type: "admin" },
  admin_note_added:       { ar: "إضافة ملاحظة إدارية",          en: "Admin note added",               type: "admin" },
  admin_note_saved:       { ar: "حفظ ملاحظة إدارية",            en: "Admin note saved",               type: "admin" },
  admin_lock_toggled:     { ar: "تغيير حالة قفل التحرير",       en: "Edit lock toggled",             type: "admin" },
  admin_reviewed:         { ar: "مراجعة إدارية",                en: "Marked as reviewed",            type: "admin" },
  admin_finance_approved: { ar: "موافقة إدارية على بند مالي",   en: "Admin finance approval",        type: "admin" },
  admin_finance_rejected: { ar: "رفض إداري لبند مالي",          en: "Admin finance rejection",       type: "admin" },
};

const TYPE_COLORS: Record<LogTab, { border: string; bg: string; text: string }> = {
  global:   { border: "var(--k-teal)",       bg: "var(--k-teal-18)",     text: "var(--k-teal)" },
  track:    { border: "var(--k-c-blue)",     bg: "var(--k-c-blue-bg)",   text: "var(--k-c-blue)" },
  personal: { border: "var(--k-c-purple)",   bg: "var(--k-c-purple-bg)", text: "var(--k-c-purple)" },
  admin:    { border: "var(--k-c-amber)",    bg: "var(--k-c-amber-bg)",  text: "var(--k-c-amber)" },
};

function timeAgo(iso: string, ar: boolean): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return ar ? "الآن" : "just now";
  if (diff < 3600) { const m = Math.floor(diff / 60); return ar ? `منذ ${m} دقيقة` : `${m} min ago`; }
  if (diff < 86400) { const h = Math.floor(diff / 3600); return ar ? `منذ ${h} ساعة` : `${h}h ago`; }
  const d = Math.floor(diff / 86400);
  return ar ? `منذ ${d} يوم` : `${d}d ago`;
}

function inferTabType(log: ApiInitiativeLog): LogTab {
  const label = ACTION_LABELS[log.action];
  if (label) return label.type;
  if (log.action.startsWith("admin_")) return "admin";
  if (log.action.includes("task") || log.action.includes("finance")) return "track";
  return "global";
}

function getActionLabel(action: string, ar: boolean): string {
  const label = ACTION_LABELS[action];
  if (label) return ar ? label.ar : label.en;
  return action.replace(/_/g, " ");
}

function parseDetail(detail: string): Record<string, unknown> {
  try { return JSON.parse(detail) as Record<string, unknown>; } catch { return {}; }
}

export default function LogsSection({ dashboard, userRole }: LogsSectionProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [activeTab, setActiveTab] = useState<LogTab>("global");
  const [logs, setLogs] = useState<ApiInitiativeLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchDashboardLogs(dashboard.id, activeTab);
      setLogs(data);
    } catch {
      setError(ar ? "تعذر تحميل السجلات" : "Failed to load logs");
    } finally {
      setLoading(false);
    }
  }, [dashboard.id, activeTab, ar]);

  useEffect(() => { load(); }, [load]);

  const visibleTabs = TAB_CONFIG;

  const filteredLogs = [...logs].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const card: React.CSSProperties = {
    background: "var(--k-bg-2)",
    border: "1px solid var(--k-divider)",
    borderRadius: "1rem",
    padding: "1.25rem 1.5rem",
  };

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    borderRadius: "999px",
    fontWeight: 700,
    transition: "all 0.15s",
    fontSize: "0.84rem",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <div>
        <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
          {ar ? "سجلات النشاط" : "Activity Logs"}
        </h2>
        <p style={{ color: "var(--k-fg-muted)", fontSize: "0.84rem", margin: "0.25rem 0 0" }}>
          {ar ? "سجل كامل لجميع الإجراءات والأحداث" : "Full record of all actions and events"}
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
        {visibleTabs.map(tab => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                ...btnBase,
                padding: "0.45rem 1.1rem",
                background: active ? tab.color : "var(--k-bg-2)",
                border: `1px solid ${active ? tab.color : "var(--k-border)"}`,
                color: active ? "#fff" : "var(--k-fg-muted)",
              }}
            >
              {ar ? tab.ar : tab.en}
              <span style={{
                marginInlineStart: "0.4rem",
                fontSize: "0.7rem",
                background: active ? "rgba(255,255,255,0.25)" : "var(--k-bg-3)",
                color: active ? "#fff" : "var(--k-fg-faint)",
                padding: "0.1rem 0.4rem",
                borderRadius: "999px",
              }}>
                {logs.filter(l => inferTabType(l) === tab.key).length}
              </span>
            </button>
          );
        })}
        <button
          onClick={load}
          style={{ ...btnBase, padding: "0.45rem 0.9rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-faint)", marginInlineStart: "auto" }}
        >
          ↻ {ar ? "تحديث" : "Refresh"}
        </button>
      </div>

      {/* Log Feed */}
      <div style={card}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 120, color: "var(--k-fg-muted)", fontSize: "0.9rem" }}>
            {ar ? "جاري التحميل…" : "Loading…"}
          </div>
        ) : error ? (
          <div style={{ padding: "0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem", color: "var(--k-c-orange)", fontSize: "0.84rem" }}>
            {error}
          </div>
        ) : filteredLogs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2.5rem 1rem", color: "var(--k-fg-faint)" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.75rem", opacity: 0.5 }}>📋</div>
            <div style={{ fontSize: "0.9rem" }}>
              {ar ? "لا توجد سجلات في هذا القسم بعد" : "No logs in this section yet"}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
            {filteredLogs.map((log, i) => {
              const typeKey = inferTabType(log);
              const colors = TYPE_COLORS[typeKey];
              const detail = parseDetail(log.detail);
              const isLast = i === filteredLogs.length - 1;
              return (
                <div key={log.id} style={{
                  display: "flex",
                  gap: "0",
                  paddingBottom: isLast ? 0 : "0",
                }}>
                  {/* Left border indicator */}
                  <div style={{
                    width: 3,
                    borderRadius: 2,
                    background: colors.border,
                    flexShrink: 0,
                    alignSelf: "stretch",
                    marginInlineEnd: "1rem",
                  }} />

                  {/* Log content */}
                  <div style={{
                    flex: 1,
                    padding: "0.85rem 0",
                    borderBottom: isLast ? "none" : "1px solid var(--k-divider)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.3rem",
                  }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                        <span style={{
                          fontSize: "0.7rem", fontWeight: 700,
                          padding: "0.15rem 0.55rem",
                          background: colors.bg,
                          color: colors.text,
                          borderRadius: "999px",
                          letterSpacing: "0.04em",
                        }}>
                          {ar ? TAB_CONFIG.find(t => t.key === typeKey)?.ar : TAB_CONFIG.find(t => t.key === typeKey)?.en}
                        </span>
                        <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--k-fg)" }}>
                          {getActionLabel(log.action, ar)}
                        </span>
                      </div>
                      <span style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", whiteSpace: "nowrap", flexShrink: 0 }}>
                        {timeAgo(log.createdAt, ar)}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)" }}>
                        {log.actorName ?? (ar ? "النظام" : "System")}
                      </span>
                      {log.actorEmail && (
                        <span style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)" }}>— {log.actorEmail}</span>
                      )}
                    </div>

                    {/* Detail snippet */}
                    {Object.keys(detail).length > 0 && (
                      <div style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", marginTop: "0.1rem" }}>
                        {Object.entries(detail)
                          .filter(([k]) => !["actorUserId", "dashboardId"].includes(k))
                          .slice(0, 3)
                          .map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`)
                          .join(" · ")}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
