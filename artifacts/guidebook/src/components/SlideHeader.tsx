import React, { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import {
  getUserSession,
  signOut,
  getDisplayName,
  getDisplayInitial,
  resolveAvatarUrl,
  type UserSession,
} from "@/pages/sign-in-up";
import { useLanguage } from "@/lib/i18n";

interface SlideHeaderProps {
  title?: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
}

export function SlideHeader({ title, subtitle, backHref = "/", backLabel }: SlideHeaderProps) {
  const { t, dir } = useLanguage();
  const [, setLocation] = useLocation();
  const [session, setSession] = useState<UserSession | null>(null);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSession(getUserSession());
    const onStorage = () => setSession(getUserSession());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    }
    if (dropOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [dropOpen]);

  function handleSignOut() {
    signOut();
    setSession(null);
    setDropOpen(false);
    setLocation("/");
  }

  const avatarUrl = session ? resolveAvatarUrl(session.avatarUrl) : null;
  const displayName = session ? getDisplayName(session) : "";
  const initial = session ? getDisplayInitial(session) : "";

  return (
    <header
      dir={dir}
      style={{
        height: 56,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 1.25rem",
        borderBottom: "1px solid var(--k-border)",
        background: "var(--k-bg)",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        position: "relative",
        zIndex: 10,
      }}
    >
      {/* Left side: back button + title */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", minWidth: 0 }}>
        <button
          onClick={() => setLocation(backHref)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            background: "none",
            border: "1px solid var(--k-border)",
            borderRadius: "0.6rem",
            padding: "0.32rem 0.75rem",
            fontSize: "0.82rem",
            fontWeight: 600,
            color: "var(--k-fg-muted)",
            cursor: "pointer",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            transition: "border-color 0.15s ease, color 0.15s ease",
            flexShrink: 0,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = "var(--k-teal-45)";
            e.currentTarget.style.color = "var(--k-teal)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = "var(--k-border)";
            e.currentTarget.style.color = "var(--k-fg-muted)";
          }}
        >
          {dir === "rtl" ? (
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {backLabel ?? t("nav.home")}
        </button>

        {title && (
          <>
            <div style={{ width: 1, height: 20, background: "var(--k-border)", flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{
                fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
                fontWeight: 700,
                fontSize: "0.92rem",
                color: "var(--k-fg)",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                {title}
              </div>
              {subtitle && (
                <div style={{
                  fontSize: "0.7rem",
                  color: "var(--k-fg-faint)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}>
                  {subtitle}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Right side: toggles + user */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
        <ThemeToggle />
        <LanguageToggle />

        {session ? (
          <div ref={dropRef} style={{ position: "relative" }}>
            <button
              onClick={() => setDropOpen(v => !v)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.45rem",
                background: dropOpen ? "var(--k-teal-10)" : "var(--k-bg-card-alt)",
                border: "1px solid",
                borderColor: dropOpen ? "var(--k-teal-45)" : "var(--k-border)",
                borderRadius: "999px",
                padding: "0.25rem 0.65rem 0.25rem 0.25rem",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={e => {
                if (!dropOpen) {
                  e.currentTarget.style.borderColor = "var(--k-teal-45)";
                  e.currentTarget.style.background = "var(--k-teal-10)";
                }
              }}
              onMouseLeave={e => {
                if (!dropOpen) {
                  e.currentTarget.style.borderColor = "var(--k-border)";
                  e.currentTarget.style.background = "var(--k-bg-card-alt)";
                }
              }}
            >
              {/* Avatar */}
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  style={{
                    width: 26, height: 26, borderRadius: "50%",
                    objectFit: "cover", flexShrink: 0,
                  }}
                />
              ) : (
                <div style={{
                  width: 26, height: 26, borderRadius: "50%",
                  background: "var(--k-teal-20)",
                  border: "1.5px solid var(--k-teal-45)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.72rem", fontWeight: 700, color: "var(--k-teal)",
                  flexShrink: 0,
                }}>
                  {initial}
                </div>
              )}
              <span style={{
                fontSize: "0.82rem",
                fontWeight: 600,
                color: "var(--k-fg-82)",
                maxWidth: 100,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}>
                {displayName.split(" ")[0]}
              </span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
                style={{ transform: dropOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s ease", color: "var(--k-fg-faint)" }}>
                <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {dropOpen && (
              <div style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                [dir === "rtl" ? "left" : "right"]: 0,
                minWidth: 180,
                background: "var(--k-bg-2)",
                border: "1px solid var(--k-border)",
                borderRadius: "0.85rem",
                boxShadow: "0 8px 32px rgba(0,0,0,0.28)",
                padding: "0.45rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.2rem",
                zIndex: 100,
              }}>
                <div style={{
                  padding: "0.55rem 0.85rem 0.65rem",
                  borderBottom: "1px solid var(--k-divider)",
                  marginBottom: "0.2rem",
                }}>
                  <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-fg)" }}>{displayName}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.1rem" }}>{session.email}</div>
                </div>

                <button
                  onClick={() => { setDropOpen(false); setLocation("/user/profile"); }}
                  style={{
                    background: "none", border: "none", width: "100%",
                    textAlign: dir === "rtl" ? "right" : "left",
                    padding: "0.5rem 0.85rem", borderRadius: "0.55rem",
                    fontSize: "0.84rem", color: "var(--k-fg-muted)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.color = "var(--k-fg)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "var(--k-fg-muted)"; }}
                >
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="4.5" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
                    <path d="M1.5 12.5c0-2.485 2.239-4.5 5-4.5s5 2.015 5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                  {t("nav.profile")}
                </button>

                <button
                  onClick={() => { setDropOpen(false); setLocation("/user/initiative"); }}
                  style={{
                    background: "none", border: "none", width: "100%",
                    textAlign: dir === "rtl" ? "right" : "left",
                    padding: "0.5rem 0.85rem", borderRadius: "0.55rem",
                    fontSize: "0.84rem", color: "var(--k-fg-muted)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.color = "var(--k-fg)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "var(--k-fg-muted)"; }}
                >
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                    <rect x="1" y="3" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
                    <path d="M5 3V2a2 2 0 014 0v1" stroke="currentColor" strokeWidth="1.4"/>
                  </svg>
                  {t("nav.initiative")}
                </button>

                <div style={{ height: 1, background: "var(--k-divider)", margin: "0.2rem 0" }} />

                <button
                  onClick={handleSignOut}
                  style={{
                    background: "none", border: "none", width: "100%",
                    textAlign: dir === "rtl" ? "right" : "left",
                    padding: "0.5rem 0.85rem", borderRadius: "0.55rem",
                    fontSize: "0.84rem", color: "var(--k-fg-muted)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    cursor: "pointer", display: "flex", alignItems: "center", gap: "0.5rem",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.color = "var(--k-c-orange)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "var(--k-fg-muted)"; }}
                >
                  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                    <path d="M5 2H3a1 1 0 00-1 1v8a1 1 0 001 1h2M9 10l3-3-3-3M12 7H5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  {t("nav.signOut")}
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setLocation("/sign-in")}
            style={{
              display: "flex", alignItems: "center", gap: "0.4rem",
              background: "none", border: "1px solid var(--k-border)",
              borderRadius: "999px", padding: "0.32rem 1rem",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.82rem", color: "var(--k-fg-muted)",
              cursor: "pointer", fontWeight: 500,
              transition: "border-color 0.15s ease, color 0.15s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--k-teal-45)"; e.currentTarget.style.color = "var(--k-teal)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--k-border)"; e.currentTarget.style.color = "var(--k-fg-muted)"; }}
          >
            {t("nav.signIn")}
          </button>
        )}
      </div>
    </header>
  );
}
