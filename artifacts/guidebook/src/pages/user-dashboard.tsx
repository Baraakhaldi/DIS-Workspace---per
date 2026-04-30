import React, { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { getUserSession, type UserSession } from "@/pages/sign-in-up";
import { fetchUserById, fetchSlugForInitiative, fetchMyDashboards, type ApiUser } from "@/lib/api";
import { useUserInitiativeContext } from "@/contexts/UserInitiativeContext";
import { useLanguage } from "@/lib/i18n";

const STATUS_KEYS: Record<string, string> = {
  "مقترحة":      "status.proposed",
  "قيد الدراسة": "status.underReview",
  "مقبولة":      "status.accepted",
  "مرفوضة":      "status.rejected",
  "مؤجلة":       "status.deferred",
};

const STATUS_PAL: Record<string, { c: string; bg: string; b: string }> = {
  "مقترحة":      { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  "قيد الدراسة": { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  "مقبولة":      { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  "مرفوضة":      { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  "مؤجلة":       { c: "var(--k-fg-faint)", bg: "var(--k-bg-2)",        b: "var(--k-divider)"          },
};

export default function UserDashboardPage() {
  const [, setLocation] = useLocation();
  const [session, setSession] = useState<UserSession | null>(null);
  const [user, setUser] = useState<ApiUser | null>(null);
  const { initiative, loading: initLoading } = useUserInitiativeContext();
  const { t, dir } = useLanguage();

  const [dashboardSlug, setDashboardSlug] = useState<string | null>(null);
  const [dashboardSetupComplete, setDashboardSetupComplete] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<"session" | "other" | null>(null);

  const [memberDashboards, setMemberDashboards] = useState<Array<{ slug: string; initiativeName: string; role: string }>>([]);
  const [memberDashboardsLoading, setMemberDashboardsLoading] = useState(false);

  useEffect(() => {
    const s = getUserSession();
    setSession(s);
    if (s?.id) {
      fetchUserById(s.id).then(setUser).catch(() => {});
    }
    setMemberDashboardsLoading(true);
    fetchMyDashboards()
      .then(setMemberDashboards)
      .catch(() => setMemberDashboards([]))
      .finally(() => setMemberDashboardsLoading(false));
  }, []);

  useEffect(() => {
    if (initiative && initiative.status === "مقبولة" && initiative.id) {
      setDashboardLoading(true);
      setDashboardError(null);
      fetchSlugForInitiative(initiative.id)
        .then(({ slug, setupComplete }) => {
          setDashboardSlug(slug);
          setDashboardSetupComplete(setupComplete);
        })
        .catch((e: unknown) => {
          const msg = e instanceof Error ? e.message : "";
          setDashboardError(msg.includes("401") || msg.includes("Unauthorized") ? "session" : "other");
        })
        .finally(() => setDashboardLoading(false));
    }
  }, [initiative]);

  const pal = initiative ? (STATUS_PAL[initiative.status] ?? null) : null;
  const statusLabel = initiative ? t(STATUS_KEYS[initiative.status] ?? "status.proposed") : null;

  const filteredMemberDashboards = memberDashboards.filter(
    d => d.initiativeName !== initiative?.name
  );

  const cardStyle: React.CSSProperties = {
    background: "var(--k-bg-card, var(--k-bg-2))",
    border: "1px solid var(--k-border)",
    borderRadius: "1rem",
    padding: "1.5rem",
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column", overflowX: "hidden" }}>
      <Navbar />
      <div style={{ flex: 1, maxWidth: 760, width: "100%", margin: "0 auto", padding: "2.5rem 1rem 5rem", direction: dir }}>

        {/* Greeting */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{
            width: 60, height: 60, borderRadius: "50%",
            background: "var(--k-teal-18)", border: "1.5px solid var(--k-teal-30)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.3rem", color: "var(--k-teal)", flexShrink: 0,
          }}>
            {session?.name?.charAt(0).toUpperCase() ?? "?"}
          </div>
          <div>
            <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
              {t("user.welcome")}، {session?.name?.split(" ")[0] ?? ""}
            </h1>
            <p style={{ fontSize: "0.84rem", color: "var(--k-fg-muted)", margin: "0.2rem 0 0" }}>
              {session?.email}
            </p>
          </div>
        </div>

        {/* Workspace card — only for accepted initiatives */}
        {initiative?.status === "مقبولة" && (
          <div style={{ ...cardStyle, marginBottom: "1.5rem", borderColor: "var(--k-teal-45)" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              مساحة العمل / Workspace
            </div>
            {dashboardLoading ? (
              <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem" }}>{t("user.loading")}</div>
            ) : dashboardError ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--k-fg)" }}>{initiative.name}</div>
                <div style={{
                  padding: "0.55rem 0.85rem",
                  background: "var(--k-c-amber-bg)",
                  border: "1px solid var(--k-c-amber-border)",
                  borderRadius: "0.5rem",
                  fontSize: "0.82rem",
                  color: "var(--k-c-amber)",
                }}>
                  {dashboardError === "session"
                    ? "انتهت جلستك — يرجى تسجيل الدخول مجدداً / Session expired, please sign in again"
                    : "تعذّر تحميل لوحة القيادة — حاول مجدداً / Failed to load dashboard"}
                </div>
                <button
                  onClick={() => setLocation("/sign-in?returnTo=/user")}
                  style={{
                    padding: "0.55rem 1.35rem",
                    background: "var(--k-teal)",
                    border: "none",
                    borderRadius: "999px",
                    color: "#fff",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    width: "fit-content",
                  }}
                >
                  تسجيل الدخول / Sign in
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--k-fg)" }}>{initiative.name}</div>
                <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)" }}>
                  {dashboardSetupComplete ? "لوحة التحكم جاهزة" : "إعداد لوحة التحكم مطلوب"}
                </div>
                <button
                  onClick={() => dashboardSlug && setLocation(`/dashboard/${dashboardSlug}`)}
                  style={{
                    padding: "0.55rem 1.35rem",
                    background: "var(--k-teal)",
                    border: "none",
                    borderRadius: "999px",
                    color: "#fff",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    width: "fit-content",
                  }}
                >
                  {dashboardSetupComplete ? "فتح لوحة القيادة / Open Dashboard" : "إعداد اللوحة / Set up Dashboard"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Member dashboards section */}
        {memberDashboardsLoading ? (
          <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem", marginBottom: "1.5rem" }}>
            {t("user.loading")}
          </div>
        ) : filteredMemberDashboards.length > 0 ? (
          <div style={{ marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--k-fg-muted)", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              لوحات قيادة مشتركة / Shared Dashboards
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {filteredMemberDashboards.map(d => {
                const roleLabel = d.role === "leader" ? "قائد / Leader" : "عضو / Member";
                return (
                  <div
                    key={d.slug}
                    style={{
                      ...cardStyle,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "1rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem", flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {d.initiativeName}
                      </div>
                      <span style={{
                        display: "inline-block",
                        padding: "0.2rem 0.7rem",
                        background: "var(--k-teal-18)",
                        border: "1px solid var(--k-teal-30)",
                        borderRadius: "999px",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        color: "var(--k-teal)",
                        width: "fit-content",
                      }}>
                        {roleLabel}
                      </span>
                    </div>
                    <button
                      onClick={() => setLocation(`/dashboard/${d.slug}`)}
                      style={{
                        padding: "0.5rem 1.25rem",
                        background: "var(--k-teal)",
                        border: "none",
                        borderRadius: "999px",
                        color: "#fff",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "0.84rem",
                        fontWeight: 700,
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      فتح اللوحة / Open Dashboard
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Cards grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>

          {/* Profile info card */}
          <div style={cardStyle}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              {t("user.myData")}
            </div>
            {user ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {[
                  { labelKey: "user.name", val: `${user.firstName} ${user.lastName}`.trim() },
                  { labelKey: "user.gender", val: user.gender === "male" ? t("user.male") : user.gender === "female" ? t("user.female") : "—" },
                  { labelKey: "user.major", val: user.major || "—" },
                  { labelKey: "user.gradYear", val: user.graduationYear || "—" },
                ].map(({ labelKey, val }) => (
                  <div key={labelKey} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.84rem" }}>
                    <span style={{ color: "var(--k-fg-muted)" }}>{t(labelKey)}</span>
                    <span style={{ color: "var(--k-fg)", fontWeight: 500 }}>{val}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem" }}>{t("user.loading")}</div>
            )}
          </div>

          {/* Initiative status card */}
          <div style={cardStyle}>
            <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.75rem" }}>
              {t("user.initiativeStatus")}
            </div>
            {initLoading ? (
              <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem" }}>{t("user.loading")}</div>
            ) : initiative && pal ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--k-fg)" }}>{initiative.name}</div>
                <span style={{
                  display: "inline-block", padding: "0.3rem 0.9rem",
                  background: pal.bg, border: `1px solid ${pal.b}`,
                  borderRadius: "999px", fontSize: "0.78rem", fontWeight: 700,
                  color: pal.c, width: "fit-content",
                }}>
                  {statusLabel}
                </span>
                <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", lineHeight: 1.5 }}>
                  {initiative.description?.substring(0, 100)}{initiative.description?.length > 100 ? "…" : ""}
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem" }}>{t("user.noInitiative")}</div>
                <button
                  onClick={() => setLocation("/apply")}
                  style={{
                    padding: "0.5rem 1.25rem", background: "var(--k-teal-18)",
                    border: "1px solid var(--k-teal-45)", borderRadius: "999px",
                    color: "var(--k-teal)", fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.84rem", fontWeight: 600, cursor: "pointer", width: "fit-content",
                  }}
                >
                  {t("user.submitNow")}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick action buttons */}
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          {[
            { labelKey: "nav.profile", path: "/user/profile", icon: "👤" },
            { labelKey: "nav.initiative", path: "/user/initiative", icon: "🚀" },
          ].map(({ labelKey, path, icon }) => (
            <button
              key={path}
              onClick={() => setLocation(path)}
              style={{
                display: "flex", alignItems: "center", gap: "0.5rem",
                padding: "0.65rem 1.5rem",
                background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
                borderRadius: "999px",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.9rem", fontWeight: 600, color: "var(--k-fg)",
                cursor: "pointer", transition: "border-color 150ms, color 150ms",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--k-teal-45)"; e.currentTarget.style.color = "var(--k-teal)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--k-border)"; e.currentTarget.style.color = "var(--k-fg)"; }}
            >
              <span>{icon}</span>
              {t(labelKey)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
