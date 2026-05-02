import { useState, useEffect, useCallback, Fragment } from "react";
import { useLanguage } from "@/lib/i18n";
import { useIsMobile } from "@/lib/useIsMobile";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import * as XLSX from "xlsx";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  fetchInitiatives, fetchAdminUsers, adminLogout,
  adminUpdateUser, adminUpdateInitiative,
  adminDeleteInitiative, adminDeleteUser,
  fetchEvaluations, submitEvaluation, fetchAdminStats, fetchInitiativeScores,
  getAdminUserId,
  type ApiInitiative, type ApiUser, type ApiEvaluation, type AdminStats, type InitiativeScores,
} from "@/lib/api";
import { isAdminAuthenticated, getStoredAdminRole } from "./admin-login";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { resolveAvatarUrl } from "@/pages/sign-in-up";

const EXPORT_COLS_SUBMISSIONS: Record<string, { ar: string; en: string }> = {
  num:       { ar: "#",               en: "#" },
  name:      { ar: "اسم المبادرة",    en: "Initiative Name" },
  submitter: { ar: "مقدم الطلب",      en: "Submitter" },
  studentId: { ar: "رقم جامعي",       en: "Student ID" },
  phone:     { ar: "جوال مقدم الطلب", en: "Phone" },
  category:  { ar: "التصنيف",         en: "Category" },
  status:    { ar: "الحالة",          en: "Status" },
  teamSize:  { ar: "حجم الفريق",      en: "Team Size" },
  budget:    { ar: "الميزانية",        en: "Budget" },
  date:      { ar: "تاريخ التقديم",   en: "Submission Date" },
};

const EXPORT_COLS_USERS: Record<string, { ar: string; en: string }> = {
  num:       { ar: "#",               en: "#" },
  firstName: { ar: "الاسم الأول",     en: "First Name" },
  lastName:  { ar: "الاسم الأخير",    en: "Last Name" },
  email:     { ar: "البريد الإلكتروني", en: "Email" },
  phone:     { ar: "الجوال",          en: "Phone" },
  role:      { ar: "الدور",           en: "Role" },
  gender:    { ar: "الجنس",           en: "Gender" },
  genderM:   { ar: "ذكر",             en: "Male" },
  genderF:   { ar: "أنثى",            en: "Female" },
  studentId: { ar: "الرقم الجامعي",   en: "Student ID" },
  major:     { ar: "التخصص",          en: "Major" },
  joined:    { ar: "تاريخ التسجيل",   en: "Join Date" },
};

function col(map: Record<string, { ar: string; en: string }>, key: string, lang: string): string {
  return lang === "ar" ? (map[key]?.ar ?? key) : (map[key]?.en ?? key);
}

function exportSubmissionsExcel(initiatives: ApiInitiative[], lang: string) {
  const rows = initiatives.map((i, idx) => {
    let answers: Record<string, { label: string; value: string }> = {};
    try { answers = JSON.parse(i.answers); } catch { /* empty */ }
    const c = (k: string) => col(EXPORT_COLS_SUBMISSIONS, k, lang);
    const base: Record<string, unknown> = {
      [c("num")]:       idx + 1,
      [c("name")]:      i.name,
      [c("submitter")]: [i.submitterFirstName, i.submitterLastName].filter(Boolean).join(" ") || i.submitterName,
      [c("studentId")]: i.submitterStudentId,
      [c("phone")]:     i.submitterPhone,
      [c("category")]:  getCategoryLabel(i.category, lang),
      [c("status")]:    i.status,
      [c("teamSize")]:  i.teamSize,
      [c("budget")]:    i.budget,
      [c("date")]:      i.createdAt ? new Date(i.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US") : "",
    };
    for (const [, { label, value }] of Object.entries(answers)) {
      if (value) base[getAnswerLabel(label, lang)] = value;
    }
    return base;
  });
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, lang === "ar" ? "الطلبات" : "Submissions");
  XLSX.writeFile(wb, "submissions_export.xlsx");
}

function exportUsersExcel(users: ApiUser[], lang: string) {
  const c = (k: string) => col(EXPORT_COLS_USERS, k, lang);
  const rows = users.map((u, idx) => ({
    [c("num")]:       idx + 1,
    [c("firstName")]: u.firstName,
    [c("lastName")]:  u.lastName,
    [c("email")]:     u.email,
    [c("phone")]:     u.phone,
    [c("role")]:      getRoleLabel(u.role ?? "", lang),
    [c("gender")]:    u.gender === "male" ? col(EXPORT_COLS_USERS, "genderM", lang) : u.gender === "female" ? col(EXPORT_COLS_USERS, "genderF", lang) : "",
    [c("studentId")]: u.studentId ?? "",
    [c("major")]:     u.major ?? "",
    [c("joined")]:    u.createdAt ? new Date(u.createdAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US") : "",
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, lang === "ar" ? "المستخدمون" : "Users");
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

const ROLE_LABELS: Record<string, string> = {
  super_admin: "مدير عام",
  admin:       "مدير",
  evaluator:   "مقيّم",
  user:        "مستخدم",
};

function getCategoryLabel(key: string, lang: string): string {
  const labels: Record<string, { ar: string; en: string }> = {
    sports:       { ar: "رياضية",             en: "Sports" },
    business:     { ar: "ريادة أعمال",        en: "Business" },
    interactive:  { ar: "تفاعلية",            en: "Interactive" },
    competition:  { ar: "مسابقات",            en: "Competitions" },
    educational:  { ar: "تعليمية",            en: "Educational" },
    cultural:     { ar: "ثقافية",             en: "Cultural" },
    social:       { ar: "اجتماعية",           en: "Social" },
    voluntary:    { ar: "تطوعية",             en: "Voluntary" },
    tech:         { ar: "تقنية",              en: "Technology" },
    other:        { ar: "أخرى",               en: "Other" },
    community:    { ar: "خدمة مجتمعية",       en: "Community Service" },
    academic:     { ar: "أكاديمية / تعليمية", en: "Academic / Educational" },
    environment:  { ar: "بيئية",              en: "Environmental" },
  };
  const entry = labels[key];
  if (!entry) return key;
  return lang === "ar" ? entry.ar : entry.en;
}

const ANSWER_LABEL_MAP: Record<string, { ar: string; en: string }> = {
  q0:  { ar: "نوع المبادرة",                    en: "Initiative Type" },
  q1:  { ar: "التقديم لتسجيل",                  en: "Registration Type" },
  q2:  { ar: "أصالة المُبادرة",                  en: "Idea Originality" },
  q4:  { ar: "اسم المُبادرة",                    en: "Initiative Name" },
  q8:  { ar: "عدد فريق العمل",                  en: "Team Size" },
  q9:  { ar: "وصف المُبادرة",                    en: "Initiative Description" },
  q10: { ar: "القضية التي تعالجها المبادرة",     en: "Problem Statement" },
  q11: { ar: "البيانات الداعمة",                 en: "Supporting Data" },
  q12: { ar: "عنصر الابتكار",                   en: "Innovation Element" },
  q13: { ar: "التمايز عن المبادرات السابقة",     en: "Differentiation" },
  q14: { ar: "أهداف المُبادرة",                  en: "Initiative Goals" },
  q15: { ar: "تاريخ الإطلاق",                   en: "Launch Date" },
  q16: { ar: "ملف المُبادرة",                    en: "Initiative File" },
};

function getAnswerLabel(labelOrKey: string, lang: string): string {
  const entry = ANSWER_LABEL_MAP[labelOrKey];
  if (entry) return lang === "ar" ? entry.ar : entry.en;
  return labelOrKey;
}

function getRoleLabel(role: string, lang: string): string {
  const labels: Record<string, { ar: string; en: string }> = {
    super_admin: { ar: "مدير عام", en: "Super Admin" },
    admin:       { ar: "مدير",     en: "Admin" },
    evaluator:   { ar: "مقيّم",    en: "Evaluator" },
    user:        { ar: "مستخدم",   en: "User" },
  };
  const entry = labels[role];
  if (!entry) return role;
  return lang === "ar" ? entry.ar : entry.en;
}

const STATUS_OPTIONS = ["مقترحة", "قيد الدراسة", "مقبولة", "مرفوضة", "مؤجلة"];

const STATUS_LABELS: Record<string, { ar: string; en: string }> = {
  "مقترحة":      { ar: "مقترحة",      en: "Proposed"    },
  "قيد الدراسة": { ar: "قيد الدراسة", en: "Under Review" },
  "مقبولة":      { ar: "مقبولة",      en: "Accepted"    },
  "مرفوضة":      { ar: "مرفوضة",      en: "Rejected"    },
  "مؤجلة":       { ar: "مؤجلة",       en: "Deferred"    },
};

function getStatusLabel(status: string, lang: string): string {
  const entry = STATUS_LABELS[status];
  if (!entry) return status;
  return lang === "ar" ? entry.ar : entry.en;
}

const STATUS_PAL: Record<string, { bg: string; c: string; b: string }> = {
  "مقترحة":      { bg: "var(--k-c-blue-bg)",   c: "var(--k-c-blue)",   b: "var(--k-c-blue-border)"   },
  "قيد الدراسة": { bg: "var(--k-c-amber-bg)",  c: "var(--k-c-amber)",  b: "var(--k-c-amber-border)"  },
  "مقبولة":      { bg: "var(--k-c-teal-bg)",   c: "var(--k-c-teal)",   b: "var(--k-c-teal-border)"   },
  "مرفوضة":      { bg: "var(--k-c-orange-bg)", c: "var(--k-c-orange)", b: "var(--k-c-orange-border)" },
  "مؤجلة":       { bg: "var(--k-bg-2)",        c: "var(--k-fg-60)",    b: "var(--k-divider)"         },
};

const ROLE_PAL: Record<string, { bg: string; c: string; b: string }> = {
  super_admin: { bg: "var(--k-c-teal-bg)",   c: "var(--k-c-teal)",   b: "var(--k-c-teal-border)"   },
  admin:       { bg: "var(--k-c-blue-bg)",   c: "var(--k-c-blue)",   b: "var(--k-c-blue-border)"   },
  evaluator:   { bg: "var(--k-c-purple-bg)", c: "var(--k-c-purple)", b: "var(--k-c-purple-border)" },
  user:        { bg: "var(--k-bg-2)",        c: "var(--k-fg-60)",    b: "var(--k-divider)"         },
};

function StatusBadge({ status }: { status: string }) {
  const { lang } = useLanguage();
  const pal = STATUS_PAL[status] ?? STATUS_PAL["مقترحة"];
  return (
    <span style={{
      padding: "0.2rem 0.7rem",
      background: pal.bg, color: pal.c,
      border: `1px solid ${pal.b}`,
      borderRadius: "999px",
      fontSize: "0.75rem", fontWeight: 700,
      whiteSpace: "nowrap",
    }}>{getStatusLabel(status, lang)}</span>
  );
}

function RoleBadge({ role }: { role: string | null }) {
  const { lang } = useLanguage();
  if (!role) return <span style={{ color: "var(--k-fg-faint)", fontSize: "0.8rem" }}>—</span>;
  const pal = ROLE_PAL[role] ?? { bg: "var(--k-bg-2)", c: "var(--k-fg-60)", b: "var(--k-border)" };
  const label = getRoleLabel(role, lang);
  return (
    <span style={{
      padding: "0.15rem 0.6rem",
      background: pal.bg, color: pal.c,
      border: `1px solid ${pal.b}`,
      borderRadius: "999px",
      fontSize: "0.75rem", fontWeight: 700,
      whiteSpace: "nowrap",
    }}>{label}</span>
  );
}

function formatDate(iso: string, lang = "ar") {
  try {
    return new Date(iso).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", { year: "numeric", month: "short", day: "numeric" });
  } catch { return iso; }
}

type Section = "overview" | "submissions" | "users";
type AdminRole = "super_admin" | "admin" | "evaluator" | "";

function getSectionFromPath(path: string): Section {
  if (path.includes("/users")) return "users";
  if (path.includes("/submit")) return "submissions";
  return "overview";
}

function canAccess(role: AdminRole, section: Section): boolean {
  if (role === "super_admin" || role === "admin") return true;
  if (role === "evaluator") return section === "submissions";
  return false;
}

export default function AdminDashboardPage() {
  const [location, setLocation] = useLocation();
  const rawSection = getSectionFromPath(location);
  const [adminRole, setAdminRole] = useState<AdminRole>(() => getStoredAdminRole() as AdminRole);

  useEffect(() => {
    if (!isAdminAuthenticated()) {
      setLocation("/admin");
      return;
    }
    const role = getStoredAdminRole() as AdminRole;
    setAdminRole(role);
    if (role === "evaluator" && rawSection !== "submissions") {
      setLocation("/admin/dashboard/submit");
    }
  }, [setLocation, rawSection]);

  const section: Section = canAccess(adminRole, rawSection) ? rawSection : "submissions";

  const [initiatives, setInitiatives] = useState<ApiInitiative[]>([]);
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [initiativeScores, setInitiativeScores] = useState<Record<number, InitiativeScores>>({});
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [errorInit, setErrorInit] = useState("");
  const [errorUsers, setErrorUsers] = useState("");
  const [searchInit, setSearchInit] = useState("");
  const [searchUsers, setSearchUsers] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [minScore, setMinScore] = useState("");
  const [maxScore, setMaxScore] = useState("");
  const [highlightedInitId, setHighlightedInitId] = useState<number | null>(null);
  const isMobile = useIsMobile(768);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchInitiatives()
      .then(data => { setInitiatives(data); setLoadingInit(false); })
      .catch(() => { setErrorInit(t("admin.failedLoadSubs")); setLoadingInit(false); });

    if (adminRole === "super_admin" || adminRole === "admin") {
      fetchAdminUsers()
        .then(data => { setUsers(data); setLoadingUsers(false); })
        .catch(() => { setErrorUsers(t("admin.failedLoadUsers")); setLoadingUsers(false); });

      fetchAdminStats()
        .then(s => setStats(s))
        .catch(() => {});

      fetchInitiativeScores()
        .then(s => setInitiativeScores(s))
        .catch(() => {});
    }
  }, [adminRole]);

  async function logout() {
    await adminLogout();
    localStorage.removeItem(SESSION_KEY);
    setLocation("/admin");
  }

  const navigate = useCallback((s: Section) => {
    if (s === "overview") setLocation("/admin/dashboard");
    else if (s === "submissions") setLocation("/admin/dashboard/submit");
    else setLocation("/admin/dashboard/users");
    setSidebarOpen(false);
  }, [setLocation]);

  function navigateToInitiative(initId: number) {
    setHighlightedInitId(initId);
    navigate("submissions");
  }

  const filteredInit = initiatives.filter(i => {
    const q = searchInit.toLowerCase();
    const matchesSearch =
      i.name.toLowerCase().includes(q) ||
      i.description.toLowerCase().includes(q) ||
      (getCategoryLabel(i.category, "ar") + " " + getCategoryLabel(i.category, "en")).toLowerCase().includes(q) ||
      [i.submitterFirstName, i.submitterLastName].join(" ").toLowerCase().includes(q) ||
      i.submitterName.toLowerCase().includes(q);
    const matchesStatus = !statusFilter || i.status === statusFilter;
    const score = initiativeScores[i.id]?.avgScore ?? null;
    const min = minScore !== "" ? parseFloat(minScore) : null;
    const max = maxScore !== "" ? parseFloat(maxScore) : null;
    const matchesScore =
      (min === null && max === null) ||
      (score !== null && (min === null || score >= min) && (max === null || score <= max));
    return matchesSearch && matchesStatus && matchesScore;
  });

  const filteredUsers = users.filter(u =>
    `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchUsers.toLowerCase()) ||
    u.email.toLowerCase().includes(searchUsers.toLowerCase()) ||
    u.phone.includes(searchUsers)
  );

  const isAdminOrSuper = adminRole === "super_admin" || adminRole === "admin";

  const { t, dir, lang } = useLanguage();

  const navItems = [
    ...(isAdminOrSuper ? [{
      id: "overview" as Section,
      label: t("admin.overview"),
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
          <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
          <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
          <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.4"/>
        </svg>
      ),
    }] : []),
    {
      id: "submissions" as Section,
      label: t("admin.initiatives"),
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 4h12M2 8h8M2 12h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
      ),
    },
    ...(isAdminOrSuper ? [{
      id: "users" as Section,
      label: t("admin.users"),
      icon: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
          <path d="M1 14c0-2.761 2.239-5 5-5s5 2.239 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          <path d="M11 7c1.105 0 2 .895 2 2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
          <path d="M13 14c0-1.657-1.343-3-3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        </svg>
      ),
    }] : []),
  ];

  return (
    <div dir={dir} style={{
      minHeight: "100vh",
      background: "var(--k-bg)",
      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
      display: "flex",
      flexDirection: "column",
    }}>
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
          }}>{t("adminLogin.title")}</span>
          {adminRole && (
            <RoleBadge role={adminRole} />
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {isMobile && (
            <button
              onClick={() => setSidebarOpen(o => !o)}
              aria-label="Toggle menu"
              style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: 36, height: 36,
                background: "transparent",
                border: "1px solid var(--k-border-weak)",
                borderRadius: "0.5rem",
                cursor: "pointer",
                color: "var(--k-fg)",
                flexShrink: 0,
              }}
            >
              {sidebarOpen ? (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
                </svg>
              )}
            </button>
          )}
          <ThemeToggle />
          <LanguageToggle />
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
            {!isMobile && t("admin.logout")}
          </button>
        </div>
      </div>

      {/* Mobile sidebar backdrop */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed", inset: 0, top: 60,
            background: "rgba(0,0,0,0.45)",
            zIndex: 40,
          }}
        />
      )}

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        <aside style={{
          width: 220, flexShrink: 0,
          background: "var(--k-bg-2)",
          borderLeft: "1px solid var(--k-divider)",
          padding: "1.25rem 0.75rem",
          ...(isMobile ? {
            position: "fixed",
            top: 60,
            right: dir === "rtl" ? 0 : "auto",
            left: dir === "rtl" ? "auto" : 0,
            height: "calc(100vh - 60px)",
            zIndex: 50,
            transform: sidebarOpen ? "translateX(0)" : (dir === "rtl" ? "translateX(100%)" : "translateX(-100%)"),
            transition: "transform 0.25s ease",
            boxShadow: sidebarOpen ? "-4px 0 24px rgba(0,0,0,0.2)" : "none",
          } : {
            position: "sticky", top: 60,
            height: "calc(100vh - 60px)",
          }),
          overflowY: "auto",
          display: "flex", flexDirection: "column", gap: "0.35rem",
        }}>
          <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-faint)", textTransform: "uppercase", letterSpacing: "0.06em", padding: "0 0.6rem", marginBottom: "0.4rem" }}>
            {t("admin.overview")}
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
                textAlign: dir === "rtl" ? "right" : "left", width: "100%",
                transition: "all 0.15s ease",
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
          {isAdminOrSuper && (() => {
            const dashActive = location.includes("/admin/dashboard/initiatives") || location.includes("/admin/dashboard/acceptance");
            return (
              <>
                <div style={{ height: 1, background: "var(--k-divider)", margin: "0.5rem 0" }} />
                <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-faint)", textTransform: "uppercase", letterSpacing: "0.06em", padding: "0 0.6rem", marginBottom: "0.2rem" }}>
                  {lang === "ar" ? "لوحات القيادة" : "Dashboards"}
                </div>
                <button
                  onClick={() => { setLocation("/admin/dashboard/initiatives"); setSidebarOpen(false); }}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.6rem",
                    padding: "0.6rem 0.75rem",
                    background: dashActive ? "var(--k-teal-07)" : "transparent",
                    border: dashActive ? "1px solid var(--k-teal-30)" : "1px solid transparent",
                    borderRadius: "0.55rem",
                    color: dashActive ? "var(--k-teal)" : "var(--k-fg-60)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: dashActive ? 700 : 500,
                    cursor: "pointer",
                    textAlign: dir === "rtl" ? "right" : "left", width: "100%",
                    transition: "all 0.15s ease",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="1" y="1" width="14" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
                    <path d="M4 13h8M5 11v2M11 11v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                  {lang === "ar" ? "لوحات المبادرات" : "Initiative Dashboards"}
                </button>
                <button
                  onClick={() => { setLocation("/admin/dashboard/databases"); setSidebarOpen(false); }}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.6rem",
                    padding: "0.6rem 0.75rem",
                    background: location.includes("/admin/dashboard/databases") ? "var(--k-teal-07)" : "transparent",
                    border: location.includes("/admin/dashboard/databases") ? "1px solid var(--k-teal-30)" : "1px solid transparent",
                    borderRadius: "0.55rem",
                    color: location.includes("/admin/dashboard/databases") ? "var(--k-teal)" : "var(--k-fg-60)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: location.includes("/admin/dashboard/databases") ? 700 : 500,
                    cursor: "pointer",
                    textAlign: dir === "rtl" ? "right" : "left", width: "100%",
                    transition: "all 0.15s ease",
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <ellipse cx="8" cy="3.5" rx="5.5" ry="2" stroke="currentColor" strokeWidth="1.4"/>
                    <path d="M2.5 3.5v9c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2v-9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                    <path d="M2.5 8c0 1.1 2.5 2 5.5 2s5.5-.9 5.5-2" stroke="currentColor" strokeWidth="1.4"/>
                  </svg>
                  {lang === "ar" ? "قواعد البيانات" : "Databases"}
                </button>
              </>
            );
          })()}
        </aside>

        <main style={{ flex: 1, padding: "2rem", overflowY: "auto", minWidth: 0 }}>
          {section === "overview" && isAdminOrSuper && (
            <OverviewSection
              initiatives={initiatives}
              users={users}
              stats={stats}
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
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              minScore={minScore}
              setMinScore={setMinScore}
              maxScore={maxScore}
              setMaxScore={setMaxScore}
              initiativeScores={initiativeScores}
              currentUserId={getAdminUserId()}
              highlightedId={highlightedInitId}
              onHighlightClear={() => setHighlightedInitId(null)}
              onUpdate={(updated) => setInitiatives(prev => prev.map(i => i.id === updated.id ? updated : i))}
              onDelete={(id) => setInitiatives(prev => prev.filter(i => i.id !== id))}
              adminRole={adminRole}
            />
          )}
          {section === "users" && isAdminOrSuper && (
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
              adminRole={adminRole}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, sub }: { label: string; value: number | string; color: string; sub?: string }) {
  return (
    <div style={{
      flex: "1 1 150px",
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
      {sub && <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.15rem" }}>{sub}</div>}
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

const CHART_COLORS = ["#1aabb5", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#10b981", "#f97316", "#06b6d4"];

function OverviewSection({
  initiatives, users, stats, loadingInit, loadingUsers, errorInit, errorUsers,
}: {
  initiatives: ApiInitiative[];
  users: ApiUser[];
  stats: AdminStats | null;
  loadingInit: boolean;
  loadingUsers: boolean;
  errorInit: string;
  errorUsers: string;
}) {
  const { t, lang } = useLanguage();
  const statusData = Object.entries(stats?.byStatus ?? {}).map(([name, value]) => ({ name, value }));
  const catCounts = initiatives.reduce<Record<string, number>>((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + 1;
    return acc;
  }, {});
  const catData = Object.entries(catCounts).map(([key, value]) => ({
    name: getCategoryLabel(key, lang),
    value,
  })).sort((a, b) => b.value - a.value).slice(0, 8);

  const coveragePie = [
    { name: t("admin.pie.evaluated"), value: stats?.evaluatedCount ?? 0 },
    { name: t("admin.pie.remaining"), value: stats?.remaining ?? 0 },
  ];

  return (
    <div>
      <SectionHeading title={t("admin.overview.title")} subtitle={t("admin.overview.sub")} />

      {(errorInit || errorUsers) && (
        <div style={{ padding: "0.9rem 1.1rem", marginBottom: "1.5rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", fontSize: "0.88rem", color: "var(--k-c-orange)" }}>
          {errorInit || errorUsers}
        </div>
      )}

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "2rem" }}>
        <StatCard label={t("admin.stat.totalReq")} value={loadingInit ? "—" : (stats?.total ?? initiatives.length)} color="var(--k-teal)" />
        <StatCard label={t("admin.stat.proposed")} value={loadingInit ? "—" : (stats?.byStatus["مقترحة"] ?? 0)} color="var(--k-c-blue)" />
        <StatCard label={t("admin.stat.review")} value={loadingInit ? "—" : (stats?.byStatus["قيد الدراسة"] ?? 0)} color="var(--k-c-amber)" />
        <StatCard label={t("admin.stat.accepted")} value={loadingInit ? "—" : (stats?.byStatus["مقبولة"] ?? 0)} color="var(--k-c-teal)" />
        <StatCard label={t("admin.stat.rejected")} value={loadingInit ? "—" : (stats?.byStatus["مرفوضة"] ?? 0)} color="var(--k-c-orange)" />
        <StatCard label={t("admin.stat.evaluators")} value={loadingUsers ? "—" : (stats?.evaluatorCount ?? 0)} color="var(--k-c-purple)" />
        <StatCard label={t("admin.stat.evaluated")} value={loadingInit ? "—" : (stats?.evaluatedCount ?? 0)} color="#10b981" sub={`${t("admin.stat.remaining")}: ${stats?.remaining ?? 0}`} />
        <StatCard label={t("admin.stat.totalUsers")} value={loadingUsers ? "—" : users.length} color="#6366f1" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "2rem" }}>
        <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", padding: "1.25rem" }}>
          <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontSize: "0.9rem", fontWeight: 800, color: "var(--k-fg)", margin: "0 0 1rem" }}>
            {t("admin.chart.byCategory")}
          </h3>
          {loadingInit ? (
            <div style={{ color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>{t("admin.loading")}</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={catData} layout="vertical" margin={{ right: 20, left: 0 }}>
                <XAxis type="number" tick={{ fontSize: 11, fill: "var(--k-fg-60)" }} />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fill: "var(--k-fg-60)" }} />
                <Tooltip
                  contentStyle={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.5rem", fontSize: "0.8rem" }}
                  labelStyle={{ color: "var(--k-fg)" }}
                />
                <Bar dataKey="value" fill="var(--k-teal)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", padding: "1.25rem", flex: 1 }}>
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontSize: "0.9rem", fontWeight: 800, color: "var(--k-fg)", margin: "0 0 1rem" }}>
              {t("admin.chart.coverage")}
            </h3>
            {loadingInit ? (
              <div style={{ color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>{t("admin.loading")}</div>
            ) : (
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={coveragePie} cx="50%" cy="50%" outerRadius={60} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {coveragePie.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? "var(--k-teal)" : "var(--k-bg)"} stroke={i === 0 ? "var(--k-teal)" : "var(--k-divider)"} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.5rem", fontSize: "0.8rem" }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", padding: "1.25rem", flex: 1 }}>
            <h3 style={{ fontFamily: "'KFUPM Display', sans-serif", fontSize: "0.9rem", fontWeight: 800, color: "var(--k-fg)", margin: "0 0 1rem" }}>
              {t("admin.chart.byStatus")}
            </h3>
            {loadingInit ? (
              <div style={{ color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>{t("admin.loading")}</div>
            ) : (
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={statusData}>
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--k-fg-60)" }} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--k-fg-60)" }} />
                  <Tooltip contentStyle={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.5rem", fontSize: "0.8rem" }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {statusData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface InitiativeWithScores extends ApiInitiative {
  avgScore: number | null;
  evalCount: number;
}

function SubmissionsSection({
  initiatives, allInitiatives, loading, error, search, setSearch,
  statusFilter, setStatusFilter, minScore, setMinScore, maxScore, setMaxScore,
  initiativeScores, currentUserId,
  onUpdate, onDelete, highlightedId, onHighlightClear, adminRole,
}: {
  initiatives: ApiInitiative[];
  allInitiatives: ApiInitiative[];
  loading: boolean;
  error: string;
  search: string;
  setSearch: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  minScore: string;
  setMinScore: (v: string) => void;
  maxScore: string;
  setMaxScore: (v: string) => void;
  initiativeScores: Record<number, InitiativeScores>;
  currentUserId: number | null;
  onUpdate: (updated: ApiInitiative) => void;
  onDelete: (id: number) => void;
  highlightedId: number | null;
  onHighlightClear: () => void;
  adminRole: AdminRole;
}) {
  const { t, lang, dir } = useLanguage();
  const [selected, setSelected] = useState<ApiInitiative | null>(null);
  const [sortBy, setSortBy] = useState<"date" | "name" | "status" | "score">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const isAdminOrSuper = adminRole === "super_admin" || adminRole === "admin";


  useEffect(() => {
    if (highlightedId !== null) {
      const found = allInitiatives.find(i => i.id === highlightedId);
      if (found) setSelected(found);
      const timer = setTimeout(onHighlightClear, 3000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [highlightedId, allInitiatives, onHighlightClear]);

  const sorted = [...initiatives].sort((a, b) => {
    let cmp = 0;
    if (sortBy === "date")   cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    if (sortBy === "name")   cmp = a.name.localeCompare(b.name, "ar");
    if (sortBy === "status") cmp = a.status.localeCompare(b.status, "ar");
    if (sortBy === "score") {
      const sa = initiativeScores[a.id]?.avgScore ?? -1;
      const sb = initiativeScores[b.id]?.avgScore ?? -1;
      cmp = sa - sb;
    }
    return sortDir === "asc" ? cmp : -cmp;
  });

  function toggleSort(col: "date" | "name" | "status" | "score") {
    if (sortBy === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortBy(col); setSortDir("asc"); }
  }

  const thStyle: React.CSSProperties = {
    padding: "0.65rem 0.85rem",
    textAlign: dir === "rtl" ? "right" : "left",
    fontSize: "0.74rem", fontWeight: 700,
    color: "var(--k-fg-faint)", letterSpacing: "0.03em",
    background: "var(--k-bg-2)",
    borderBottom: "1px solid var(--k-divider)",
    whiteSpace: "nowrap",
    userSelect: "none",
  };

  function SortTh({ col, label }: { col: "date" | "name" | "status" | "score"; label: string }) {
    return (
      <th
        onClick={() => toggleSort(col)}
        style={{ ...thStyle, cursor: "pointer" }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
          {label}
          {sortBy === col && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              {sortDir === "asc"
                ? <path d="M5 2l3.5 6H1.5L5 2z" fill="currentColor"/>
                : <path d="M5 8l3.5-6H1.5L5 8z" fill="currentColor"/>
              }
            </svg>
          )}
        </span>
      </th>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <SectionHeading
          title={t("admin.initiatives.title")}
          subtitle={adminRole === "evaluator" ? t("admin.evalSubTitle") : t("admin.detailsSubTitle")}
        />
        {isAdminOrSuper && (
          <button
            onClick={() => exportSubmissionsExcel(allInitiatives, lang)}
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
              flexShrink: 0,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1v8M4 6l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {t("admin.exportExcelBtn")}
          </button>
        )}
      </div>

      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.25rem", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder={t("admin.searchPlaceholder")}
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            flex: "1 1 250px", padding: "0.65rem 1rem",
            background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
            borderRadius: "0.65rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "0.88rem", color: "var(--k-fg)",
            outline: "none", direction: dir,
          }}
        />
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          style={{
            padding: "0.65rem 0.9rem",
            background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
            borderRadius: "0.65rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "0.88rem", color: "var(--k-fg)",
            outline: "none", direction: dir,
          }}
        >
          <option value="">{t("admin.allStatuses")}</option>
          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{getStatusLabel(s, lang)}</option>)}
        </select>
        {isAdminOrSuper && (
          <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
            <span style={{ fontSize: "0.8rem", color: "var(--k-fg-faint)", whiteSpace: "nowrap" }}>{t("admin.scoreRange")}</span>
            <input
              type="number"
              min="1" max="10"
              placeholder={t("admin.minScore")}
              value={minScore}
              onChange={e => setMinScore(e.target.value)}
              style={{
                width: 65, padding: "0.55rem 0.6rem",
                background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
                borderRadius: "0.55rem",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.84rem", color: "var(--k-fg)",
                outline: "none", textAlign: "center",
              }}
            />
            <span style={{ color: "var(--k-fg-faint)", fontSize: "0.85rem" }}>–</span>
            <input
              type="number"
              min="1" max="10"
              placeholder={t("admin.maxScore")}
              value={maxScore}
              onChange={e => setMaxScore(e.target.value)}
              style={{
                width: 65, padding: "0.55rem 0.6rem",
                background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
                borderRadius: "0.55rem",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.84rem", color: "var(--k-fg)",
                outline: "none", textAlign: "center",
              }}
            />
          </div>
        )}
      </div>

      <div style={{ fontSize: "0.8rem", color: "var(--k-fg-faint)", marginBottom: "0.75rem" }}>
        {t("admin.showingOf", { n: String(sorted.length), total: String(allInitiatives.length) })}
      </div>

      {loading && <div style={{ textAlign: "center", padding: "4rem", color: "var(--k-fg-faint)" }}>{t("admin.loading")}</div>}
      {error && <div style={{ padding: "1.2rem 1.4rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.85rem", fontSize: "0.9rem", color: "var(--k-c-orange)" }}>{error}</div>}
      {!loading && !error && sorted.length === 0 && (
        <div style={{ textAlign: "center", padding: "4rem", color: "var(--k-fg-faint)" }}>{t("admin.noMatch")}</div>
      )}

      {!loading && !error && sorted.length > 0 && (
        <div style={{ overflowX: "auto", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", background: "var(--k-bg-2)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", direction: dir }}>
            <thead>
              <tr>
                <th style={thStyle}>#</th>
                <SortTh col="name" label={t("admin.colName")} />
                <th style={thStyle}>{t("admin.colSubmitter")}</th>
                {isAdminOrSuper && <th style={thStyle}>{t("admin.colPhone")}</th>}
                <th style={thStyle}>{t("admin.colCategory")}</th>
                <SortTh col="status" label={t("admin.colStatus")} />
                {isAdminOrSuper && <SortTh col="score" label={t("admin.colAvgScore")} />}
                {isAdminOrSuper && <th style={thStyle}>{t("admin.colEvalCount")}</th>}
                <SortTh col="date" label={t("admin.colDate")} />
                <th style={thStyle}></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((item, idx) => {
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
                    <td style={{ padding: "0.7rem 0.85rem", fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, color: "var(--k-fg)", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name || "—"}</td>
                    <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-82)", fontSize: "0.85rem" }}>
                      {[item.submitterFirstName, item.submitterLastName].filter(Boolean).join(" ") || item.submitterName || "—"}
                    </td>
                    {isAdminOrSuper && (
                      <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.83rem", whiteSpace: "nowrap", direction: "ltr", textAlign: "left" }}>
                        {item.submitterPhone || "—"}
                      </td>
                    )}
                    <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.85rem" }}>
                      {getCategoryLabel(item.category, lang)}
                    </td>
                    <td style={{ padding: "0.7rem 0.85rem" }}><StatusBadge status={item.status} /></td>
                    {isAdminOrSuper && (() => {
                      const sc = initiativeScores[item.id];
                      return (
                        <td style={{ padding: "0.7rem 0.85rem", textAlign: "center" }}>
                          {sc?.avgScore != null ? (
                            <span style={{
                              display: "inline-block",
                              padding: "0.15rem 0.6rem",
                              borderRadius: "999px",
                              background: sc.avgScore >= 7 ? "var(--k-c-teal-bg)" : sc.avgScore >= 5 ? "var(--k-c-amber-bg)" : "var(--k-c-orange-bg)",
                              color: sc.avgScore >= 7 ? "var(--k-c-teal)" : sc.avgScore >= 5 ? "var(--k-c-amber)" : "var(--k-c-orange)",
                              fontSize: "0.82rem", fontWeight: 700,
                            }}>
                              {sc.avgScore.toFixed(1)}
                            </span>
                          ) : <span style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>—</span>}
                        </td>
                      );
                    })()}
                    {isAdminOrSuper && (() => {
                      const sc = initiativeScores[item.id];
                      return (
                        <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.85rem", textAlign: "center" }}>
                          {sc?.evalCount != null && sc.evalCount > 0 ? sc.evalCount : <span style={{ color: "var(--k-fg-faint)" }}>—</span>}
                        </td>
                      );
                    })()}
                    <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.82rem", whiteSpace: "nowrap" }}>
                      {formatDate(item.createdAt, lang)}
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
                        {adminRole === "evaluator" ? t("admin.evaluate") : t("admin.view")}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <InitiativeDetailPanel
            initiative={selected}
            onClose={() => setSelected(null)}
            onSave={(updated) => { onUpdate(updated); setSelected(updated); }}
            onDelete={(id) => { onDelete(id); setSelected(null); }}
            adminRole={adminRole}
            currentUserId={currentUserId}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function getEvalQuestions(t: (k: string) => string) {
  return [
    { key: "q_innovation",  label: t("admin.evalQInnovation") },
    { key: "q_impact",      label: t("admin.evalQImpact") },
    { key: "q_feasibility", label: t("admin.evalQFeasibility") },
    { key: "q_team",        label: t("admin.evalQTeam") },
    { key: "q_budget",      label: t("admin.evalQBudget") },
  ];
}

function InfoRow({ label, value, edit, editing }: { label: string; value: string; edit?: React.ReactNode; editing: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.45rem 0", borderBottom: "1px solid var(--k-divider)" }}>
      <span style={{ width: 130, flexShrink: 0, fontSize: "0.76rem", fontWeight: 700, color: "var(--k-fg-muted)", paddingTop: "0.1rem" }}>{label}</span>
      {editing && edit ? edit : <span style={{ fontSize: "0.87rem", color: value ? "var(--k-fg)" : "var(--k-fg-60)", lineHeight: 1.6 }}>{value || "—"}</span>}
    </div>
  );
}

function InitiativeDetailPanel({ initiative, onClose, onSave, onDelete, adminRole, currentUserId }: {
  initiative: ApiInitiative;
  onClose: () => void;
  onSave: (i: ApiInitiative) => void;
  onDelete: (id: number) => void;
  adminRole: AdminRole;
  currentUserId: number | null;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [name,        setName]        = useState(initiative.name);
  const [description, setDescription] = useState(initiative.description);
  const [status,      setStatus]      = useState(initiative.status);
  const [teamSize,    setTeamSize]    = useState(initiative.teamSize);

  const { t, lang, dir } = useLanguage();
  const EVAL_QUESTIONS = getEvalQuestions(t);
  const [evaluations, setEvaluations] = useState<ApiEvaluation[]>([]);
  const [loadingEvals, setLoadingEvals] = useState(true);
  const [evalErr, setEvalErr] = useState("");

  const defaultScores = Object.fromEntries(EVAL_QUESTIONS.map(q => [q.key, 5]));
  const defaultComments = Object.fromEntries(EVAL_QUESTIONS.map(q => [q.key, ""]));
  const [scores, setScores]     = useState<Record<string, number>>(defaultScores);
  const [comments, setComments] = useState<Record<string, string>>(defaultComments);
  const [submitting, setSubmitting]     = useState(false);
  const [submitMsg, setSubmitMsg]       = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const isAdminOrSuper = adminRole === "super_admin" || adminRole === "admin";
  const isEvaluator    = adminRole === "evaluator";

  useEffect(() => {
    fetchEvaluations(initiative.id)
      .then(data => {
        setEvaluations(data);
        const initScores: Record<string, number> = { ...defaultScores };
        const initComments: Record<string, string> = { ...defaultComments };
        const myEvals = currentUserId != null
          ? data.filter(ev => ev.evaluatorId === currentUserId)
          : data;
        for (const ev of myEvals) {
          initScores[ev.questionKey]   = ev.score;
          initComments[ev.questionKey] = ev.comment;
        }
        setScores(initScores);
        setComments(initComments);
        setLoadingEvals(false);
      })
      .catch(() => { setEvalErr(t("admin.failedLoad")); setLoadingEvals(false); });
  }, [initiative.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submitterFullName = [initiative.submitterFirstName, initiative.submitterLastName].filter(Boolean).join(" ")
    || initiative.submitterName || "—";

  let parsedAnswers: Record<string, { label: string; value: string }> = {};
  try { parsedAnswers = JSON.parse(initiative.answers); } catch { /* empty */ }
  const answerEntries = Object.entries(parsedAnswers).filter(([, v]) => v.value).sort(([a], [b]) => {
    const n = (s: string) => parseInt(s.replace(/\D/g, "") || "0", 10);
    return n(a) - n(b);
  });

  async function handleSave() {
    setSaving(true); setSaveErr("");
    try {
      const updated = await adminUpdateInitiative(initiative.id, { name, description, status, teamSize });
      onSave(updated);
      setEditing(false);
    } catch (e) {
      setSaveErr(e instanceof Error ? e.message : t("admin.failedSave"));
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
      setSaveErr(e instanceof Error ? e.message : t("admin.failedDelete"));
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  async function handleSubmitEvaluations() {
    const missing = EVAL_QUESTIONS.filter(q => !comments[q.key]?.trim());
    if (missing.length > 0) {
      setSubmitMsg(t("admin.evalMissingComment", { list: missing.map(q => q.label).join("، ") }));
      return;
    }
    setSubmitting(true); setSubmitMsg("");
    try {
      for (const q of EVAL_QUESTIONS) {
        const score = scores[q.key] ?? 5;
        await submitEvaluation({
          initiativeId: initiative.id,
          questionKey: q.key,
          score,
          comment: comments[q.key]!.trim(),
        });
      }
      const refreshed = await fetchEvaluations(initiative.id);
      setEvaluations(refreshed);
      setSubmitMsg(t("admin.evalSuccess")); setSubmitSuccess(true);
    } catch (e) {
      setSubmitMsg(e instanceof Error ? e.message : t("admin.failedLoad")); setSubmitSuccess(false);
    } finally {
      setSubmitting(false);
    }
  }

  const inp: React.CSSProperties = {
    padding: "0.5rem 0.7rem",
    background: editing ? "var(--k-bg)" : "transparent",
    border: editing ? "1px solid var(--k-border)" : "1px solid transparent",
    borderRadius: "0.45rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.87rem", color: "var(--k-fg)",
    outline: "none", width: "100%", boxSizing: "border-box" as const,
    direction: dir,
  };


  const allEvalsGrouped: Record<string, { evaluatorId: number; evaluatorName: string; scores: Record<string, { score: number; comment: string }> }> = {};
  for (const ev of evaluations) {
    if (!allEvalsGrouped[ev.evaluatorId]) {
      allEvalsGrouped[ev.evaluatorId] = {
        evaluatorId: ev.evaluatorId,
        evaluatorName: [ev.evaluatorFirstName, ev.evaluatorLastName].filter(Boolean).join(" ") || (lang === "ar" ? `مقيّم #${ev.evaluatorId}` : `Evaluator #${ev.evaluatorId}`),
        scores: {},
      };
    }
    allEvalsGrouped[ev.evaluatorId].scores[ev.questionKey] = { score: ev.score, comment: ev.comment };
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)",
        zIndex: 300, display: "flex", alignItems: "flex-start", justifyContent: "flex-start",
        padding: "1rem",
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.25rem",
          width: "100%", maxWidth: 700, maxHeight: "calc(100vh - 2rem)",
          overflowY: "auto", padding: "2rem",
          display: "flex", flexDirection: "column", gap: "1.5rem", direction: dir,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.15rem", color: "var(--k-fg)" }}>
              {initiative.name || t("admin.noInitiative")}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", marginTop: "0.2rem" }}>
              #{initiative.id} · {formatDate(initiative.createdAt, lang)}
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

        <div style={{ background: "rgba(26,171,181,0.06)", border: "1px solid var(--k-teal-20)", borderRadius: "0.85rem", padding: "0.9rem 1.1rem" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-teal)", letterSpacing: "0.05em", marginBottom: "0.6rem" }}>
            {t("admin.submitterData")}
          </div>
          <InfoRow editing={editing} label={t("admin.colSubmitterName")} value={submitterFullName} />
          <InfoRow editing={editing} label={t("admin.colStudentIdShort")} value={initiative.submitterStudentId || "—"} />
          <InfoRow editing={editing} label={t("admin.colContact")} value={initiative.submitterPhone || "—"} />
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-muted)", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>{t("admin.requestData")}</div>
          <InfoRow editing={editing} label={t("admin.colInitName")} value={name} edit={<input value={name} onChange={e => setName(e.target.value)} style={inp} />} />
          <InfoRow editing={editing} label={t("admin.colCategory")} value={getCategoryLabel(initiative.category, lang)} />
          <InfoRow editing={editing} label={t("admin.colTeamSize")} value={teamSize} edit={<input value={teamSize} onChange={e => setTeamSize(e.target.value)} style={inp} />} />
          <InfoRow editing={editing} label={t("admin.colBudget")} value={initiative.budget} />
          {isAdminOrSuper && (
            <InfoRow editing={editing} label={t("admin.colState")} value={status} edit={
              <select value={status} onChange={e => setStatus(e.target.value)} style={{ ...inp, appearance: "none" }}>
                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{getStatusLabel(s, lang)}</option>)}
              </select>
            } />
          )}
          <InfoRow editing={editing} label={t("admin.colDesc")} value={description} edit={
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} style={{ ...inp, resize: "vertical" as const }} />
          } />
        </div>

        {answerEntries.length > 0 && (
          <div>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-muted)", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>{t("admin.surveyAnswers")}</div>
            {answerEntries.map(([k, { label, value }]) => (
              <div key={k} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.55rem 0", borderBottom: "1px solid var(--k-divider)" }}>
                <span style={{ width: 145, flexShrink: 0, fontSize: "0.74rem", fontWeight: 700, color: "var(--k-fg-muted)", paddingTop: "0.15rem", lineHeight: 1.5 }}>{getAnswerLabel(label, lang)}</span>
                <span style={{ fontSize: "0.87rem", color: "var(--k-fg)", lineHeight: 1.65, flex: 1 }}>{value}</span>
              </div>
            ))}
          </div>
        )}

        {initiative.fileUrl && (
          <div>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-muted)", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>{t("admin.attachedFile")}</div>
            <a
              href={`/api/storage${initiative.fileUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex", alignItems: "center", gap: "0.4rem",
                marginBottom: "0.6rem",
                padding: "0.4rem 0.85rem",
                background: "var(--k-c-teal-bg)", border: "1px solid var(--k-c-teal-border)",
                borderRadius: "999px", fontSize: "0.78rem", fontWeight: 700,
                color: "var(--k-teal)", textDecoration: "none",
              }}
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {t("admin.downloadFile") || (lang === "ar" ? "فتح الملف / تحميله" : "Open / Download")}
            </a>
            <iframe
              src={`/api/storage${initiative.fileUrl}`}
              style={{ width: "100%", height: 360, border: "1px solid var(--k-divider)", borderRadius: "0.65rem", display: "block" }}
              title={t("admin.fileTitle")}
            />
          </div>
        )}

        <div>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-teal)", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
            {isEvaluator ? t("admin.myEval") : t("admin.evalForm")}
          </div>
          {loadingEvals ? (
            <div style={{ color: "var(--k-fg-faint)", fontSize: "0.88rem" }}>{t("admin.loadingEvals")}</div>
          ) : evalErr ? (
            <div style={{ color: "var(--k-c-orange)", fontSize: "0.88rem" }}>{evalErr}</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {EVAL_QUESTIONS.map(q => (
                <div key={q.key} style={{
                  background: "var(--k-bg)", border: "1px solid var(--k-divider)",
                  borderRadius: "0.75rem", padding: "1rem 1.1rem",
                }}>
                  <div style={{ fontWeight: 700, fontSize: "0.87rem", color: "var(--k-fg)", marginBottom: "0.6rem" }}>
                    {q.label}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.6rem" }}>
                    <input
                      type="range"
                      min={1} max={10}
                      value={scores[q.key] ?? 5}
                      onChange={e => setScores(s => ({ ...s, [q.key]: parseInt(e.target.value) }))}
                      style={{ flex: 1, accentColor: "var(--k-teal)" }}
                    />
                    <div style={{
                      width: 36, height: 36, borderRadius: "50%",
                      background: "var(--k-teal)", color: "#fff",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "'KFUPM Display', sans-serif", fontWeight: 900, fontSize: "0.9rem",
                      flexShrink: 0,
                    }}>
                      {scores[q.key] ?? 5}
                    </div>
                  </div>
                  <textarea
                    placeholder={t("admin.evalCommentPh")}
                    value={comments[q.key] ?? ""}
                    onChange={e => setComments(c => ({ ...c, [q.key]: e.target.value }))}
                    rows={2}
                    style={{
                      width: "100%", padding: "0.55rem 0.75rem",
                      background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
                      borderRadius: "0.5rem",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.85rem", color: "var(--k-fg)",
                      outline: "none", resize: "vertical" as const, direction: dir,
                      boxSizing: "border-box" as const,
                    }}
                  />
                </div>
              ))}
              {submitMsg && (
                <div style={{
                  padding: "0.65rem 0.9rem", borderRadius: "0.5rem",
                  background: submitSuccess ? "var(--k-c-teal-bg)" : "var(--k-c-orange-bg)",
                  border: `1px solid ${submitSuccess ? "var(--k-c-teal-border)" : "var(--k-c-orange-border)"}`,
                  color: submitSuccess ? "var(--k-c-teal)" : "var(--k-c-orange)",
                  fontSize: "0.85rem", fontWeight: 600,
                }}>
                  {submitMsg}
                </div>
              )}
              <button
                onClick={handleSubmitEvaluations}
                disabled={submitting}
                style={{
                  padding: "0.65rem 1.4rem",
                  background: submitting ? "rgba(26,171,181,0.45)" : "var(--k-teal)",
                  color: "#fff", border: "none", borderRadius: "0.65rem",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.9rem", fontWeight: 700, cursor: submitting ? "default" : "pointer",
                  alignSelf: "flex-start",
                }}
              >
                {submitting ? t("admin.saving") : t("admin.saveEvals")}
              </button>
            </div>
          )}
        </div>

        {isAdminOrSuper && Object.keys(allEvalsGrouped).length > 0 && (
          <div>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-muted)", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
              {t("admin.allEvals", { n: String(Object.keys(allEvalsGrouped).length) })}
            </div>
            {Object.values(allEvalsGrouped).map(ev => (
              <div key={ev.evaluatorId} style={{
                background: "var(--k-bg)", border: "1px solid var(--k-divider)",
                borderRadius: "0.75rem", padding: "1rem 1.1rem", marginBottom: "0.75rem",
              }}>
                <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--k-teal)", marginBottom: "0.6rem" }}>
                  {ev.evaluatorName}
                </div>
                {EVAL_QUESTIONS.map(q => {
                  const s = ev.scores[q.key];
                  if (!s) return null;
                  return (
                    <div key={q.key} style={{ padding: "0.35rem 0", borderBottom: "1px solid var(--k-divider)", display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                      <span style={{ width: 180, flexShrink: 0, fontSize: "0.78rem", color: "var(--k-fg-muted)", fontWeight: 600 }}>{q.label}</span>
                      <span style={{ width: 30, fontFamily: "'KFUPM Display', sans-serif", fontWeight: 900, color: "var(--k-teal)", fontSize: "0.9rem" }}>{s.score}/10</span>
                      <span style={{ fontSize: "0.82rem", color: "var(--k-fg-60)", flex: 1 }}>{s.comment}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {saveErr && (
          <div style={{ padding: "0.6rem 0.85rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem", fontSize: "0.83rem", color: "var(--k-c-orange)" }}>
            {saveErr}
          </div>
        )}

        {isAdminOrSuper && (
          confirmDelete ? (
            <div style={{ padding: "1rem 1.1rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.88rem", color: "var(--k-c-orange)", fontWeight: 600 }}>{t("admin.confirmDeleteReq")}</span>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button onClick={() => setConfirmDelete(false)} style={{ padding: "0.45rem 1rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem", color: "var(--k-fg-60)", cursor: "pointer" }}>{t("admin.cancel")}</button>
                <button onClick={handleDelete} disabled={deleting} style={{ padding: "0.45rem 1rem", background: "var(--k-c-orange)", color: "#fff", border: "none", borderRadius: "0.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem", fontWeight: 700, cursor: deleting ? "default" : "pointer", opacity: deleting ? 0.7 : 1 }}>
                  {deleting ? t("admin.deleting") : t("admin.confirmYes")}
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", gap: "0.65rem", justifyContent: "space-between", alignItems: "center" }}>
              <button onClick={() => setConfirmDelete(true)} style={{ padding: "0.5rem 1rem", background: "none", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.83rem", color: "var(--k-c-orange)", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                  <path d="M2 4h10M5 4V2.5h4V4M6 7v4M8 7v4M3 4l.7 7.3a1 1 0 001 .7h4.6a1 1 0 001-.7L11 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {t("admin.delete")}
              </button>
              <div style={{ display: "flex", gap: "0.65rem" }}>
                {editing ? (
                  <>
                    <button onClick={() => { setName(initiative.name); setDescription(initiative.description); setStatus(initiative.status); setTeamSize(initiative.teamSize); setSaveErr(""); setEditing(false); }} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>{t("admin.cancel")}</button>
                    <button onClick={handleSave} disabled={saving} style={{ padding: "0.55rem 1.4rem", background: saving ? "rgba(26,171,181,0.45)" : "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", fontWeight: 700, cursor: saving ? "default" : "pointer" }}>
                      {saving ? t("admin.saving") : t("admin.save")}
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={onClose} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>{t("admin.close")}</button>
                    <button onClick={() => setEditing(true)} style={{ padding: "0.55rem 1.4rem", background: "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", fontWeight: 700, cursor: "pointer" }}>
                      {t("admin.edit")}
                    </button>
                  </>
                )}
              </div>
            </div>
          )
        )}
        {!isAdminOrSuper && (
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button onClick={onClose} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>{t("admin.close")}</button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function UsersSection({
  users, allUsers, initiatives, loading, error, search, setSearch, onUpdate, onDelete, onNavigateToInitiative, adminRole,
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
  adminRole: AdminRole;
}) {
  const { t, lang, dir } = useLanguage();
  const [selectedUser, setSelectedUser] = useState<ApiUser | null>(null);

  const thStyle: React.CSSProperties = {
    padding: "0.65rem 0.85rem",
    textAlign: dir === "rtl" ? "right" : "left",
    fontSize: "0.74rem", fontWeight: 700,
    color: "var(--k-fg-faint)", letterSpacing: "0.03em",
    background: "var(--k-bg-2)",
    borderBottom: "1px solid var(--k-divider)",
    whiteSpace: "nowrap",
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.5rem" }}>
        <SectionHeading title={t("admin.userTitle")} subtitle={t("admin.userSub")} />
        <button
          onClick={() => exportUsersExcel(allUsers, lang)}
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
            flexShrink: 0,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v8M4 6l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {t("admin.exportExcelBtn")}
        </button>
      </div>

      <div style={{ marginBottom: "1.25rem" }}>
        <input
          type="text"
          placeholder={t("admin.searchUserPh")}
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: "100%", padding: "0.7rem 1rem",
            background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
            borderRadius: "0.65rem",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            fontSize: "0.9rem", color: "var(--k-fg)",
            outline: "none", direction: dir, boxSizing: "border-box",
          }}
        />
      </div>

      {loading && <div style={{ textAlign: "center", padding: "4rem", color: "var(--k-fg-faint)" }}>{t("admin.loading")}</div>}
      {error && <div style={{ padding: "1.2rem 1.4rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.85rem", fontSize: "0.9rem", color: "var(--k-c-orange)" }}>{error}</div>}
      {!loading && !error && users.length === 0 && <div style={{ textAlign: "center", padding: "4rem", color: "var(--k-fg-faint)" }}>{t("admin.noUsersMatch")}</div>}

      {!loading && !error && users.length > 0 && (
        <div style={{ overflowX: "auto", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", background: "var(--k-bg-2)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", direction: dir }}>
            <thead>
              <tr>
                {["#", t("admin.colNameUser"), t("admin.colEmailFull"), t("admin.colPhone"), t("admin.colRole"), t("admin.colStudentId"), t("admin.colMajor"), t("admin.colJoined"), ""].map(h => (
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
                  <td style={{ padding: "0.7rem 0.85rem", fontWeight: 600, color: "var(--k-fg)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
                      {(() => {
                        const imgSrc = resolveAvatarUrl(u.avatarUrl);
                        const letter = (u.firstName?.[0] ?? u.email[0] ?? "?").toUpperCase();
                        return imgSrc ? (
                          <img src={imgSrc} alt="" style={{ width: 28, height: 28, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                        ) : (
                          <div style={{
                            width: 28, height: 28, borderRadius: "50%",
                            background: "var(--k-teal-18)", border: "1px solid var(--k-teal-30)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800,
                            fontSize: "0.75rem", color: "var(--k-teal)", flexShrink: 0,
                          }}>{letter}</div>
                        );
                      })()}
                      {[u.firstName, u.lastName].filter(Boolean).join(" ") || "—"}
                    </div>
                  </td>
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-82)", direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", fontSize: "0.85rem" }}>{u.email}</td>
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-82)", direction: "ltr", textAlign: dir === "rtl" ? "right" : "left", fontSize: "0.85rem" }}>{u.phone || "—"}</td>
                  <td style={{ padding: "0.7rem 0.85rem" }}><RoleBadge role={u.role} /></td>
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.82rem" }}>{u.studentId || "—"}</td>
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.82rem", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.major || "—"}</td>
                  <td style={{ padding: "0.7rem 0.85rem", color: "var(--k-fg-60)", fontSize: "0.82rem", whiteSpace: "nowrap" }}>{formatDate(u.createdAt, lang)}</td>
                  <td style={{ padding: "0.7rem 0.85rem" }}>
                    <button
                      onClick={e => { e.stopPropagation(); setSelectedUser(u); }}
                      style={{
                        background: "none", border: "1px solid var(--k-border)", borderRadius: "0.45rem",
                        padding: "0.3rem 0.55rem", cursor: "pointer", color: "var(--k-teal)",
                        display: "flex", alignItems: "center", gap: "0.3rem",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.78rem", fontWeight: 600,
                      }}
                    >
                      <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
                        <path d="M1 7s2.5-5 6-5 6 5 6 5-2.5 5-6 5-6-5-6-5z" stroke="currentColor" strokeWidth="1.3"/>
                        <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="1.3"/>
                      </svg>
                      {t("admin.view")}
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
            adminRole={adminRole}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Row({ label, value, editEl, editing }: { label: string; value: string; editEl?: React.ReactNode; editing: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", padding: "0.45rem 0", borderBottom: "1px solid var(--k-divider)" }}>
      <span style={{ width: 120, flexShrink: 0, fontSize: "0.76rem", fontWeight: 700, color: "var(--k-fg-muted)", paddingTop: "0.1rem" }}>{label}</span>
      {editing && editEl ? editEl : <span style={{ fontSize: "0.88rem", color: value ? "var(--k-fg)" : "var(--k-fg-60)" }}>{value || "—"}</span>}
    </div>
  );
}

function UserDetailModal({ user, initiatives, onClose, onSave, onDelete, onNavigateToInitiative, adminRole }: {
  user: ApiUser;
  initiatives: ApiInitiative[];
  onClose: () => void;
  onSave: (u: ApiUser) => void;
  onDelete: (id: number) => void;
  onNavigateToInitiative: (id: number) => void;
  adminRole: AdminRole;
}) {
  const { t, lang, dir } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName,  setLastName]  = useState(user.lastName);
  const [email,     setEmail]     = useState(user.email);
  const [phone,     setPhone]     = useState(user.phone);
  const [role,      setRole]      = useState(user.role ?? "user");
  const [position,  setPosition]  = useState(user.position ?? "");

  const matchedInitiative = initiatives.find(i =>
    (user.phone && i.submitterPhone && i.submitterPhone === user.phone) ||
    (user.studentId && i.submitterStudentId && i.submitterStudentId === user.studentId)
  ) ?? null;

  async function handleSave() {
    setSaving(true); setSaveErr("");
    try {
      const updated = await adminUpdateUser(user.id, { firstName, lastName, email, phone, role, position: position || null });
      onSave(updated);
      setEditing(false);
    } catch (e) {
      setSaveErr(e instanceof Error ? e.message : t("admin.failedSave"));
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
      setSaveErr(e instanceof Error ? e.message : t("admin.failedDelete"));
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  const inp: React.CSSProperties = {
    padding: "0.55rem 0.75rem",
    background: editing ? "var(--k-bg)" : "transparent",
    border: editing ? "1px solid var(--k-border)" : "1px solid transparent",
    borderRadius: "0.5rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.88rem", color: "var(--k-fg)",
    outline: "none", width: "100%", boxSizing: "border-box" as const,
    direction: dir,
  };


  const avatarLetter = (user.firstName?.[0] ?? user.email[0] ?? "?").toUpperCase();
  const userAvatarSrc = resolveAvatarUrl(user.avatarUrl);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.92, opacity: 0, y: 12 }}
        transition={{ type: "spring", stiffness: 340, damping: 28 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.4rem",
          padding: "2rem", width: "100%", maxWidth: 540, maxHeight: "90vh", overflowY: "auto",
          display: "flex", flexDirection: "column", gap: "0", direction: dir,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {userAvatarSrc ? (
              <img src={userAvatarSrc} alt=""
                style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", flexShrink: 0, border: "1.5px solid var(--k-teal-30)" }} />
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
              <div style={{ fontSize: "0.76rem", color: "var(--k-fg-faint)", marginTop: "0.2rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <span>#{user.id} · {t("admin.joinedDate")} {formatDate(user.createdAt, lang)}</span>
                <RoleBadge role={user.role} />
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-fg-faint)", padding: "0.25rem" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-teal)", letterSpacing: "0.06em", padding: "0.9rem 0 0.3rem" }}>{t("admin.basicInfo")}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Row editing={editing} label={t("admin.colFirstName")} value={firstName} editEl={<input value={firstName} onChange={e => setFirstName(e.target.value)} style={inp} />} />
          <Row editing={editing} label={t("admin.colLastName")} value={lastName} editEl={<input value={lastName} onChange={e => setLastName(e.target.value)} style={inp} />} />
          <Row editing={editing} label={t("admin.colEmail")} value={email} editEl={<input value={email} onChange={e => setEmail(e.target.value)} style={{ ...inp, direction: "ltr" }} />} />
          <Row editing={editing} label={t("admin.colPhone")} value={phone} editEl={<input value={phone} onChange={e => setPhone(e.target.value)} style={{ ...inp, direction: "ltr" }} />} />
          <Row
            editing={editing}
            label={t("admin.colRole")}
            value={getRoleLabel(user.role ?? "", lang) || (user.role ?? "—")}
            editEl={
              <select value={role} onChange={e => setRole(e.target.value)} style={{ ...inp, appearance: "none" }}>
                <option value="user">{t("admin.roleUser")}</option>
                <option value="evaluator">{t("admin.roleEvaluator")}</option>
                <option value="admin">{t("admin.roleAdmin")}</option>
                <option value="super_admin">{t("admin.roleSuperAdmin")}</option>
              </select>
            }
          />
          <Row editing={editing} label={t("admin.colPosition")} value={position} editEl={<input value={position} onChange={e => setPosition(e.target.value)} style={inp} placeholder="—" />} />
        </div>

        {(user.studentId || user.major || user.graduationYear) && (
          <Fragment>
            <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-teal)", letterSpacing: "0.06em", padding: "0.9rem 0 0.3rem" }}>{t("admin.academicData")}</div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <Row editing={editing} label={t("admin.colStudentId")} value={user.studentId ?? ""} />
              <Row editing={editing} label={t("admin.colMajor")} value={user.major ?? ""} />
              <Row editing={editing} label={t("admin.colGradYearFull")} value={user.graduationYear ?? ""} />
            </div>
          </Fragment>
        )}

        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-teal)", letterSpacing: "0.06em", padding: "0.9rem 0 0.3rem" }}>{t("admin.initiativeStatus")}</div>
        <div style={{ background: "var(--k-bg)", border: "1px solid var(--k-divider)", borderRadius: "0.85rem", padding: "1rem 1.1rem", marginBottom: "0.5rem" }}>
          {matchedInitiative ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)", marginBottom: "0.2rem" }}>{t("admin.submittedInit")}</div>
                <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)" }}>{matchedInitiative.name}</div>
                <div style={{ marginTop: "0.35rem" }}><StatusBadge status={matchedInitiative.status} /></div>
              </div>
              <button
                onClick={() => { onClose(); onNavigateToInitiative(matchedInitiative.id); }}
                style={{ display: "flex", alignItems: "center", gap: "0.4rem", padding: "0.55rem 1rem", background: "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer", flexShrink: 0 }}
              >
                {t("admin.viewInitDetails")}
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", color: "var(--k-fg-faint)" }}>
              <span style={{ fontSize: "0.88rem" }}>{t("admin.noInitSubmitted")}</span>
            </div>
          )}
        </div>

        {saveErr && (
          <div style={{ padding: "0.6rem 0.85rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem", fontSize: "0.83rem", color: "var(--k-c-orange)", marginBottom: "0.5rem" }}>
            {saveErr}
          </div>
        )}

        {confirmDelete ? (
          <div style={{ padding: "1rem 1.1rem", marginTop: "0.5rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
            <span style={{ fontSize: "0.88rem", color: "var(--k-c-orange)", fontWeight: 600 }}>{t("admin.confirmDeleteUser")}</span>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button onClick={() => setConfirmDelete(false)} style={{ padding: "0.45rem 1rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem", color: "var(--k-fg-60)", cursor: "pointer" }}>{t("admin.cancel")}</button>
              <button onClick={handleDelete} disabled={deleting} style={{ padding: "0.45rem 1rem", background: "var(--k-c-orange)", color: "#fff", border: "none", borderRadius: "0.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.85rem", fontWeight: 700, cursor: deleting ? "default" : "pointer", opacity: deleting ? 0.7 : 1 }}>
                {deleting ? t("admin.deleting") : t("admin.confirmYes")}
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", gap: "0.65rem", justifyContent: "space-between", alignItems: "center", marginTop: "0.5rem" }}>
            <button onClick={() => setConfirmDelete(true)} style={{ padding: "0.5rem 1rem", background: "none", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.83rem", color: "var(--k-c-orange)", cursor: "pointer", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M2 4h10M5 4V2.5h4V4M6 7v4M8 7v4M3 4l.7 7.3a1 1 0 001 .7h4.6a1 1 0 001-.7L11 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {t("admin.deleteUser")}
            </button>
            <div style={{ display: "flex", gap: "0.65rem" }}>
              {editing ? (
                <>
                  <button onClick={() => { setFirstName(user.firstName); setLastName(user.lastName); setEmail(user.email); setPhone(user.phone); setRole(user.role ?? "user"); setSaveErr(""); setEditing(false); }} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>{t("admin.cancel")}</button>
                  <button onClick={handleSave} disabled={saving} style={{ padding: "0.55rem 1.4rem", background: saving ? "rgba(26,171,181,0.45)" : "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", fontWeight: 700, cursor: saving ? "default" : "pointer" }}>
                    {saving ? t("admin.saving") : t("admin.saveChanges")}
                  </button>
                </>
              ) : (
                <>
                  <button onClick={onClose} style={{ padding: "0.55rem 1.2rem", background: "none", border: "1px solid var(--k-border)", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", color: "var(--k-fg-60)", cursor: "pointer" }}>{t("admin.close")}</button>
                  <button onClick={() => setEditing(true)} style={{ padding: "0.55rem 1.4rem", background: "var(--k-teal)", color: "#fff", border: "none", borderRadius: "0.6rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.88rem", fontWeight: 700, cursor: "pointer" }}>
                    {t("admin.edit")}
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
