import React, { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { getUserSession, type UserSession } from "@/pages/sign-in-up";
import { fetchUserById, fetchSlugForInitiative, fetchMyDashboards, type ApiUser } from "@/lib/api";
import { useUserInitiativeContext } from "@/contexts/UserInitiativeContext";
import { useLanguage } from "@/lib/i18n";


type InitiativeEntry =
  | { kind: "own"; name: string; dashboardSlug: string | null; setupComplete: boolean; dashboardLoading: boolean; dashboardError: "session" | "other" | null }
  | { kind: "shared"; name: string; slug: string; role: string };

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

  const cardStyle: React.CSSProperties = {
    background: "var(--k-bg-card, var(--k-bg-2))",
    border: "1px solid var(--k-border)",
    borderRadius: "1rem",
    padding: "1.5rem",
  };

  const isOwnAccepted = initiative?.status === "مقبولة";

  const sharedOnlyDashboards = memberDashboards.filter(
    d => !isOwnAccepted || d.initiativeName !== initiative?.name
  );

  const initiativesLoading = initLoading || memberDashboardsLoading;

  const combinedEntries: InitiativeEntry[] = [];

  if (isOwnAccepted && initiative) {
    combinedEntries.push({
      kind: "own",
      name: initiative.name,
      dashboardSlug,
      setupComplete: dashboardSetupComplete,
      dashboardLoading,
      dashboardError,
    });
  }

  for (const d of sharedOnlyDashboards) {
    combinedEntries.push({
      kind: "shared",
      name: d.initiativeName,
      slug: d.slug,
      role: d.role,
    });
  }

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

        {/* Profile info card */}
        <div style={{ ...cardStyle, marginBottom: "1.5rem" }}>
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

        {/* Unified My Initiatives section */}
        <div style={{ marginBottom: "1.5rem" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em", color: "var(--k-fg-muted)", textTransform: "uppercase", marginBottom: "0.75rem" }}>
            مباداراتي / My Initiatives
          </div>

          {initiativesLoading ? (
            <div style={{ ...cardStyle, color: "var(--k-fg-faint)", fontSize: "0.84rem" }}>
              {t("user.loading")}
            </div>
          ) : combinedEntries.length === 0 ? (
            <div style={{ ...cardStyle, color: "var(--k-fg-faint)", fontSize: "0.88rem", textAlign: "center", padding: "2rem 1.5rem" }}>
              لا توجد مبادرات حالياً / You have no initiatives running yet
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              {combinedEntries.map((entry, i) => {
                if (entry.kind === "own") {
                  return (
                    <div
                      key={`own-${i}`}
                      style={{
                        ...cardStyle,
                        borderColor: "var(--k-teal-45)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "1rem",
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {entry.name}
                        </div>
                        <span style={{
                          display: "inline-block",
                          padding: "0.2rem 0.7rem",
                          background: "var(--k-teal-18)",
                          border: "1.5px solid var(--k-teal-45)",
                          borderRadius: "999px",
                          fontSize: "0.74rem",
                          fontWeight: 700,
                          color: "var(--k-teal)",
                          width: "fit-content",
                        }}>
                          مبادرتي / My Initiative
                        </span>
                      </div>

                      {entry.dashboardLoading ? (
                        <div style={{ color: "var(--k-fg-faint)", fontSize: "0.84rem", flexShrink: 0 }}>{t("user.loading")}</div>
                      ) : entry.dashboardError ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "flex-end" }}>
                          <div style={{
                            padding: "0.4rem 0.75rem",
                            background: "var(--k-c-amber-bg)",
                            border: "1px solid var(--k-c-amber-border)",
                            borderRadius: "0.5rem",
                            fontSize: "0.78rem",
                            color: "var(--k-c-amber)",
                            maxWidth: 220,
                            textAlign: "center",
                          }}>
                            {entry.dashboardError === "session"
                              ? "انتهت جلستك — يرجى تسجيل الدخول مجدداً / Session expired"
                              : "تعذّر تحميل لوحة القيادة / Failed to load dashboard"}
                          </div>
                          {entry.dashboardError === "session" && (
                            <button
                              onClick={() => setLocation("/sign-in?returnTo=/user")}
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
                              تسجيل الدخول / Sign in
                            </button>
                          )}
                        </div>
                      ) : (
                        <button
                          onClick={() => entry.dashboardSlug && setLocation(`/dashboard/${entry.dashboardSlug}`)}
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
                          {entry.setupComplete ? "فتح اللوحة / Open Dashboard" : "إعداد اللوحة / Set up Dashboard"}
                        </button>
                      )}
                    </div>
                  );
                }

                const roleLabel = entry.role === "leader" ? "قائد / Leader" : "عضو / Member";
                return (
                  <div
                    key={`shared-${entry.slug}`}
                    style={{
                      ...cardStyle,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "1rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {entry.name}
                      </div>
                      <span style={{
                        display: "inline-block",
                        padding: "0.2rem 0.7rem",
                        background: "var(--k-bg-2)",
                        border: "1px solid var(--k-border)",
                        borderRadius: "999px",
                        fontSize: "0.74rem",
                        fontWeight: 700,
                        color: "var(--k-fg-muted)",
                        width: "fit-content",
                      }}>
                        {roleLabel}
                      </span>
                    </div>
                    <button
                      onClick={() => setLocation(`/dashboard/${entry.slug}`)}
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
          )}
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
