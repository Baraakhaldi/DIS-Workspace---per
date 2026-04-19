import { useState, useEffect, useCallback, Fragment } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import * as XLSX from "xlsx";
import {
  fetchInitiatives, fetchAdminUsers, adminLogout,
  adminUpdateUser, adminUpdateInitiative,
  adminDeleteInitiative, adminDeleteUser,
  type ApiInitiative, type ApiUser,
} from "@/lib/api";
import { isAdminAuthenticated } from "./admin-login";

function exportSubmissionsExcel(initiatives: ApiInitiative[]) {
  const rows = initiatives.map((i, idx) => {
    let answers: Record<string, { label: string; value: string }> = {};
    try { answers = JSON.parse(i.answers); } catch { /* empty */ }
    const base: Record<string, unknown> = {
      "#": idx + 1,
      "اسم المبادرة": i.name,
      "مقدم الطلب": [i.submitterFirstName, i.submitterLastName].filter(Boolean).join(" ") || i.submitterName,
      "رقم جامعي": i.submitterStudentId,
      "جوال مقدم الطلب": i.submitterPhone,
      "التصنيف": CATEGORY_LABELS[i.category] ?? i.category,
      "الحالة": i.status,
      "حجم الفريق": i.teamSize,
      "الميزانية": i.budget,
      "تاريخ التقديم": i.createdAt ? new Date(i.createdAt).toLocaleDateString("ar-SA") : "",
    };
    for (const [, { label, value }] of Object.entries(answers)) {
      if (value) base[label] = value;
    }
    return base;
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "الطلبات");
  XLSX.writeFile(wb, "submissions_export.xlsx");
}

function exportUsersExcel(users: ApiUser[]) {
  const rows = users.map((u, idx) => ({
    "#": idx + 1,
    "الاسم الأول": u.firstName,
    "الاسم الأخير": u.lastName,
    "البريد الإلكتروني": u.email,
    "الجوال": u.phone,
    "الفئة": u.role ?? "",
    "الجنس": u.gender === "male" ? "ذكر" : u.gender === "female" ? "أنثى" : "",
    "المنصب": u.position ?? "",
    "الرقم الجامعي": u.studentId ?? "",
    "التخصص": u.major ?? "",
    "سنة التخرج": u.graduationYear ?? "",
    "ساعات ترم 261": u.hoursTerm261 ?? "",
    "ساعات ترم 262": u.hoursTerm262 ?? "",
    "تاريخ التسجيل": u.createdAt ? new Date(u.createdAt).toLocaleDateString("ar-SA") : "",
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "المستخدمون");
  XLSX.writeFile(wb, "users_export.xlsx");
}

const SESSION_KEY = "k_admin_auth";

const CATEGORY_LABELS: Record<string, string> = {
  sports:       "رياضية",
  business:     "ريادة أعمال",
  interactive:  "تفاعلية",
  competition:  "مسابقات",
  educational:  "تعليمية",
  cultural:     "ثقافية",
  social:       "اجتماعية",
  voluntary:    "تطوعية",
  tech:         "تقنية",
  other:        "أخرى",
  community:    "خدمة مجتمعية",
  academic:     "أكاديمية / تعليمية",
  environment:  "بيئية",
};

const STATUS_PAL: Record<string, { bg: string; c: string; b: string }> = {
  "مقترحة":      { bg: "var(--k-c-blue-bg)",   c: "var(--k-c-blue)",   b: "var(--k-c-blue-border)"   },
  "قيد الدراسة": { bg: "var(--k-c-amber-bg)",  c: "var(--k-c-amber)",  b: "var(--k-c-amber-border)"  },
  "مقبولة":      { bg: "var(--k-c-teal-bg)",   c: "var(--k-c-teal)",   b: "var(--k-c-teal-border)"   },
  "مرفوضة":      { bg: "var(--k-c-orange-bg)", c: "var(--k-c-orange)", b: "var(--k-c-orange-border)" },
};

const ROLE_PAL: Record<string, { bg: string; c: string; b: string }> = {
  "بتروي":  { bg: "var(--k-c-teal-bg)",   c: "var(--k-c-teal)",   b: "var(--k-c-teal-border)"   },
  "زائر":   { bg: "var(--k-c-blue-bg)",   c: "var(--k-c-blue)",   b: "var(--k-c-blue-border)"   },
  "شريك":   { bg: "var(--k-c-purple-bg)", c: "var(--k-c-purple)", b: "var(--k-c-purple-border)" },
  "راعي":   { bg: "var(--k-c-amber-bg)",  c: "var(--k-c-amber)",  b: "var(--k-c-amber-border)"  },
};

function StatusBadge({ status }: { status: string }) {
  const pal = STATUS_PAL[status] ?? STATUS_PAL["مقترحة"];
  return (
    <span style={{
      padding: "0.2rem 0.7rem",
      background: pal.bg, color: pal.c,
      border: `1px solid ${pal.b}`,
      borderRadius: "999px",
      fontSize: "0.75rem", fontWeight: 700,
      whiteSpace: "nowrap",
    }}>{status}</span>
  );
}

function RoleBadge({ role }: { role: string | null }) {
  if (!role) return <span style={{ color: "var(--k-fg-faint)", fontSize: "0.8rem" }}>—</span>;
  const pal = ROLE_PAL[role] ?? { bg: "var(--k-bg-2)", c: "var(--k-fg-60)", b: "var(--k-border)" };
  return (
    <span style={{
      padding: "0.15rem 0.6rem",
      background: pal.bg, color: pal.c,
      border: `1px solid ${pal.b}`,
      borderRadius: "999px",
      fontSize: "0.75rem", fontWeight: 700,
      whiteSpace: "nowrap",
    }}>{role}</span>
  );
}

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString("ar-SA", { year: "numeric", month: "short", day: "numeric" });
  } catch { return iso; }
}

type Section = "overview" | "submissions" | "users";

function getSectionFromPath(path: string): Section {
  if (path.includes("/users")) return "users";
  if (path.includes("/submit-form")) return "submissions";
  return "overview";
}

export default function AdminDashboardPage() {
  const [location, setLocation] = useLocation();
  const section = getSectionFromPath(location);

  const [initiatives, setInitiatives] = useState<ApiInitiative[]>([]);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [errorInit, setErrorInit] = useState("");
  const [errorUsers, setErrorUsers] = useState("");
  const [searchInit, setSearchInit] = useState("");
  const [searchUsers, setSearchUsers] = useState("");
  const [highlightedInitId, setHighlightedInitId] = useState<number | null>(null);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      setLocation("/admin");
      return;
    }
    fetchInitiatives()
      .then(data => { setInitiatives(data); setLoadingInit(false); })
      .catch(() => { setErrorInit("تعذّر تحميل الطلبات. تأكد من تشغيل الـ API Server."); setLoadingInit(false); });
    fetchAdminUsers()
      .then(data => { setUsers(data); setLoadingUsers(false); })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : "";
        if (msg.includes("401") || msg.toLowerCase().includes("unauthorized")) {
          localStorage.removeItem(SESSION_KEY);
          setLocation("/admin");
          return;
        }
        setErrorUsers("تعذّر تحميل المستخدمين.");
        setLoadingUsers(false);
      });
  }, [setLocation]);

  async function logout() {
    await adminLogout();
    localStorage.removeItem(SESSION_KEY);
    setLocation("/admin");
  }

  const navigate = useCallback((s: Section) => {
    if (s === "overview") setLocation("/admin/dashboard");
    else if (s === "submissions") setLocation("/admin/dashboard/submit-form");
    else setLocation("/admin/dashboard/users");
  }, [setLocation]);

  function navigateToInitiative(initId: number) {
    setHighlightedInitId(initId);
    navigate("submissions");
  }

  const filteredInit = initiatives.filter(i =>
    i.name.toLowerCase().includes(searchInit.toLowerCase()) ||
    i.description.toLowerCase().includes(searchInit.toLowerCase()) ||
    (CATEGORY_LABELS[i.category] ?? i.category).includes(searchInit)
  );

  const filteredUsers = users.filter(u =>
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchUsers.toLowerCase()) ||
    u.email.toLowerCase().includes(searchUsers.toLowerCase()) ||
    u.phone.includes(searchUsers)
  );

  const navItems: { id: Section; label: string; icon: React.ReactNode }[] = [
    {
      id: "overview",
      label: "نظرة عامة",
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
          <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
          <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
          <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
        </svg>
      ),
    },
    {
      id: "submissions",
      label: "طلبات المبادرات",
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 4h12M2 8h8M2 12h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
      ),
    },
    {
      id: "users",
      label: "المستخدمون",
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
          <path d="M1 14c0-2.761 2.239-5 5-5s5 2.239 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          <path d="M11 7c1.105 0 2 .895 2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          <path d="M13 14c0-1.657-1.343-3-3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
      ),
    },
  ];

  return (
    <div dir="rtl" style={{
      minHeight: "100vh",
      background: "var(--k-bg)",
      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
      display: "flex",
      flexDirection: "column",
    }}>
      {/* Top bar */}
      <div style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "var(--k-nav-bg)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        borderBottom: "1px solid var(--k-nav-border)",
        padding: "0 1.5rem",
        height: 60,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{
            width: 30, height: 30,
            borderRadius: "50%",
            background: "var(--k-teal-18)",
            border: "1px solid var(--k-teal-30)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="14" height="14" viewBox="0 0 22 22" fill="none">
              <rect x="3" y="11" width="16" height="9" rx="1.5" stroke="var(--k-teal)" strokeWidth="1.8"/>
              <path d="M7 11V7a4 4 0 018 0v4" stroke="var(--k-teal)" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </div>
          <span style={{
            fontFamily: "'KFUPM Display', sans-serif",
            fontWeight: 800, fontSize: "0.95rem",
            color: "var(--k-fg)",
          }}>لوحة الإدارة</span>
        </div>
        <button
          onClick={logout}
          style={{
            display: "flex", alignItems: "center", gap: "0.4rem",
            background: "transparent",
            border: "1px solid var(--k-border-weak)",
            borderRadius: "0.5rem",
            padding: "0.35rem 0.8rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "0.8rem", fontWeight: 600,
            color: "var(--k-fg-60)",
            cursor: "pointer",
          }}
        >
          <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
            <path d="M5 2H3a1 1 0 00-1 1v8a1 1 0 001 1h2M9 10l3-3-3-3M12 7H5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          خروج
        </button>
      </div>

      {/* Body: sidebar + content */}
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>

        {/* Sidebar */}
        <aside style={{
          width: 220, flexShrink: 0,
          background: "var(--k-bg-2)",
          borderLeft: "1px solid var(--k-divider)",
          padding: "1.25rem 0.75rem",
          position: "sticky", top: 60,
          height: "calc(100vh - 60px)",
          overflowY: "auto",
          display: "flex", flexDirection: "column", gap: "0.35rem",
        }}>
          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-faint)", textTransform: "uppercase", letterSpacing: "0.06em", padding: "0 0.6rem", marginBottom: "0.4rem" }}>
            القسم
          </div>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              style={{
                display: "flex", alignItems: "center", gap: "0.6rem",
                padding: "0.6rem 0.75rem",
                background: section === item.id ? "var(--k-teal-07)" : "transparent",
                border: section === item.id ? "1px solid var(--k-teal-30)" : "1px solid transparent",
                borderRadius: "0.55rem",
                color: section === item.id ? "var(--k-teal)" : "var(--k-fg-60)",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.875rem",
                fontWeight: section === item.id ? 700 : 500,
                cursor: "pointer",
                textAlign: "right", width: "100%",
                transition: "all 0.15s ease",
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </aside>

        {/* Main content */}
        <main style={{ flex: 1, padding: "2rem", overflowY: "auto", minWidth: 0 }}>
          {section === "overview" && (
            <OverviewSection
              initiatives={initiatives}
              users={users}
              loadingInit={loadingInit}
              loadingUsers={loadingUsers}
              errorInit={errorInit}
              errorUsers={errorUsers}
            />
          )}
          {section === "submissions" && (
            <SubmissionsSection
              initiatives={filteredInit}
              allInitiatives={initiatives}
              loading={loadingInit}
              error={errorInit}
              search={searchInit}
              setSearch={setSearchInit}
              highlightedId={highlightedInitId}
              onHighlightClear={() => setHighlightedInitId(null)}
              onUpdate={(updated) => setInitiatives(prev => prev.map(i => i.id === updated.id ? updated : i))}
              onDelete={(id) => setInitiatives(prev => prev.filter(i => i.id !== id))}
            />
          )}
          {section === "users" && (
            <UsersSection
              users={filteredUsers}
              allUsers={users}
              initiatives={initiatives}
              loading={loadingUsers}
              error={errorUsers}
              search={searchUsers}
              setSearch={setSearchUsers}
              onUpdate={(updated) => setUsers(prev => prev.map(u => u.id === updated.id ? updated : u))}
              onDelete={(id) => setUsers(prev => prev.filter(u => u.id !== id))}
              onNavigateToInitiative={navigateToInitiative}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <div style={{
      flex: "1 1 160px",
      background: "var(--k-bg-2)",
      border: "1px solid var(--k-divider)",
      borderRadius: "0.85rem",
      padding: "1.1rem 1.3rem",
    }}>
      <div style={{
        fontFamily: "'KFUPM Display', sans-serif",
        fontSize: "2rem", fontWeight: 900, color, lineHeight: 1,
      }}>{value}</div>
      <div style={{ fontSize: "0.8rem", color: "var(--k-fg-60)", marginTop: "0.3rem" }}>{label}</div>
    </div>
  );
}

function SectionHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <h2 style={{
        fontFamily: "'KFUPM Display', sans-serif",
        fontSize: "1.25rem", fontWeight: 800, color: "var(--k-fg)", margin: 0,
      }}>{title}</h2>
      {subtitle && (
        <p style={{ fontSize: "0.83rem", color: "var(--k-fg-faint)", margin: "0.3rem 0 0" }}>{subtitle}</p>
      )}
    </div>
  );
}

function OverviewSection({
  initiatives, users, loadingInit, loadingUsers, errorInit, errorUsers,
}: {
  initiatives: ApiInitiative[];
  users: ApiUser[];
  loadingInit: boolean;
  loadingUsers: boolean;
  errorInit: string;
  errorUsers: string;
}) {
  const catCounts = initiatives.reduce<Record<string, number>>((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <div>
      <SectionHeading title="نظرة عامة" subtitle="إحصائيات عامة عن المنصة" />

      {(errorInit || errorUsers) && (
        <div style={{
          padding: "0.9rem 1.1rem", marginBottom: "1.5rem",
          background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)",
          borderRadius: "0.75rem", fontSize: "0.88rem", color: "var(--k-c-orange)",
        }}>
          {errorInit || errorUsers}
        </div>
      )}

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "2rem" }}>
        <StatCard label="إجمالي الطلبات" value={loadingInit ? "—" : initiatives.length} color="var(--k-teal)" />
        <StatCard label="إجمالي المستخدمين" value={loadingUsers ? "—" : users.length} color="var(--k-c-blue)" />
        <StatCard label="مقترحة" value={loadingInit ? "—" : initiatives.filter(i => i.status === "مقترحة").length} color="var(--k-c-amber)" />
        <StatCard label="مقبولة" value={loadingInit ? "—" : initiatives.filter(i => i.status === "مقبولة").length} color="var(--k-c-teal)" />
      </div>

      <h3 style={{
        fontFamily: "'KFUPM Display', sans-serif",
        fontSize: "1rem", fontWeight: 800, color: "var(--k-fg)", margin: "0 0 1rem",
      }}>الطلبات حسب التصنيف</h3>

      {loadingInit ? (
        <div style={{ color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>جارٍ التحميل…</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => {
            const count = catCounts[key] ?? 0;
            const pct = initiatives.length > 0 ? (count / initiatives.length) * 100 : 0;
            return (
              <div key={key} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ width: 130, fontSize: "0.82rem", color: "var(--k-fg-60)", flexShrink: 0, textAlign: "right" }}>
                  {label}
                </div>
                <div style={{
                  flex: 1, height: 8,
                  background: "var(--k-bg-2)",
                  border: "1px solid var(--k-divider)",
                  borderRadius: 99, overflow: "hidden",
                }}>
                  <div style={{
                    width: `${pct}%`, height: "100%",
                    background: "var(--k-teal)", borderRadius: 99,
                    transition: "width 0.4s ease",
                  }} />
                </div>
                <div style={{ width: 28, fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-82)", textAlign: "left" }}>
                  {count}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const STATUS_OPTIONS = ["مقترحة", "قيد المراجعة", "مقبولة", "مرفوضة", "مؤجلة"];

function SubmissionsSection({
  initiatives, allInitiatives, loading, error, search, setSearch, onUpdate, onDelete, highlightedId, onHighlightClear,
}: {
  initiatives: ApiInitiative[];
  allInitiatives: ApiInitiative[];
  loading: boolean;
  error: string;
  search: string;
  setSearch: (v: string) => void;
  onUpdate: (updated: ApiInitiative) => void;
  onDelete: (id: number) => void;
  highlightedId: number | null;
  onHighlightClear: () => void;
}) {
  const [selected, setSelected] = useState<ApiInitiative | null>(null);

  useEffect(() => {
    if (highlightedId !== null) {
      const found = initiatives.find(i => i.id === highlightedId);
      if (found) setSelected(found);
      const timer = setTimeout(onHighlightClear, 3000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [highlightedId, initiatives, onHighlightClear]);

  const thStyle: React.CSSProperties = {
    padding: "0.65rem 0.85rem",
    textAlign: "right",
    fontSize: "0.74rem", fontWeight: 700,
    color: "var(--k-fg-faint)", letterSpacing: "0.03em",
    background: "var(--k-bg-2)",
    borderBottom: "1px solid var(--k-divider)",
    whiteSpace: "nowrap",
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <SectionHeading title="طلبات المبادرات" subtitle="اضغط على أي طلب لعرض تفاصيله الكاملة وتعديلها" />
        <button
          onClick={() => exportSubmissionsExcel(allInitiatives)}
          disabled={allInitiatives.length === 0}
          style={{
            display: "flex", alignItems: "center", gap: "0.5rem",
            padding: "0.55rem 1.1rem",
            background: "rgba(26,171,181,0.1)", color: "var(--k-teal)",
            border: "1px solid var(--k-teal-30)", borderRadius: "0.6rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "0.85rem", fontWeight: 700,
            cursor: allInitiatives.length === 0 ? "default" : "pointer",
            opacity: allInitiatives.length === 0 ? 0.5 : 1,
            transition: "background 0.15s",
            flexShrink: 0,
          }}
          onMouseEnter={e => { if (allInitiatives.length > 0) (e.currentTarget as HTMLButtonElement).style.background = "rgba(26,171,181,0.2)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(26,171,181,0.1)"; }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v8M4 6l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          استخراج Excel
        </button>
      </div>

      <div style={{ marginBottom: "1.25rem" }}>
        <input
          type="text"
          placeholder="بحث بالاسم أو الوصف أو التصنيف…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: "100%", padding: "0.7rem 1rem",
            background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
            borderRadius: "0.65rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "0.9rem", color: "var(--k-fg)",
            outline: "none", direction: "rtl", boxSizing: "border-box",
          }}
        />
      </div>

      {loading && <div style={{ textAlign: "center", padding: "4rem", color: "var(--k-fg-faint)" }}>جارٍ التحميل…</div>}
      {error && (
        <div style={{
          padding: "1.2rem 1.4rem",
          background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)",
          borderRadius: "0.85rem", fontSize: "0.9rem", color: "var(--k-c-orange)",
        }}>{error}</div>
      )}
      {!loading && !error && initiatives.length === 0 && (
        <div style={{ textAlign: "center", padding: "4rem", color: "var(--k-fg-faint)" }}>لا توجد طلبات مطابقة.</div>
      )}

      {!loading && !error && initiatives.length > 0 && (
        <div style={{ overflowX: "auto", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", background: "var(--k-bg-2)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", direction: "rtl" }}>
            <thead>
              <tr>
                {["#", "اسم المبادرة", "مقدّم الطلب", "التصنيف", "الحالة", "تاريخ التقديم", ""].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {initiatives.map((item, idx) => {
                const isHighlighted = item.id === highlightedId;
                return (
                  <tr
                    key={item.id}
                    onClick={() => setSelected(item)}
                    style={{
                      borderBottom: "1px solid var(--k-divider)",
                      background: isHighlighted ? "var(--k-teal-10)" : idx % 2 === 0 ? "transparent" : "rgba(0,0,0,0.02)",
                      cursor: "pointer", transition: "background 0.12s ease",
                      outline: isHighlighted ? "2px solid var(--k-teal)" : "none",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = "var(--k-teal-07)")}
                    onMouseLeave={e => (e.currentTarget.style.background = isHighlighted ? "var(--k-teal-10)" : idx % 2 === 0 ? "transparent" : "rgba(0,0,0,0.02)")}
                  >
                    <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-faint)", fontSize: "0.8rem" }}>{idx + 1}</td>
                    <td style={{
                      padding: "0.7rem 0.85rem", fontFamily: "'KFUPM Display', sans-serif",
                      fontWeight: 700, color: "var(--k-fg)", maxWidth: 200,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>{item.name || "—"}</td>
                    <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-82)", fontSize: "0.85rem" }}>
                      {[item.submitterFirstName, item.submitterLastName].filter(Boolean).join(" ") || item.submitterName || "—"}
                    </td>
                    <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.85rem" }}>
                      {CATEGORY_LABELS[item.category] ?? item.category}
                    </td>
                    <td style={{ padding: "0.7rem 0.85rem" }}><StatusBadge status={item.status} /></td>
                    <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                      {formatDate(item.createdAt)}
                    </td>
                    <td style={{ padding: "0.7rem 0.85rem" }}>
                      <button
                        onClick={e => { e.stopPropagation(); setSelected(item); }}
                        style={{
                          background: "none", border: "1px solid var(--k-border)", borderRadius: "0.45rem",
                          padding: "0.3rem 0.55rem", cursor: "pointer", color: "var(--k-teal)",
                          display: "flex", alignItems: "center", gap: "0.3rem",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.78rem", fontWeight: 600,
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                          <path d="M9.5 1.5l3 3L4 13H1v-3L9.5 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        تفاصيل
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <InitiativeDetailModal
          initiative={selected}
          onClose={() => setSelected(null)}
          onSave={(updated) => { onUpdate(updated); setSelected(updated); }}
          onDelete={(id) => { onDelete(id); setSelected(null); }}
        />
      )}
    </div>
  );
}

function InitiativeDetailModal({ initiative, onClose, onSave, onDelete }: {
  initiative: ApiInitiative;
  onClose: () => void;
  onSave: (i: ApiInitiative) => void;
  onDelete: (id: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [name,        setName]        = useState(initiative.name);
  const [description, setDescription] = useState(initiative.description);
  const [status,      setStatus]      = useState(initiative.status);
  const [teamSize,    setTeamSize]    = useState(initiative.teamSize);

  const submitterFullName = [initiative.submitterFirstName, initiative.submitterLastName].filter(Boolean).join(" ")
    || initiative.submitterName || "—";
  const submitterPhone    = initiative.submitterPhone || "—";
  const submitterStudentId = initiative.submitterStudentId || "—";

  let parsedAnswers: Record<string, { label: string; value: string }> = {};
  try { parsedAnswers = JSON.parse(initiative.answers); } catch { /* empty */ }

  const answerEntries = Object.entries(parsedAnswers)
    .filter(([, v]) => v.value)
    .sort(([a], [b]) => {
      const n = (s: string) => parseInt(s.replace(/\D/g, "") || "0", 10);
      return n(a) - n(b);
    });

  async function handleSave() {
    setSaving(true); setSaveErr("");
    try {
      const updated = await adminUpdateInitiative(initiative.id, {
        name, description, status, teamSize,
      });
      onSave(updated);
      setEditing(false);
    } catch (e) {
      setSaveErr(e instanceof Error ? e.message : "تعذّر الحفظ");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await adminDeleteInitiative(initiative.id);
      onDelete(initiative.id);
    } catch (e) {
      setSaveErr(e instanceof Error ? e.message : "تعذّر الحذف");
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  function handleCancel() {
    setName(initiative.name);
    setDescription(initiative.description);
    setStatus(initiative.status);
    setTeamSize(initiative.teamSize);
    setSaveErr(""); setEditing(false);
  }

  const inp: React.CSSProperties = {
    padding: "0.5rem 0.7rem",
    background: editing ? "var(--k-bg)" : "transparent",
    border: editing ? "1px solid var(--k-border)" : "1px solid transparent",
    borderRadius: "0.45rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.87rem", color: "var(--k-fg)",
    outline: "none", width: "100%", boxSizing: "border-box" as const,
    transition: "border-color 0.15s, background 0.15s",
    direction: "rtl",
  };

  const Row = ({ label, value, edit }: { label: string; value: string; edit?: React.ReactNode }) => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.45rem 0", borderBottom: "1px solid var(--k-divider)" }}>
      <span style={{ width: 130, flexShrink: 0, fontSize: "0.76rem", fontWeight: 700, color: "var(--k-fg-faint)", paddingTop: "0.1rem" }}>{label}</span>
      {editing && edit ? edit : (
        <span style={{ fontSize: "0.87rem", color: value ? "var(--k-fg)" : "var(--k-fg-faint)", lineHeight: 1.6 }}>{value || "—"}</span>
      )}
    </div>
  );

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem",
          padding: "2rem", width: "100%", maxWidth: 620,
          maxHeight: "90vh", overflowY: "auto",
          display: "flex", flexDirection: "column", gap: "1.25rem", direction: "rtl",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
          <div>
            <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.15rem", color: "var(--k-fg)", lineHeight: 1.3 }}>
              {initiative.name || "طلب غير مُسمّى"}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", marginTop: "0.25rem" }}>
              #{initiative.id} · {formatDate(initiative.createdAt)}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <StatusBadge status={initiative.status} />
            <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-fg-faint)", padding: "0.25rem" }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        <div style={{
          background: "rgba(26,171,181,0.06)", border: "1px solid var(--k-teal-20)",
          borderRadius: "0.85rem", padding: "0.9rem 1.1rem",
          display: "flex", flexDirection: "column", gap: "0",
        }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-teal)", letterSpacing: "0.05em", marginBottom: "0.6rem" }}>
            بيانات مقدّم الطلب
          </div>
          <Row label="الاسم" value={submitterFullName} />
          <Row label="الرقم الجامعي" value={submitterStudentId} />
          <Row label="رقم التواصل" value={submitterPhone} />
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <Row label="اسم المبادرة" value={name} edit={<input value={name} onChange={e => setName(e.target.value)} style={inp} />} />
          <Row label="حجم الفريق" value={teamSize} edit={<input value={teamSize} onChange={e => setTeamSize(e.target.value)} style={inp} />} />
          <Row
            label="الحالة"
            value={status}
            edit={
              <select value={status} onChange={e => setStatus(e.target.value)} style={{ ...inp, appearance: "none" }}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            }
          />
          <Row label="وصف المبادرة" value={description} edit={
            <textarea value={description} onChange={e => setDescription(e.target.value)}
              rows={4}
              style={{ ...inp, resize: "vertical" as const }}
            />
          } />
        </div>

        {answerEntries.length > 0 && (
          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--k-teal)", letterSpacing: "0.04em", marginBottom: "0.75rem" }}>
              إجابات الاستبيان — سؤال بسؤال
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
              {answerEntries.map(([k, { label, value }]) => (
                <div key={k} style={{
                  display: "flex", alignItems: "flex-start", gap: "0.75rem",
                  padding: "0.55rem 0", borderBottom: "1px solid var(--k-divider)",
                }}>
                  <span style={{
                    width: 145, flexShrink: 0, fontSize: "0.74rem", fontWeight: 700,
                    color: "var(--k-fg-faint)", paddingTop: "0.15rem", lineHeight: 1.5,
                  }}>{label}</span>
                  <span style={{ fontSize: "0.87rem", color: "var(--k-fg)", lineHeight: 1.65, flex: 1 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {saveErr && (
          <div style={{ padding: "0.6rem 0.85rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem", fontSize: "0.83rem", color: "var(--k-c-orange)" }}>
            {saveErr}
          </div>
        )}

        {confirmDelete ? (
          <div style={{
            padding: "1rem 1.1rem",
            background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)",
            borderRadius: "0.75rem", display: "flex", alignItems: "center",
            justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap",
          }}>
            <span style={{ fontSize: "0.88rem", color: "var(--k-c-orange)", fontWeight: 600 }}>
              هل أنت متأكد من حذف هذا الطلب؟ لا يمكن التراجع.
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button onClick={() => setConfirmDelete(false)} style={{ padding: "0.45rem 1rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem", color: "var(--k-fg-60)", cursor: "pointer" }}>
                إلغاء
              </button>
              <button onClick={handleDelete} disabled={deleting} style={{ padding: "0.45rem 1rem", background: "var(--k-c-orange)", color: "#fff", border: "none", borderRadius: "0.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem", fontWeight: 700, cursor: deleting ? "default" : "pointer", opacity: deleting ? 0.7 : 1 }}>
                {deleting ? "جارٍ الحذف…" : "نعم، احذف"}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", gap: "0.65rem", justifyContent: "space-between", alignItems: "center" }}>
            <button onClick={() => setConfirmDelete(true)} style={{ padding: "0.5rem 1rem", background: "none", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.83rem", color: "var(--k-c-orange)", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M2 4h10M5 4V2.5h4V4M6 7v4M8 7v4M3 4l.7 7.3a1 1 0 001 .7h4.6a1 1 0 001-.7L11 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              حذف
            </button>
            <div style={{ display: "flex", gap: "0.65rem" }}>
              {editing ? (
                <>
                  <button onClick={handleCancel} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>
                    إلغاء
                  </button>
                  <button onClick={handleSave} disabled={saving} style={{ padding: "0.55rem 1.4rem", background: saving ? "rgba(26,171,181,0.45)" : "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", fontWeight: 700, cursor: saving ? "default" : "pointer" }}>
                    {saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}
                  </button>
                </>
              ) : (
                <>
                  <button onClick={onClose} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>
                    إغلاق
                  </button>
                  <button onClick={() => setEditing(true)} style={{ padding: "0.55rem 1.4rem", background: "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                      <path d="M9.5 1.5l3 3L4 13H1v-3L9.5 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    تعديل الطلب
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function UsersSection({
  users, allUsers, initiatives, loading, error, search, setSearch, onUpdate, onDelete, onNavigateToInitiative,
}: {
  users: ApiUser[];
  allUsers: ApiUser[];
  initiatives: ApiInitiative[];
  loading: boolean;
  error: string;
  search: string;
  setSearch: (v: string) => void;
  onUpdate: (updated: ApiUser) => void;
  onDelete: (id: number) => void;
  onNavigateToInitiative: (id: number) => void;
}) {
  const [selectedUser, setSelectedUser] = useState<ApiUser | null>(null);

  const thStyle: React.CSSProperties = {
    padding: "0.65rem 0.85rem",
    textAlign: "right",
    fontSize: "0.74rem", fontWeight: 700,
    color: "var(--k-fg-faint)", letterSpacing: "0.03em",
    background: "var(--k-bg-2)",
    borderBottom: "1px solid var(--k-divider)",
    whiteSpace: "nowrap",
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <SectionHeading title="المستخدمون المسجلون" subtitle="اضغط على اسم المستخدم لعرض ملفه الكامل" />
        <button
          onClick={() => exportUsersExcel(allUsers)}
          disabled={allUsers.length === 0}
          style={{
            display: "flex", alignItems: "center", gap: "0.5rem",
            padding: "0.55rem 1.1rem",
            background: "rgba(26,171,181,0.1)", color: "var(--k-teal)",
            border: "1px solid var(--k-teal-30)", borderRadius: "0.6rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "0.85rem", fontWeight: 700,
            cursor: allUsers.length === 0 ? "default" : "pointer",
            opacity: allUsers.length === 0 ? 0.5 : 1,
            transition: "background 0.15s",
            flexShrink: 0,
          }}
          onMouseEnter={e => { if (allUsers.length > 0) (e.currentTarget as HTMLButtonElement).style.background = "rgba(26,171,181,0.2)"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(26,171,181,0.1)"; }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v8M4 6l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          استخراج Excel
        </button>
      </div>

      <div style={{ marginBottom: "1.25rem" }}>
        <input
          type="text"
          placeholder="بحث بالاسم أو البريد أو الجوال…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: "100%", padding: "0.7rem 1rem",
            background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
            borderRadius: "0.65rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "0.9rem", color: "var(--k-fg)",
            outline: "none", direction: "rtl", boxSizing: "border-box",
          }}
        />
      </div>

      {loading && <div style={{ textAlign: "center", padding: "4rem", color: "var(--k-fg-faint)" }}>جارٍ التحميل…</div>}
      {error && (
        <div style={{
          padding: "1.2rem 1.4rem",
          background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)",
          borderRadius: "0.85rem", fontSize: "0.9rem", color: "var(--k-c-orange)",
        }}>{error}</div>
      )}
      {!loading && !error && users.length === 0 && (
        <div style={{ textAlign: "center", padding: "4rem", color: "var(--k-fg-faint)" }}>
          لا يوجد مستخدمون مسجلون حتى الآن.
        </div>
      )}

      {!loading && !error && users.length > 0 && (
        <div style={{ overflowX: "auto", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", background: "var(--k-bg-2)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", direction: "rtl", fontSize: "0.88rem" }}>
            <thead>
              <tr>
                {["#", "الاسم", "البريد الإلكتروني", "الجوال", "الفئة", "تاريخ التسجيل", ""].map(h => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, idx) => (
                <tr
                  key={u.id}
                  onClick={() => setSelectedUser(u)}
                  style={{
                    borderBottom: "1px solid var(--k-divider)",
                    background: idx % 2 === 0 ? "transparent" : "rgba(0,0,0,0.02)",
                    cursor: "pointer",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = "var(--k-teal-07)")}
                  onMouseLeave={e => (e.currentTarget.style.background = idx % 2 === 0 ? "transparent" : "rgba(0,0,0,0.02)")}
                >
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-faint)", fontSize: "0.8rem" }}>{idx + 1}</td>
                  <td style={{ padding: "0.7rem 0.85rem", fontWeight: 600, color: "var(--k-teal)", cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "3px" }}>
                    {[u.firstName, u.lastName].filter(Boolean).join(" ") || "—"}
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-82)", direction: "ltr", textAlign: "right" }}>{u.email}</td>
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-82)", direction: "ltr", textAlign: "right" }}>{u.phone || "—"}</td>
                  <td style={{ padding: "0.7rem 0.85rem" }}><RoleBadge role={u.role} /></td>
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.82rem", whiteSpace: "nowrap" }}>{formatDate(u.createdAt)}</td>
                  <td style={{ padding: "0.7rem 0.85rem" }}>
                    <button
                      onClick={e => { e.stopPropagation(); setSelectedUser(u); }}
                      style={{
                        background: "none", border: "1px solid var(--k-border)",
                        borderRadius: "0.45rem", padding: "0.3rem 0.55rem",
                        cursor: "pointer", color: "var(--k-teal)", display: "flex", alignItems: "center", gap: "0.3rem",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.78rem", fontWeight: 600,
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                        <path d="M1 7s2.5-5 6-5 6 5 6 5-2.5 5-6 5-6-5-6-5z" stroke="currentColor" strokeWidth="1.3"/>
                        <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="1.3"/>
                      </svg>
                      عرض
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {selectedUser && (
          <UserDetailModal
            user={selectedUser}
            initiatives={initiatives}
            onClose={() => setSelectedUser(null)}
            onSave={(updated) => { onUpdate(updated); setSelectedUser(updated); }}
            onDelete={(id) => { onDelete(id); setSelectedUser(null); }}
            onNavigateToInitiative={onNavigateToInitiative}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function UserDetailModal({ user, initiatives, onClose, onSave, onDelete, onNavigateToInitiative }: {
  user: ApiUser;
  initiatives: ApiInitiative[];
  onClose: () => void;
  onSave: (u: ApiUser) => void;
  onDelete: (id: number) => void;
  onNavigateToInitiative: (id: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName,  setLastName]  = useState(user.lastName);
  const [email,     setEmail]     = useState(user.email);
  const [phone,     setPhone]     = useState(user.phone);
  const [position,  setPosition]  = useState(user.position ?? "");
  const [password,  setPassword]  = useState(user.password ?? "");

  const matchedInitiative = initiatives.find(i =>
    (user.phone && i.submitterPhone && i.submitterPhone === user.phone) ||
    (user.studentId && i.submitterStudentId && i.submitterStudentId === user.studentId)
  ) ?? null;

  async function handleSave() {
    setSaving(true); setSaveErr("");
    try {
      const updated = await adminUpdateUser(user.id, {
        firstName, lastName, email, phone,
        position: position.trim() || null,
        password: password.trim() || null,
      });
      onSave(updated);
      setEditing(false);
    } catch (e) {
      setSaveErr(e instanceof Error ? e.message : "تعذّر الحفظ");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await adminDeleteUser(user.id);
      onDelete(user.id);
    } catch (e) {
      setSaveErr(e instanceof Error ? e.message : "تعذّر الحذف");
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  function handleCancel() {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setEmail(user.email);
    setPhone(user.phone);
    setPosition(user.position ?? "");
    setPassword(user.password ?? "");
    setSaveErr("");
    setEditing(false);
  }

  const inp: React.CSSProperties = {
    padding: "0.55rem 0.75rem",
    background: editing ? "var(--k-bg)" : "transparent",
    border: editing ? "1px solid var(--k-border)" : "1px solid transparent",
    borderRadius: "0.5rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.88rem",
    color: "var(--k-fg)",
    outline: "none",
    width: "100%",
    boxSizing: "border-box" as const,
    transition: "border-color 0.15s ease, background 0.15s ease",
    direction: "rtl",
  };

  const displayRow = (label: string, value: string | null | undefined, opts?: { dir?: "ltr" }) => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.45rem 0", borderBottom: "1px solid var(--k-divider)" }}>
      <span style={{ width: 120, flexShrink: 0, fontSize: "0.76rem", fontWeight: 700, color: "var(--k-fg-faint)", paddingTop: "0.1rem" }}>{label}</span>
      <span style={{ fontSize: "0.88rem", color: value ? "var(--k-fg)" : "var(--k-fg-faint)", direction: opts?.dir, lineHeight: 1.5 }}>{value || "—"}</span>
    </div>
  );

  const editRow = (label: string, value: string, setter: (v: string) => void, opts?: { dir?: "ltr"; type?: string }) => (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.45rem 0", borderBottom: "1px solid var(--k-divider)" }}>
      <span style={{ width: 120, flexShrink: 0, fontSize: "0.76rem", fontWeight: 700, color: "var(--k-fg-faint)" }}>{label}</span>
      {editing ? (
        <input
          type={opts?.type ?? "text"}
          value={value}
          onChange={e => setter(e.target.value)}
          style={{ ...inp, direction: opts?.dir ?? "rtl" }}
        />
      ) : (
        <span style={{ fontSize: "0.88rem", color: value ? "var(--k-fg)" : "var(--k-fg-faint)", direction: opts?.dir }}>{value || "—"}</span>
      )}
    </div>
  );

  function SectionLabel({ label }: { label: string }) {
    return (
      <div style={{
        fontSize: "0.7rem", fontWeight: 700, color: "var(--k-teal)",
        letterSpacing: "0.06em", textTransform: "uppercase",
        padding: "0.9rem 0 0.3rem", marginBottom: "0.1rem",
      }}>
        {label}
      </div>
    );
  }

  const avatarLetter = (user.firstName?.[0] ?? user.email[0] ?? "?").toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(6px)",
        zIndex: 300,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "1.5rem",
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 12 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--k-bg-2)",
          border: "1px solid var(--k-divider)",
          borderRadius: "1.4rem",
          padding: "2rem",
          width: "100%", maxWidth: 560,
          maxHeight: "90vh",
          overflowY: "auto",
          display: "flex", flexDirection: "column", gap: "0",
          direction: "rtl",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt="avatar"
                style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "1.5px solid var(--k-teal-30)", flexShrink: 0 }}
              />
            ) : (
              <div style={{
                width: 52, height: 52, borderRadius: "50%",
                background: "var(--k-teal-18)", border: "1.5px solid var(--k-teal-30)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800,
                fontSize: "1.2rem", color: "var(--k-teal)", flexShrink: 0,
              }}>
                {avatarLetter}
              </div>
            )}
            <div>
              <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)" }}>
                {[user.firstName, user.lastName].filter(Boolean).join(" ") || user.email}
              </div>
              <div style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", marginTop: "0.2rem", display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span>#{user.id} · انضم {formatDate(user.createdAt)}</span>
                {user.role && <RoleBadge role={user.role} />}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-fg-faint)", padding: "0.25rem", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Basic Info */}
        <SectionLabel label="المعلومات الأساسية" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          {editRow("الاسم الأول", firstName, setFirstName)}
          {editRow("الاسم الأخير", lastName, setLastName)}
          {editRow("البريد الإلكتروني", email, setEmail, { dir: "ltr" })}
          {editRow("الجوال", phone, setPhone, { dir: "ltr" })}
          {displayRow("الجنس", user.gender === "male" ? "ذكر" : user.gender === "female" ? "أنثى" : null)}
          {editRow("المنصب", position, setPosition)}
        </div>

        {/* Academic Info — only show if petroleum user */}
        {(user.studentId || user.major || user.graduationYear) && (
          <Fragment>
            <SectionLabel label="البيانات الأكاديمية" />
            <div style={{ display: "flex", flexDirection: "column" }}>
              {displayRow("الايدي الجامعي", user.studentId, { dir: "ltr" })}
              {displayRow("التخصص", user.major)}
              {displayRow("سنة التخرج", user.graduationYear)}
              {displayRow("ساعات ترم 261", user.hoursTerm261 ? `${user.hoursTerm261} ساعة` : null)}
              {displayRow("ساعات ترم 262", user.hoursTerm262 === "خريج" ? "خريج" : user.hoursTerm262 ? `${user.hoursTerm262} ساعة` : null)}
            </div>
          </Fragment>
        )}

        {/* Password row */}
        <SectionLabel label="الحساب" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.45rem 0", borderBottom: "1px solid var(--k-divider)" }}>
            <span style={{ width: 120, flexShrink: 0, fontSize: "0.76rem", fontWeight: 700, color: "var(--k-fg-faint)" }}>كلمة المرور</span>
            {editing ? (
              <input
                type="text"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="اتركه فارغاً للإبقاء على السابق"
                style={{ ...inp, direction: "ltr", textAlign: "right", fontFamily: "monospace" }}
              />
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: 1 }}>
                <span style={{
                  fontSize: "0.88rem",
                  color: password ? "var(--k-fg)" : "var(--k-fg-faint)",
                  fontFamily: password ? "monospace" : "inherit",
                  letterSpacing: password ? "0.12em" : "normal",
                }}>
                  {password ? (showPass ? password : "••••••••") : "—"}
                </span>
                {password && (
                  <button
                    onClick={() => setShowPass(p => !p)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-fg-50)", padding: 0, flexShrink: 0 }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      {showPass ? (
                        <>
                          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                          <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                          <line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                        </>
                      ) : (
                        <>
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/>
                        </>
                      )}
                    </svg>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Initiative application status */}
        <SectionLabel label="حالة المبادرة" />
        <div style={{
          background: "var(--k-bg)",
          border: "1px solid var(--k-divider)",
          borderRadius: "0.85rem",
          padding: "1rem 1.1rem",
          marginBottom: "0.5rem",
        }}>
          {matchedInitiative ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", marginBottom: "0.2rem" }}>
                  المبادرة المقدَّمة
                </div>
                <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)" }}>
                  {matchedInitiative.name}
                </div>
                <div style={{ marginTop: "0.35rem" }}>
                  <StatusBadge status={matchedInitiative.status} />
                </div>
              </div>
              <button
                onClick={() => { onClose(); onNavigateToInitiative(matchedInitiative.id); }}
                style={{
                  display: "flex", alignItems: "center", gap: "0.4rem",
                  padding: "0.55rem 1rem",
                  background: "var(--k-teal)", color: "#fff",
                  border: "none", borderRadius: "0.6rem",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.82rem", fontWeight: 700,
                  cursor: "pointer", flexShrink: 0,
                }}
              >
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                  <path d="M1 7s2.5-5 6-5 6 5 6 5-2.5 5-6 5-6-5-6-5z" stroke="currentColor" strokeWidth="1.3"/>
                  <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="1.3"/>
                </svg>
                عرض تفاصيل المبادرة
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", color: "var(--k-fg-faint)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.6"/>
                <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
              <span style={{ fontSize: "0.88rem" }}>لم يتم التقديم على أي مبادرة</span>
            </div>
          )}
        </div>

        {saveErr && (
          <div style={{ padding: "0.6rem 0.85rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem", fontSize: "0.83rem", color: "var(--k-c-orange)", marginBottom: "0.5rem" }}>
            {saveErr}
          </div>
        )}

        {/* Actions */}
        {confirmDelete ? (
          <div style={{
            padding: "1rem 1.1rem", marginTop: "0.5rem",
            background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)",
            borderRadius: "0.75rem", display: "flex", alignItems: "center",
            justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap",
          }}>
            <span style={{ fontSize: "0.88rem", color: "var(--k-c-orange)", fontWeight: 600 }}>
              هل أنت متأكد من حذف هذا المستخدم؟ لا يمكن التراجع.
            </span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button onClick={() => setConfirmDelete(false)} style={{ padding: "0.45rem 1rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem", color: "var(--k-fg-60)", cursor: "pointer" }}>
                إلغاء
              </button>
              <button onClick={handleDelete} disabled={deleting} style={{ padding: "0.45rem 1rem", background: "var(--k-c-orange)", color: "#fff", border: "none", borderRadius: "0.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem", fontWeight: 700, cursor: deleting ? "default" : "pointer", opacity: deleting ? 0.7 : 1 }}>
                {deleting ? "جارٍ الحذف…" : "نعم، احذف"}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", gap: "0.65rem", justifyContent: "space-between", alignItems: "center", marginTop: "0.5rem" }}>
            <button onClick={() => setConfirmDelete(true)} style={{ padding: "0.5rem 1rem", background: "none", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.83rem", color: "var(--k-c-orange)", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M2 4h10M5 4V2.5h4V4M6 7v4M8 7v4M3 4l.7 7.3a1 1 0 001 .7h4.6a1 1 0 001-.7L11 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              حذف المستخدم
            </button>
            <div style={{ display: "flex", gap: "0.65rem" }}>
              {editing ? (
                <>
                  <button onClick={handleCancel} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>
                    إلغاء
                  </button>
                  <button onClick={handleSave} disabled={saving} style={{ padding: "0.55rem 1.4rem", background: saving ? "rgba(26,171,181,0.45)" : "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", fontWeight: 700, cursor: saving ? "default" : "pointer" }}>
                    {saving ? "جارٍ الحفظ…" : "حفظ التغييرات"}
                  </button>
                </>
              ) : (
                <>
                  <button onClick={onClose} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>
                    إغلاق
                  </button>
                  <button onClick={() => setEditing(true)} style={{ padding: "0.55rem 1.4rem", background: "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "0.45rem" }}>
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                      <path d="M9.5 1.5l3 3L4 13H1v-3L9.5 1.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    تعديل الملف
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
