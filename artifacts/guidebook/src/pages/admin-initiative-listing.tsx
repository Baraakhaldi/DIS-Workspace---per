import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { isAdminAuthenticated, getStoredAdminRole } from "./admin-login";
import { fetchAdminInitiativeDashboards, getAdminToken, adminLogout, type ApiAdminInitiativeDashboard } from "@/lib/api";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";

const SESSION_KEY = "k_admin_auth";

const STATUS_PAL: Record<string, { bg: string; c: string; b: string }> = {
  "مقترحة":      { bg: "var(--k-c-blue-bg)",   c: "var(--k-c-blue)",   b: "var(--k-c-blue-border)"   },
  "قيد الدراسة": { bg: "var(--k-c-amber-bg)",  c: "var(--k-c-amber)",  b: "var(--k-c-amber-border)"  },
  "مقبولة":      { bg: "var(--k-c-teal-bg)",   c: "var(--k-c-teal)",   b: "var(--k-c-teal-border)"   },
  "مرفوضة":      { bg: "var(--k-c-orange-bg)", c: "var(--k-c-orange)", b: "var(--k-c-orange-border)" },
  "مؤجلة":       { bg: "var(--k-bg-2)",        c: "var(--k-fg-60)",    b: "var(--k-divider)"         },
};

const TYPE_LABELS: Record<string, { ar: string; en: string }> = {
  conference:  { ar: "مؤتمر",   en: "Conference" },
  forum:       { ar: "ملتقى",   en: "Forum" },
  competition: { ar: "مسابقة",  en: "Competition" },
  exhibition:  { ar: "معرض",    en: "Exhibition" },
  campaign:    { ar: "حملة",    en: "Campaign" },
  other:       { ar: "أخرى",    en: "Other" },
};

const STATUS_LABELS: Record<string, { ar: string; en: string }> = {
  "مقترحة":      { ar: "مقترحة",      en: "Proposed" },
  "قيد الدراسة": { ar: "قيد الدراسة", en: "Under Review" },
  "مقبولة":      { ar: "مقبولة",      en: "Accepted" },
  "مرفوضة":      { ar: "مرفوضة",      en: "Rejected" },
  "مؤجلة":       { ar: "مؤجلة",       en: "Deferred" },
};

function formatDate(iso: string, ar: boolean) {
  try {
    return new Date(iso).toLocaleDateString(ar ? "ar-SA" : "en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch { return iso; }
}

function timeAgo(iso: string | null | undefined, ar: boolean): string {
  if (!iso) return ar ? "—" : "—";
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return ar ? "الآن" : "just now";
  if (diff < 3600) { const m = Math.floor(diff / 60); return ar ? `منذ ${m} دقيقة` : `${m}m ago`; }
  if (diff < 86400) { const h = Math.floor(diff / 3600); return ar ? `منذ ${h} ساعة` : `${h}h ago`; }
  const d = Math.floor(diff / 86400);
  return ar ? `منذ ${d} يوم` : `${d}d ago`;
}

export default function AdminInitiativeListingPage() {
  const [, setLocation] = useLocation();
  const { dir, lang } = useLanguage();
  const ar = lang === "ar";

  const [adminRole, setAdminRole] = useState("");
  const [dashboards, setDashboards] = useState<ApiAdminInitiativeDashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      setLocation("/admin");
      return;
    }
    const role = getStoredAdminRole();
    setAdminRole(role);
    if (role !== "super_admin" && role !== "admin") {
      setLocation("/admin/dashboard");
      return;
    }

    fetchAdminInitiativeDashboards()
      .then(data => { setDashboards(data); setLoading(false); })
      .catch(() => { setError(ar ? "تعذر تحميل المبادرات" : "Failed to load dashboards"); setLoading(false); });
  }, [setLocation, ar]);

  async function handleLogout() {
    await adminLogout();
    localStorage.removeItem(SESSION_KEY);
    setLocation("/admin");
  }

  const filtered = dashboards.filter(d => {
    const q = search.toLowerCase();
    const matchSearch = !q || d.initiativeName.toLowerCase().includes(q) || d.leaderName.toLowerCase().includes(q);
    const matchStatus = !statusFilter || d.initiativeStatus === statusFilter;
    return matchSearch && matchStatus;
  });

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  const card: React.CSSProperties = {
    background: "var(--k-bg-2)",
    border: "1px solid var(--k-divider)",
    borderRadius: "1rem",
    padding: "1.25rem 1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.85rem",
  };

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      {/* Header */}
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
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <button
            onClick={() => setLocation("/admin/dashboard")}
            style={{ ...btnBase, background: "transparent", border: "none", padding: "0.4rem", color: "var(--k-fg-muted)", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "0.35rem" }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d={ar ? "M6 3l5 5-5 5" : "M10 3L5 8l5 5"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {ar ? "لوحة الإدارة" : "Admin Dashboard"}
          </button>
          <span style={{ color: "var(--k-fg-faint)", fontSize: "0.8rem" }}>/</span>
          <span style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "0.95rem", color: "var(--k-fg)" }}>
            {ar ? "لوحات المبادرات" : "Initiative Dashboards"}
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

      <div style={{ flex: 1, padding: "2rem 1.5rem", maxWidth: 1100, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        {/* Title + stats */}
        <div style={{ marginBottom: "1.5rem" }}>
          <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.7rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "لوحات إدارة المبادرات" : "Initiative Management Dashboards"}
          </h1>
          <p style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem", margin: "0.4rem 0 0" }}>
            {ar ? `${dashboards.length} مبادرة مسجلة` : `${dashboards.length} registered dashboards`}
          </p>
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={ar ? "بحث باسم المبادرة أو القائد…" : "Search by name or leader…"}
            style={{
              flex: 1, minWidth: 220,
              padding: "0.6rem 1rem",
              background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
              borderRadius: "0.65rem", color: "var(--k-fg)",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem",
            }}
          />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            style={{
              padding: "0.6rem 1rem",
              background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
              borderRadius: "0.65rem", color: "var(--k-fg)",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem",
            }}
          >
            <option value="">{ar ? "كل الحالات" : "All Statuses"}</option>
            {Object.entries(STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>{ar ? v.ar : v.en}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 200, color: "var(--k-fg-muted)" }}>
            {ar ? "جاري التحميل…" : "Loading…"}
          </div>
        ) : error ? (
          <div style={{ padding: "1rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)" }}>
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--k-fg-faint)" }}>
            <div style={{ fontSize: "2.5rem", marginBottom: "1rem", opacity: 0.4 }}>📋</div>
            <div style={{ fontSize: "1rem" }}>{ar ? "لا توجد نتائج" : "No results found"}</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" }}>
            {filtered.map(d => {
              const pal = STATUS_PAL[d.initiativeStatus] ?? STATUS_PAL["مقترحة"];
              const typeLabel = TYPE_LABELS[d.type];
              return (
                <div key={d.id} style={card}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "0.5rem" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1rem", color: "var(--k-fg)", marginBottom: "0.25rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {d.initiativeName}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)" }}>
                        {ar ? "القائد: " : "Leader: "}{d.leaderName || "—"}
                      </div>
                    </div>
                    <span style={{
                      padding: "0.2rem 0.7rem", flexShrink: 0,
                      background: pal.bg, color: pal.c, border: `1px solid ${pal.b}`,
                      borderRadius: "999px", fontSize: "0.72rem", fontWeight: 700,
                    }}>
                      {ar ? STATUS_LABELS[d.initiativeStatus]?.ar : STATUS_LABELS[d.initiativeStatus]?.en}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {typeLabel && (
                      <span style={{ fontSize: "0.76rem", padding: "0.15rem 0.6rem", background: "var(--k-teal-18)", color: "var(--k-teal)", border: "1px solid var(--k-teal-45)", borderRadius: "999px", fontWeight: 700 }}>
                        {ar ? typeLabel.ar : typeLabel.en}
                      </span>
                    )}
                    <span style={{ fontSize: "0.76rem", padding: "0.15rem 0.6rem", background: "var(--k-bg)", color: "var(--k-fg-muted)", border: "1px solid var(--k-border)", borderRadius: "999px" }}>
                      {d.trackCount} {ar ? "مسارات" : "tracks"}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "1rem", fontSize: "0.78rem", color: "var(--k-fg-faint)" }}>
                    <span>{ar ? "تاريخ الإنشاء: " : "Created: "}{formatDate(d.createdAt, ar)}</span>
                    {d.lastLogAt && (
                      <span>{ar ? "آخر نشاط: " : "Last activity: "}{timeAgo(d.lastLogAt, ar)}</span>
                    )}
                  </div>

                  {d.slug ? (
                    <button
                      onClick={() => setLocation(`/dashboard/${d.slug}`)}
                      style={{ ...btnBase, padding: "0.55rem 1rem", background: "var(--k-teal)", border: "none", color: "#fff", fontSize: "0.84rem", textAlign: "center" }}
                    >
                      {ar ? "فتح اللوحة" : "Open Dashboard"}
                    </button>
                  ) : (
                    <button
                      disabled
                      title={ar ? "لم يقم القائد بإعداد لوحة المبادرة بعد" : "Leader has not set up the initiative dashboard yet"}
                      style={{ ...btnBase, padding: "0.55rem 1rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-faint)", fontSize: "0.84rem", textAlign: "center", cursor: "not-allowed" }}
                    >
                      {ar ? "في انتظار الإعداد" : "Awaiting Setup"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

