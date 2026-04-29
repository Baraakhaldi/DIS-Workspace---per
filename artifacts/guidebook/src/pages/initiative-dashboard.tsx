import React, { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { fetchDashboardBySlug, setupInitiativeDashboard, type ApiInitiativeDashboard } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";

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

const NAV_LINKS = [
  { key: "overview",  ar: "نظرة عامة",   en: "Overview",  path: "" },
  { key: "timeline",  ar: "الجدول الزمني", en: "Timeline", path: "/timeline" },
  { key: "tracks",    ar: "المسارات",     en: "Tracks",    path: "/tracks" },
  { key: "finance",   ar: "المالية",      en: "Finance",   path: "/finance" },
  { key: "team",      ar: "الفريق",       en: "Team",      path: "/team" },
  { key: "logs",      ar: "السجلات",      en: "Logs",      path: "/logs" },
];

export default function InitiativeDashboardPage() {
  const [, params] = useRoute<{ slug: string }>("/dashboard/:slug");
  const slug = params?.slug ?? "";
  const [, setLocation] = useLocation();
  const { dir } = useLanguage();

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

  const tracks = dashboard.tracks;
  const typeLabel = INITIATIVE_TYPES.find(t => t.key === dashboard.type);

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      <header style={{ background: "var(--k-bg-2)", borderBottom: "1px solid var(--k-divider)", padding: "0.75rem 1.5rem", display: "flex", alignItems: "center", gap: "1rem", position: "sticky", top: 0, zIndex: 50 }}>
        <button
          onClick={() => setSidebarOpen(o => !o)}
          style={{ ...btnBase, background: "none", border: "none", padding: "0.4rem", color: "var(--k-fg-muted)", display: "flex", alignItems: "center" }}
          aria-label="Toggle menu"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
          </svg>
        </button>
        <span style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1rem", color: "var(--k-fg)", flex: 1 }}>
          {dashboard.initiativeName}
        </span>
        <button onClick={() => setLocation("/user")} style={{ ...btnBase, background: "none", border: "none", padding: "0.4rem 0.8rem", color: "var(--k-fg-muted)", fontSize: "0.82rem" }}>
          ← الرئيسية
        </button>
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
            {NAV_LINKS.map(link => (
              <button
                key={link.key}
                onClick={() => { setActiveSection(link.key); setSidebarOpen(false); }}
                style={{
                  ...btnBase,
                  padding: "0.65rem 1rem",
                  background: activeSection === link.key ? "var(--k-teal-18)" : "transparent",
                  border: "none",
                  borderRadius: "0.5rem",
                  color: activeSection === link.key ? "var(--k-teal)" : "var(--k-fg-muted)",
                  fontSize: "0.88rem",
                  textAlign: dir === "rtl" ? "right" : "left",
                  width: "100%",
                  whiteSpace: "nowrap",
                }}
              >
                {link.ar}
              </button>
            ))}
          </div>
        </aside>

        <div style={{ flex: 1, padding: "2rem 1.5rem", maxWidth: 900, margin: "0 auto", width: "100%" }}>
          {!sidebarOpen && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "1.5rem" }}>
              {NAV_LINKS.map(link => (
                <button
                  key={link.key}
                  onClick={() => setActiveSection(link.key)}
                  style={{
                    ...btnBase,
                    padding: "0.4rem 1rem",
                    background: activeSection === link.key ? "var(--k-teal-18)" : "var(--k-bg-2)",
                    border: `1px solid ${activeSection === link.key ? "var(--k-teal)" : "var(--k-border)"}`,
                    color: activeSection === link.key ? "var(--k-teal)" : "var(--k-fg-muted)",
                    fontSize: "0.82rem",
                    borderRadius: "999px",
                  }}
                >
                  {link.ar}
                </button>
              ))}
            </div>
          )}

          {activeSection === "overview" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div>
                <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.4rem" }}>
                  نظرة عامة
                </div>
                <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.5rem", color: "var(--k-fg)", margin: 0 }}>
                  {dashboard.initiativeName}
                </h2>
                {typeLabel && (
                  <span style={{ display: "inline-block", marginTop: "0.5rem", padding: "0.3rem 0.9rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", borderRadius: "999px", color: "var(--k-teal)", fontSize: "0.78rem", fontWeight: 700 }}>
                    {typeLabel.ar} — {typeLabel.en}
                  </span>
                )}
              </div>

              <div>
                <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg-muted)", marginBottom: "0.75rem" }}>المسارات المفعّلة</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {tracks.map(tk => {
                    const track = TRACKS.find(t => t.key === tk);
                    return (
                      <span key={tk} style={{ padding: "0.35rem 0.85rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)", borderRadius: "999px", color: "var(--k-fg)", fontSize: "0.82rem" }}>
                        {track ? track.ar : tk}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeSection !== "overview" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 300, gap: "1rem" }}>
              <div style={{ fontSize: "2.5rem", opacity: 0.4 }}>🚧</div>
              <div style={{ color: "var(--k-fg-muted)", fontSize: "1rem", fontWeight: 600 }}>
                {NAV_LINKS.find(l => l.key === activeSection)?.ar} — قريبًا
              </div>
              <div style={{ color: "var(--k-fg-faint)", fontSize: "0.82rem" }}>Coming soon</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
