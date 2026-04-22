import { useState } from "react";

const MOBILE_W = 390;
const MOBILE_H = 844;
const MOBILE_DISPLAY_W = 200;

function getOrigin(): string {
  return window.location.origin;
}

function FrameCard({ label, path }: { label: string; path: string }) {
  const [loaded, setLoaded] = useState(false);
  const scale = MOBILE_DISPLAY_W / MOBILE_W;
  const scaledH = MOBILE_H * scale;
  const src = getOrigin() + path;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.5rem",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          fontSize: "0.72rem",
          fontWeight: 600,
          color: "#374151",
          letterSpacing: "0.02em",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          maxWidth: MOBILE_DISPLAY_W,
          wordBreak: "break-word",
        }}
      >
        {label}
      </div>
      <div
        style={{
          width: MOBILE_DISPLAY_W,
          height: scaledH,
          position: "relative",
          borderRadius: "1.2rem",
          overflow: "hidden",
          boxShadow: "0 2px 16px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.08)",
          background: "#f3f4f6",
          flexShrink: 0,
        }}
      >
        {!loaded && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#9ca3af",
              fontSize: "0.75rem",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            Loading…
          </div>
        )}
        <div
          style={{
            width: MOBILE_W,
            height: MOBILE_H,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            pointerEvents: "none",
          }}
        >
          <iframe
            src={src}
            width={MOBILE_W}
            height={MOBILE_H}
            style={{ border: "none", display: "block" }}
            onLoad={() => setLoaded(true)}
            title={label}
          />
        </div>
      </div>
      <div
        style={{
          fontSize: "0.65rem",
          color: "#9ca3af",
          fontFamily: "monospace",
        }}
      >
        {MOBILE_W}×{MOBILE_H}
      </div>
    </div>
  );
}

function SectionLabel({
  icon,
  ar,
  en,
  color = "#15803d",
  bg = "#f0fdf4",
}: {
  icon: string;
  ar: string;
  en: string;
  color?: string;
  bg?: string;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "0.5rem",
        marginBottom: "1rem",
        padding: "0.35rem 1rem",
        background: bg,
        borderRadius: "999px",
        fontSize: "0.78rem",
        fontWeight: 600,
        color,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <span>{icon}</span> {ar} — {en}
    </div>
  );
}

function PageRow({ pages }: { pages: { label: string; path: string }[] }) {
  return (
    <div
      style={{
        display: "flex",
        gap: "1.25rem",
        flexWrap: "nowrap",
        overflowX: "auto",
        paddingBottom: "0.5rem",
      }}
    >
      {pages.map((page) => (
        <FrameCard key={page.path} label={page.label} path={page.path} />
      ))}
    </div>
  );
}

const GROUPS: {
  icon: string;
  ar: string;
  en: string;
  color: string;
  bg: string;
  pages: { label: string; path: string }[];
}[] = [
  {
    icon: "🌐",
    ar: "الصفحات العامة",
    en: "Public Pages",
    color: "#0369a1",
    bg: "#e0f2fe",
    pages: [
      { label: "القصة / Story", path: "/story" },
      { label: "اللوائح / Regulations", path: "/regulations" },
      { label: "قائد المبادرة / Initiative Leader", path: "/initiative-leader" },
      { label: "التقديم / Apply", path: "/apply/intro-slides" },
    ],
  },
  {
    icon: "🔐",
    ar: "المصادقة",
    en: "Auth Pages",
    color: "#7c3aed",
    bg: "#f5f3ff",
    pages: [
      { label: "تسجيل الدخول / Sign In", path: "/sign-in" },
      { label: "دخول / Sign In-Up", path: "/sign-in-up" },
      { label: "إنشاء حساب / Sign Up", path: "/sign-up" },
    ],
  },
  {
    icon: "📝",
    ar: "تقديم المبادرات",
    en: "Initiative Submission",
    color: "#b45309",
    bg: "#fffbeb",
    pages: [
      { label: "نموذج التقديم / Submit Form", path: "/submit" },
      { label: "مراجعة التقديم / Submit Review", path: "/submit/edit" },
    ],
  },
  {
    icon: "👤",
    ar: "لوحة المستخدم",
    en: "User Dashboard",
    color: "#0f766e",
    bg: "#f0fdfa",
    pages: [
      { label: "الملف الشخصي / User Profile", path: "/user/profile" },
      { label: "لوحة التحكم / User Dashboard", path: "/user" },
      { label: "مبادرتي / My Initiative", path: "/user/initiative" },
    ],
  },
  {
    icon: "🛡️",
    ar: "لوحة الإدارة",
    en: "Admin Panel",
    color: "#be123c",
    bg: "#fff1f2",
    pages: [
      { label: "دخول المشرف / Admin Login", path: "/admin" },
      { label: "لوحة المشرف / Admin Dashboard", path: "/admin/dashboard" },
    ],
  },
  {
    icon: "📘",
    ar: "صفحات الفصل الثاني",
    en: "Chapter 2 Sub-pages",
    color: "#15803d",
    bg: "#f0fdf4",
    pages: [
      { label: "الميزانية / Budget Setup", path: "/guidebook/chapter-2/budget-setup" },
      { label: "الأدوار / Roles & Responsibilities", path: "/guidebook/chapter-2/roles-responsibilities" },
      { label: "التواصل / Communication", path: "/guidebook/chapter-2/communication-escalation" },
    ],
  },
  {
    icon: "📗",
    ar: "صفحات الفصل الثالث",
    en: "Chapter 3 Sub-pages",
    color: "#0369a1",
    bg: "#e0f2fe",
    pages: [
      { label: "رؤية → وظائف / Vision to Functions", path: "/guidebook/chapter-3/vision-to-functions" },
      { label: "فرق متعددة / Cross-Functional Teams", path: "/guidebook/chapter-3/cross-functional-teams" },
      { label: "قيادة متحفزة / Motivated Leader", path: "/guidebook/chapter-3/motivated-leader" },
    ],
  },
  {
    icon: "📙",
    ar: "صفحات الفصل الرابع",
    en: "Chapter 4 Sub-pages",
    color: "#7c3aed",
    bg: "#f5f3ff",
    pages: [
      { label: "دورة المشروع / Project Lifecycle", path: "/guidebook/chapter-4/project-lifecycle" },
      { label: "سير العمادة / Deanship Workflow", path: "/guidebook/chapter-4/deanship-workflow" },
      { label: "تقسيم العمل / Workflow Breakdown", path: "/guidebook/chapter-4/workflow-breakdown" },
      { label: "تطوير القيادة / Leadership Development", path: "/guidebook/chapter-4/leadership-development" },
    ],
  },
  {
    icon: "📕",
    ar: "صفحات الفصل الخامس",
    en: "Chapter 5 Sub-pages",
    color: "#b45309",
    bg: "#fffbeb",
    pages: [
      { label: "قادة ومديرون / Leaders & Managers", path: "/guidebook/chapter-5/leaders-managers" },
      { label: "العمليات / Operations", path: "/guidebook/chapter-5/operations" },
      { label: "اللوجستيات / Logistics", path: "/guidebook/chapter-5/logistics" },
      { label: "التسويق / Marketing", path: "/guidebook/chapter-5/marketing" },
      { label: "العلاقات العامة / Public Relations", path: "/guidebook/chapter-5/public-relations" },
      { label: "التقنية / Technology", path: "/guidebook/chapter-5/technology" },
      { label: "الحفل الختامي / Gala", path: "/guidebook/chapter-5/gala" },
      { label: "الرعايات / Finance & Sponsorships", path: "/guidebook/chapter-5/finance-sponsorships" },
    ],
  },
];

export default function AllPagesMobileBoard() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        padding: "2rem",
        fontFamily: "system-ui, sans-serif",
        overflowX: "auto",
      }}
    >
      <h1
        style={{
          fontSize: "1.1rem",
          fontWeight: 700,
          color: "#111827",
          marginBottom: "0.25rem",
        }}
      >
        معاينة الجوال — Mobile Preview (iPhone 12 · 390×844)
      </h1>
      <p style={{ fontSize: "0.8rem", color: "#6b7280", marginBottom: "2.5rem" }}>
        All pages — grouped by section. Scroll horizontally within each row.
      </p>

      {GROUPS.map((group) => (
        <div
          key={group.ar}
          style={{ marginBottom: "3rem" }}
        >
          <SectionLabel
            icon={group.icon}
            ar={group.ar}
            en={group.en}
            color={group.color}
            bg={group.bg}
          />
          <PageRow pages={group.pages} />
        </div>
      ))}
    </div>
  );
}
