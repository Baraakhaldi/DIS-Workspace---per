import React, { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { fetchDashboardBySlug, setupInitiativeDashboard, getAdminRole, type ApiInitiativeDashboard } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { getUserSession, getDisplayName, getDisplayInitial, resolveAvatarUrl, type UserSession } from "@/pages/sign-in-up";
import OverviewSection from "./initiative-dashboard/overview";
import TracksSection from "./initiative-dashboard/tracks";
import TimelineSection from "./initiative-dashboard/timeline";
import FinanceSection from "./initiative-dashboard/finance";
import TeamSection from "./initiative-dashboard/team";
import LogsSection from "./initiative-dashboard/logs";
import ChatSection from "./initiative-dashboard/chat";
import ResourcesSection from "./initiative-dashboard/resources";

const INITIATIVE_TYPES = [
  { key: "conference",  ar: "مؤتمر",      en: "Conference" },
  { key: "forum",       ar: "ملتقى",      en: "Forum" },
  { key: "competition", ar: "مسابقة",     en: "Competition" },
  { key: "exhibition",  ar: "معرض",       en: "Exhibition" },
  { key: "campaign",    ar: "حملة",       en: "Campaign" },
  { key: "other",       ar: "أخرى",       en: "Other" },
];

const TRACKS = [
  { key: "marketing",            ar: "التسويق",              en: "Marketing" },
  { key: "operations",           ar: "العمليات",             en: "Operations" },
  { key: "logistics",            ar: "اللوجستيات",           en: "Logistics" },
  { key: "finance",              ar: "المالية",              en: "Finance" },
  { key: "public_relations",     ar: "العلاقات العامة",      en: "Public Relations" },
  { key: "tech",                 ar: "التقنية",              en: "Tech" },
  { key: "event_design",         ar: "تصميم الفعاليات",      en: "Event Design" },
  { key: "sponsorship",          ar: "الرعاية",              en: "Sponsorship" },
  { key: "ticketing",            ar: "التذاكر",              en: "Ticketing" },
  { key: "volunteer_management", ar: "إدارة المتطوعين",      en: "Volunteer Management" },
  { key: "media",                ar: "الإعلام",              en: "Media" },
  { key: "content",              ar: "المحتوى",              en: "Content" },
  { key: "partnerships",         ar: "الشراكات",             en: "Partnerships" },
  { key: "other",                ar: "أخرى",                 en: "Other" },
];

const BASE_NAV_LINKS = [
  { key: "overview",  ar: "نظرة عامة",   en: "Overview",  path: "" },
  { key: "timeline",  ar: "الجدول الزمني", en: "Timeline", path: "/timeline" },
  { key: "tracks",    ar: "المسارات",     en: "Tracks",    path: "/tracks" },
  { key: "finance",   ar: "المالية",      en: "Finance",   path: "/finance" },
  { key: "team",      ar: "الفريق",       en: "Team",      path: "/team" },
  { key: "logs",      ar: "السجلات",      en: "Logs",      path: "/logs" },
  { key: "chat",      ar: "المحادثة",     en: "Chat",      path: "/chat" },
  { key: "resources", ar: "المكتبة",      en: "Resources", path: "/resources" },
];

const ADMIN_NAV_LINK = { key: "admin", ar: "قسم الإدارة", en: "Admin Section", path: "/admin" };

export default function InitiativeDashboardPage() {
  const [, params] = useRoute<{ slug: string }>("/dashboard/:slug");
  const slug = params?.slug ?? "";
  const [, setLocation] = useLocation();
  const { dir, lang } = useLanguage();

  const isAdmin = ["admin", "super_admin"].includes(getAdminRole());
  const navLinks = isAdmin ? [...BASE_NAV_LINKS, ADMIN_NAV_LINK] : BASE_NAV_LINKS;

  const [userSession, setUserSession] = useState<UserSession | null>(() => getUserSession());

  useEffect(() => {
    const onStorage = () => setUserSession(getUserSession());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const [dashboard, setDashboard] = useState<ApiInitiativeDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<"forbidden" | "not_found" | null>(null);
  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [wizardType, setWizardType] = useState("");
  const [wizardTracks, setWizardTracks] = useState<string[]>([]);
  const [wizardSubmitting, setWizardSubmitting] = useState(false);
  const [wizardError, setWizardError] = useState("");

  useEffect(() => {
    if (!slug) return;
    fetchDashboardBySlug(slug)
      .then(d => {
        setDashboard(d);
        setLoading(false);
      })
      .catch((e: Error) => {
        const msg = e.message;
        if (msg.includes("Forbidden") || msg.includes("403")) setError("forbidden");
        else setError("not_found");
        setLoading(false);
      });
  }, [slug]);

  async function handleWizardSubmit() {
    if (!wizardType) { setWizardError("يرجى اختيار نوع المبادرة"); return; }
    if (wizardTracks.length === 0) { setWizardError("يرجى اختيار مسار واحد على الأقل"); return; }
    if (!dashboard) return;
    setWizardSubmitting(true);
    setWizardError("");
    try {
      const updated = await setupInitiativeDashboard({ initiativeId: dashboard.initiativeId, type: wizardType, tracks: wizardTracks });
      setDashboard({ ...dashboard, ...updated });
    } catch (e: unknown) {
      setWizardError(e instanceof Error ? e.message : "حدث خطأ ما");
    } finally {
      setWizardSubmitting(false);
    }
  }

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    border: "none",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--k-bg)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "1rem" }}>
          جاري التحميل…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1.5rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
        <div style={{ fontSize: "3rem" }}>🔒</div>
        <h1 style={{ color: "var(--k-fg)", fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.5rem", margin: 0 }}>
          {error === "forbidden" ? "غير مصرح لك بالدخول" : "الصفحة غير موجودة"}
        </h1>
        <p style={{ color: "var(--k-fg-muted)", fontSize: "0.9rem", margin: 0 }}>
          {error === "forbidden" ? "You are not authorized to access this dashboard" : "Dashboard not found"}
        </p>
        <button onClick={() => setLocation("/user")} style={{ ...btnBase, padding: "0.65rem 1.5rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.9rem" }}>
          العودة للوحة المستخدم
        </button>
      </div>
    );
  }

  if (!dashboard?.setupComplete) {
    return (
      <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem 1rem" }}>
        <div style={{ width: "100%", maxWidth: 680, background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1.5rem", padding: "clamp(1.5rem, 5vw, 2.5rem)", display: "flex", flexDirection: "column", gap: "2rem" }}>
          <div>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.5rem" }}>
              إعداد لوحة القيادة
            </div>
            <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.6rem", color: "var(--k-fg)", margin: 0 }}>
              {dashboard?.initiativeName ?? "مبادرتك"}
            </h1>
            <p style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem", margin: "0.5rem 0 0" }}>
              أجب على سؤالين لإطلاق مساحة العمل الخاصة بمبادرتك
            </p>
          </div>

          <div>
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.75rem" }}>
              ١. ما نوع المبادرة؟
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "0.65rem" }}>
              {INITIATIVE_TYPES.map(t => (
                <button
                  key={t.key}
                  onClick={() => setWizardType(t.key)}
                  style={{
                    ...btnBase,
                    padding: "0.75rem 1rem",
                    background: wizardType === t.key ? "var(--k-teal-18)" : "var(--k-bg)",
                    border: `1.5px solid ${wizardType === t.key ? "var(--k-teal)" : "var(--k-border)"}`,
                    color: wizardType === t.key ? "var(--k-teal)" : "var(--k-fg)",
                    fontSize: "0.88rem",
                    textAlign: "center" as const,
                  }}
                >
                  <div>{t.ar}</div>
                  <div style={{ fontSize: "0.72rem", color: wizardType === t.key ? "var(--k-teal)" : "var(--k-fg-faint)", marginTop: "0.2rem" }}>{t.en}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.75rem" }}>
              ٢. ما المسارات التي ستفعّلها في مبادرتك؟ (اختر واحدًا أو أكثر)
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {TRACKS.map(tr => {
                const selected = wizardTracks.includes(tr.key);
                return (
                  <button
                    key={tr.key}
                    onClick={() => setWizardTracks(prev => selected ? prev.filter(k => k !== tr.key) : [...prev, tr.key])}
                    style={{
                      ...btnBase,
                      padding: "0.45rem 0.9rem",
                      background: selected ? "var(--k-teal-18)" : "var(--k-bg)",
                      border: `1.5px solid ${selected ? "var(--k-teal)" : "var(--k-border)"}`,
                      color: selected ? "var(--k-teal)" : "var(--k-fg)",
                      fontSize: "0.82rem",
                      borderRadius: "999px",
                    }}
                  >
                    {tr.ar}
                  </button>
                );
              })}
            </div>
          </div>

          {wizardError && (
            <div style={{ padding: "0.65rem 0.9rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.5rem", color: "var(--k-c-orange)", fontSize: "0.84rem" }}>
              {wizardError}
            </div>
          )}

          <button
            onClick={handleWizardSubmit}
            disabled={wizardSubmitting}
            style={{
              ...btnBase,
              padding: "0.85rem",
              background: wizardSubmitting ? "rgba(26,171,181,0.45)" : "var(--k-teal)",
              color: "#fff",
              fontSize: "1rem",
              opacity: wizardSubmitting ? 0.7 : 1,
            }}
          >
            {wizardSubmitting ? "جاري الإطلاق…" : "إطلاق لوحة التحكم / Launch Dashboard"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      <header dir="ltr" style={{
        background: "var(--k-nav-bg)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderBottom: "1px solid var(--k-nav-border)",
        padding: "0.7rem 1.25rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}>
        {/* Left: theme + language */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", flexShrink: 0 }}>
          <ThemeToggle />
          <LanguageToggle />
        </div>

        {/* Center: initiative name — absolutely centered */}
        <span style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          fontFamily: "'KFUPM Display', sans-serif",
          fontWeight: 800,
          fontSize: "0.95rem",
          color: "var(--k-fg)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          maxWidth: "40%",
          pointerEvents: "none",
        }}>
          {dashboard.initiativeName}
        </span>

        {/* Right: avatar + burger */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
          {/* Avatar — users go to /user, admins go to /admin/dashboard/initiatives */}
          {isAdmin ? (
            <button
              onClick={() => setLocation("/admin/dashboard/initiatives")}
              title={lang === "ar" ? "لوحة الإدارة" : "Admin Panel"}
              style={{ ...btnBase, background: "none", border: "none", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <div style={{
                width: 36, height: 36, borderRadius: "50%",
                background: "var(--k-c-amber-bg)",
                border: "1.5px solid var(--k-c-amber-border)",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 1.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM3.5 13c0-2.485 2.015-4.5 4.5-4.5s4.5 2.015 4.5 4.5" stroke="var(--k-c-amber)" strokeWidth="1.4" strokeLinecap="round"/>
                  <circle cx="13" cy="4" r="2" fill="var(--k-c-amber)"/>
                </svg>
              </div>
            </button>
          ) : userSession ? (() => {
            const imgSrc = resolveAvatarUrl(userSession.avatarUrl);
            return (
              <button
                onClick={() => setLocation("/user")}
                title={getDisplayName(userSession)}
                style={{ ...btnBase, background: "none", border: "none", padding: "0.2rem 0", display: "flex", alignItems: "center", gap: "0.55rem" }}
              >
                <div style={{ textAlign: "right" }}>
                  <div style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontWeight: 600, fontSize: "0.82rem",
                    color: "var(--k-fg)", lineHeight: 1.2, whiteSpace: "nowrap",
                  }}>
                    {getDisplayName(userSession)}
                  </div>
                  {userSession.position && (
                    <div style={{
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.68rem",
                      color: "var(--k-teal)",
                      fontWeight: 500, lineHeight: 1.3, whiteSpace: "nowrap",
                      marginTop: "0.1rem",
                    }}>
                      {userSession.position}
                    </div>
                  )}
                </div>
                {imgSrc ? (
                  <img src={imgSrc} alt={getDisplayName(userSession)}
                    style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", flexShrink: 0, border: "1.5px solid var(--k-teal-30)" }} />
                ) : (
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: "var(--k-teal-18)",
                    border: "1.5px solid var(--k-teal-30)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                    fontFamily: "'KFUPM Display', sans-serif",
                    fontWeight: 800, fontSize: "0.9rem", color: "var(--k-teal)",
                  }}>
                    {getDisplayInitial(userSession)}
                  </div>
                )}
              </button>
            );
          })() : null}

          {/* Burger — toggles sidebar */}
          <button
            onClick={() => setSidebarOpen(o => !o)}
            style={{ ...btnBase, background: "none", border: "none", padding: "0.4rem", color: "var(--k-fg-muted)", display: "flex", alignItems: "center" }}
            aria-label="Toggle menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1 }}>
        <aside style={{
          width: sidebarOpen ? 220 : 0,
          overflow: "hidden",
          transition: "width 0.22s ease",
          background: "var(--k-bg-2)",
          borderInlineEnd: sidebarOpen ? "1px solid var(--k-divider)" : "none",
          display: "flex",
          flexDirection: "column",
          gap: 0,
          flexShrink: 0,
        }}>
          <div style={{ padding: "1rem 0.75rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            {navLinks.map(link => (
              <button
                key={link.key}
                onClick={() => { setActiveSection(link.key); setSidebarOpen(false); }}
                style={{
                  ...btnBase,
                  padding: "0.65rem 1rem",
                  background: activeSection === link.key ? "var(--k-teal-18)" : "transparent",
                  border: "none",
                  borderRadius: "0.5rem",
                  color: activeSection === link.key ? "var(--k-teal)" : (link.key === "admin" ? "var(--k-c-amber)" : "var(--k-fg-muted)"),
                  fontSize: "0.88rem",
                  textAlign: dir === "rtl" ? "right" : "left",
                  width: "100%",
                  whiteSpace: "nowrap",
                }}
              >
                {lang === "ar" ? link.ar : link.en}
              </button>
            ))}
          </div>
        </aside>

        <div style={{ flex: 1, padding: "2rem 1.5rem", maxWidth: 900, margin: "0 auto", width: "100%" }}>
          {!sidebarOpen && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.5rem" }}>
              {navLinks.map(link => (
                <button
                  key={link.key}
                  onClick={() => setActiveSection(link.key)}
                  style={{
                    ...btnBase,
                    padding: "0.4rem 1rem",
                    background: activeSection === link.key
                      ? (link.key === "admin" ? "var(--k-c-amber-bg)" : "var(--k-teal-18)")
                      : "var(--k-bg-2)",
                    border: `1px solid ${activeSection === link.key
                      ? (link.key === "admin" ? "var(--k-c-amber-border)" : "var(--k-teal)")
                      : (link.key === "admin" ? "var(--k-c-amber-border)" : "var(--k-border)")}`,
                    color: activeSection === link.key
                      ? (link.key === "admin" ? "var(--k-c-amber)" : "var(--k-teal)")
                      : (link.key === "admin" ? "var(--k-c-amber)" : "var(--k-fg-muted)"),
                    fontSize: "0.82rem",
                    borderRadius: "999px",
                    fontWeight: link.key === "admin" ? 700 : undefined,
                  }}
                >
                  {lang === "ar" ? link.ar : link.en}
                </button>
              ))}
            </div>
          )}

          {activeSection === "overview" && (
            <OverviewSection
              dashboard={dashboard}
              onGoToTracks={() => setActiveSection("tracks")}
              onGoToTimeline={() => setActiveSection("timeline")}
              onAddMember={() => setActiveSection("team")}
              isAdmin={isAdmin}
            />
          )}

          {activeSection === "tracks" && (
            <TracksSection
              dashboard={dashboard}
              userRole={isAdmin ? "leader" : (dashboard.userRole ?? (dashboard.tracks.length > 0 ? "leader" : "member"))}
            />
          )}

          {activeSection === "timeline" && (
            <TimelineSection
              dashboard={dashboard}
              userRole={isAdmin ? "leader" : (dashboard.userRole ?? "member")}
              isAdmin={isAdmin}
            />
          )}

          {activeSection === "finance" && (
            <FinanceSection
              dashboard={dashboard}
              userRole={isAdmin ? "leader" : (dashboard.userRole ?? "member")}
            />
          )}

          {activeSection === "team" && (
            <TeamSection
              dashboard={dashboard}
              userRole={isAdmin ? "leader" : (dashboard.userRole ?? "member")}
            />
          )}

          {activeSection === "logs" && (
            <LogsSection
              dashboard={dashboard}
              userRole={isAdmin ? "leader" : (dashboard.userRole ?? "member")}
            />
          )}

          {activeSection === "chat" && (
            <ChatSection
              dashboard={dashboard}
              userRole={isAdmin ? "admin" : (dashboard.userRole ?? "member")}
            />
          )}

          {activeSection === "resources" && (
            <ResourcesSection
              dashboard={dashboard}
              isAdmin={isAdmin}
            />
          )}

          {activeSection === "admin" && isAdmin && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{
                background: "linear-gradient(135deg, var(--k-bg-2) 0%, rgba(245,158,11,0.06) 100%)",
                border: "1px solid var(--k-c-amber-border)",
                borderRadius: "1rem",
                padding: "2rem 1.5rem",
              }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--k-c-amber)", marginBottom: "0.5rem" }}>
                  {lang === "ar" ? "حصري للمشرفين" : "Admin Only"}
                </div>
                <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "var(--k-fg)", margin: "0 0 0.5rem" }}>
                  {lang === "ar" ? "قسم الإدارة" : "Admin Section"}
                </h2>
                <p style={{ color: "var(--k-fg-muted)", fontSize: "0.9rem", margin: "0 0 1.5rem", lineHeight: 1.6 }}>
                  {lang === "ar"
                    ? "هذا القسم مخصص للمشرفين فقط وسيحتوي على أدوات الإدارة والإشراف على هذه المبادرة."
                    : "This section is reserved for admins and will contain management and supervision tools for this initiative."}
                </p>
                <div style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.6rem 1.2rem",
                  background: "var(--k-c-amber-bg)",
                  border: "1px solid var(--k-c-amber-border)",
                  borderRadius: "0.65rem",
                  fontSize: "0.84rem",
                  color: "var(--k-c-amber)",
                  fontWeight: 600,
                }}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M8 5v4M8 11v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  {lang === "ar" ? "يتم بناء هذا القسم / This section is coming soon" : "This section is coming soon / يتم بناء هذا القسم"}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
