import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, Link } from "wouter";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { getUserSession, signOut, type UserSession } from "@/pages/sign-in-up";
import { useUserInitiativeContext } from "@/contexts/UserInitiativeContext";

interface NavItem {
  label: string;
  path: string;
  action: () => void;
  primary?: boolean;
}

interface NavbarProps {
  items?: NavItem[];
}

const STATUS_PAL: Record<string, { c: string; bg: string; b: string; label: string }> = {
  "مقترحة":      { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)",   label: "تم التقديم" },
  "قيد الدراسة": { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)",  label: "قيد الدراسة" },
  "مقبولة":      { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)",   label: "مقبولة" },
  "مرفوضة":      { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)", label: "مرفوضة" },
  "مؤجلة":       { c: "var(--k-fg-faint)", bg: "var(--k-bg-2)",        b: "var(--k-divider)",          label: "مؤجلة" },
};

export function Navbar({ items }: NavbarProps) {
  const [location, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState<UserSession | null>(null);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const { initiative } = useUserInitiativeContext();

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

  const defaultItems: NavItem[] = (items ?? [
    { label: "كتيب مرشد", path: "/guidebook", action: () => setLocation("/guidebook") },
    { label: "قدم الآن", path: "/apply", action: () => setLocation("/apply"), primary: true },
  ]).filter(item => !(item.path === "/apply" && (location === "/apply" || location.startsWith("/apply/"))));

  const handleItemClick = (action: () => void) => {
    setOpen(false);
    action();
  };

  const statusPal = initiative ? (STATUS_PAL[initiative.status] ?? null) : null;

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      dir="ltr"
      className="px-4 md:px-10"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        background: "var(--k-nav-bg)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderBottom: "1px solid var(--k-nav-border)",
        paddingTop: "0.85rem",
        paddingBottom: "0.85rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Left slot: Logo + ThemeToggle */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>
        <Link href="/" style={{ cursor: "pointer", display: "block", lineHeight: 0 }}>
          <img
            src="/logo-sid.png"
            alt="Student Initiative Department"
            style={{ height: 38, width: "auto", display: "block" }}
          />
        </Link>
        <ThemeToggle />
      </div>

      {/* Center slot: nav links */}
      <nav
        className="hidden md:flex"
        style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          alignItems: "center",
          gap: "2rem",
          direction: "rtl",
        }}
      >
        {defaultItems.map((item) => {
          const isActive = !item.primary && location === item.path;
          return (
            <button
              key={item.label}
              onClick={item.action}
              style={{
                background: item.primary ? "var(--k-teal-18)" : "none",
                border: item.primary ? "1px solid var(--k-teal-45)" : "none",
                borderRadius: item.primary ? "999px" : 0,
                padding: item.primary ? "0.38rem 1.1rem" : 0,
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.88rem",
                color: item.primary ? "var(--k-teal)" : isActive ? "var(--k-teal)" : "var(--k-fg-muted)",
                cursor: "pointer",
                transition: "color 150ms ease, opacity 150ms ease",
                fontWeight: item.primary ? 600 : isActive ? 600 : 400,
                whiteSpace: "nowrap",
                borderBottom: isActive ? "2px solid var(--k-teal)" : "2px solid transparent",
                paddingBottom: item.primary ? undefined : "2px",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--k-teal)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = item.primary ? "var(--k-teal)" : isActive ? "var(--k-teal)" : "var(--k-fg-muted)"; }}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Right slot */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>

        {/* Desktop auth area */}
        <div className="hidden md:flex" style={{ alignItems: "center" }}>
          {session ? (
            <div ref={dropRef} style={{ position: "relative" }}>
              {/* Trigger button */}
              <button
                onClick={() => setDropOpen(p => !p)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.65rem",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "0.2rem 0",
                  direction: "rtl",
                }}
              >
                {/* Avatar */}
                <div style={{
                  width: 36, height: 36,
                  borderRadius: "50%",
                  background: "var(--k-teal-18)",
                  border: "1.5px solid var(--k-teal-30)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontWeight: 800, fontSize: "0.9rem", color: "var(--k-teal)",
                }}>
                  {session.name.charAt(0).toUpperCase()}
                </div>
                {/* Name + status badge */}
                <div style={{ textAlign: "right" }}>
                  <div style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontWeight: 600, fontSize: "0.85rem",
                    color: "var(--k-fg)", lineHeight: 1.2, whiteSpace: "nowrap",
                  }}>{session.name}</div>
                  {statusPal ? (
                    <span style={{
                      display: "inline-block",
                      padding: "0.1rem 0.5rem",
                      background: statusPal.bg,
                      border: `1px solid ${statusPal.b}`,
                      borderRadius: "999px",
                      fontSize: "0.66rem", fontWeight: 700,
                      color: statusPal.c,
                      marginTop: "0.15rem",
                      lineHeight: 1.3,
                    }}>
                      {statusPal.label}
                    </span>
                  ) : (
                    <span style={{
                      display: "inline-block",
                      padding: "0.1rem 0.5rem",
                      background: "var(--k-bg-2)",
                      border: "1px solid var(--k-divider)",
                      borderRadius: "999px",
                      fontSize: "0.66rem", fontWeight: 600,
                      color: "var(--k-fg-faint)",
                      marginTop: "0.15rem",
                      lineHeight: 1.3,
                    }}>
                      لم يتم التقديم
                    </span>
                  )}
                </div>
              </button>

              {/* Dropdown */}
              <AnimatePresence>
                {dropOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    style={{
                      position: "absolute",
                      top: "calc(100% + 0.5rem)",
                      right: 0,
                      background: "var(--k-nav-bg)",
                      border: "1px solid var(--k-nav-border)",
                      borderRadius: "0.85rem",
                      padding: "0.4rem",
                      boxShadow: "0 8px 28px rgba(0,0,0,0.2)",
                      minWidth: 210,
                      backdropFilter: "blur(16px)",
                      WebkitBackdropFilter: "blur(16px)",
                      zIndex: 100,
                      direction: "rtl",
                    }}
                  >
                    {/* User header */}
                    <div style={{
                      padding: "0.75rem 0.85rem 0.65rem",
                      borderBottom: "1px solid var(--k-divider)",
                      marginBottom: "0.3rem",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: "50%",
                          background: "var(--k-teal-18)", border: "1px solid var(--k-teal-30)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontFamily: "'KFUPM Display', sans-serif",
                          fontWeight: 800, fontSize: "0.85rem", color: "var(--k-teal)", flexShrink: 0,
                        }}>
                          {session.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--k-fg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
                            {session.name}
                          </div>
                          <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
                            {session.email}
                          </div>
                        </div>
                      </div>

                      {/* Status row — always shown when signed in */}
                      <div style={{
                        marginTop: "0.55rem", display: "flex", alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.35rem 0.5rem",
                        background: statusPal ? statusPal.bg : "var(--k-bg-2)",
                        border: `1px solid ${statusPal ? statusPal.b : "var(--k-divider)"}`,
                        borderRadius: "0.45rem",
                      }}>
                        <span style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
                          حالة المبادرة
                        </span>
                        <span style={{ fontSize: "0.73rem", fontWeight: 700, color: statusPal ? statusPal.c : "var(--k-fg-faint)", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
                          {statusPal ? statusPal.label : "لم يتم التقديم"}
                        </span>
                      </div>
                    </div>

                    {/* Menu items */}
                    {[
                      { label: "الملف الشخصي", path: "/user/profile", icon: "👤" },
                      { label: "مبادرتي", path: "/user/initiative", icon: "🚀" },
                    ].map(({ label, path, icon }) => (
                      <button
                        key={path}
                        onClick={() => { setDropOpen(false); setLocation(path); }}
                        style={{
                          width: "100%", textAlign: "right",
                          padding: "0.5rem 0.8rem",
                          background: "none", border: "none", borderRadius: "0.5rem",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "0.84rem", color: "var(--k-fg-muted)",
                          cursor: "pointer",
                          display: "flex", alignItems: "center", gap: "0.5rem",
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.color = "var(--k-fg)"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "var(--k-fg-muted)"; }}
                      >
                        <span style={{ fontSize: "0.85rem" }}>{icon}</span>
                        {label}
                      </button>
                    ))}

                    {/* Divider */}
                    <div style={{ borderTop: "1px solid var(--k-divider)", margin: "0.3rem 0" }} />

                    {/* Sign out */}
                    <button
                      onClick={handleSignOut}
                      style={{
                        width: "100%", textAlign: "right",
                        padding: "0.5rem 0.8rem",
                        background: "none", border: "none", borderRadius: "0.5rem",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "0.84rem", color: "var(--k-fg-muted)",
                        cursor: "pointer",
                        display: "flex", alignItems: "center", gap: "0.5rem",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.color = "var(--k-c-orange)"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "var(--k-fg-muted)"; }}
                    >
                      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                        <path d="M5 2H3a1 1 0 00-1 1v8a1 1 0 001 1h2M9 10l3-3-3-3M12 7H5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      تسجيل الخروج
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={() => setLocation("/sign-in")}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                background: "none", border: "1px solid var(--k-border)",
                borderRadius: "999px", padding: "0.38rem 1.1rem",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.88rem", color: "var(--k-fg-muted)",
                cursor: "pointer", fontWeight: 500, whiteSpace: "nowrap",
                transition: "border-color 150ms ease, color 150ms ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--k-teal-45)"; e.currentTarget.style.color = "var(--k-teal)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--k-border)"; e.currentTarget.style.color = "var(--k-fg-muted)"; }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0 }}>
                <circle cx="7" cy="4.5" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
                <path d="M1.5 12.5c0-2.485 2.239-4.5 5-4.5s5 2.015 5 4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              تسجيل الدخول
            </button>
          )}
        </div>

        {/* Mobile: hamburger + sheet */}
        <div className="flex md:hidden" style={{ alignItems: "center", gap: "0.5rem" }}>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                aria-label="فتح القائمة"
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  padding: "0.4rem", borderRadius: "0.5rem", color: "var(--k-fg)",
                }}
              >
                {open ? <X size={22} /> : <Menu size={22} />}
              </button>
            </SheetTrigger>

            <SheetContent
              side="right"
              style={{
                background: "var(--k-nav-bg)", backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)", borderLeft: "1px solid var(--k-nav-border)",
                display: "flex", flexDirection: "column", paddingTop: "4rem", gap: "0.5rem",
              }}
            >
              <nav style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem", direction: "rtl" }}>

                {/* User info in mobile drawer */}
                {session && (
                  <div style={{
                    width: "100%", padding: "0.75rem 1rem",
                    background: "var(--k-teal-07)", borderRadius: "0.75rem",
                    marginBottom: "0.5rem", direction: "rtl",
                  }}>
                    <div style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)", marginBottom: "0.2rem" }}>
                      {session.name}
                    </div>
                    <span style={{
                      display: "inline-block", padding: "0.15rem 0.6rem",
                      background: statusPal ? statusPal.bg : "var(--k-bg-2)",
                      border: `1px solid ${statusPal ? statusPal.b : "var(--k-divider)"}`,
                      borderRadius: "999px", fontSize: "0.72rem", fontWeight: 700,
                      color: statusPal ? statusPal.c : "var(--k-fg-faint)",
                    }}>
                      {statusPal ? statusPal.label : "لم يتم التقديم"}
                    </span>
                  </div>
                )}

                {defaultItems.filter(item => !item.primary).map((item) => {
                  const isActive = location === item.path;
                  return (
                    <SheetClose asChild key={item.label}>
                      <button
                        onClick={() => handleItemClick(item.action)}
                        style={{
                          background: isActive ? "var(--k-teal-18)" : "none",
                          border: "none", width: "100%", textAlign: "right",
                          padding: "0.85rem 1rem",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "1.05rem",
                          color: isActive ? "var(--k-teal)" : "var(--k-fg-muted)",
                          cursor: "pointer", borderRadius: "0.5rem",
                          fontWeight: isActive ? 600 : 400,
                          transition: "background 150ms ease, color 150ms ease",
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "var(--k-teal-18)"; e.currentTarget.style.color = "var(--k-teal)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = isActive ? "var(--k-teal-18)" : "none"; e.currentTarget.style.color = isActive ? "var(--k-teal)" : "var(--k-fg-muted)"; }}
                      >
                        {item.label}
                      </button>
                    </SheetClose>
                  );
                })}

                {defaultItems.filter(item => item.primary).map((item) => (
                  <SheetClose asChild key={`drawer-${item.label}`}>
                    <button
                      onClick={() => handleItemClick(item.action)}
                      style={{
                        background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)",
                        borderRadius: "999px", width: "100%", textAlign: "center",
                        padding: "0.7rem 1.5rem",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "1rem", color: "var(--k-teal)",
                        cursor: "pointer", fontWeight: 600, marginTop: "0.5rem",
                      }}
                    >
                      {item.label}
                    </button>
                  </SheetClose>
                ))}

                {/* Auth buttons in drawer */}
                {session ? (
                  <>
                    <SheetClose asChild>
                      <button
                        onClick={() => handleItemClick(() => setLocation("/user/profile"))}
                        style={{
                          background: "none", border: "1px solid var(--k-border)",
                          borderRadius: "999px", width: "100%", textAlign: "center",
                          padding: "0.7rem 1.5rem",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "1rem", color: "var(--k-fg-muted)",
                          cursor: "pointer", fontWeight: 500, marginTop: "0.25rem",
                        }}
                      >
                        👤 الملف الشخصي
                      </button>
                    </SheetClose>
                    <SheetClose asChild>
                      <button
                        onClick={() => handleItemClick(() => setLocation("/user/initiative"))}
                        style={{
                          background: "none", border: "1px solid var(--k-border)",
                          borderRadius: "999px", width: "100%", textAlign: "center",
                          padding: "0.7rem 1.5rem",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "1rem", color: "var(--k-fg-muted)",
                          cursor: "pointer", fontWeight: 500, marginTop: "0.25rem",
                        }}
                      >
                        🚀 مبادرتي
                      </button>
                    </SheetClose>
                    <SheetClose asChild>
                      <button
                        onClick={() => handleItemClick(handleSignOut)}
                        style={{
                          background: "none", border: "1px solid var(--k-border)",
                          borderRadius: "999px", width: "100%", textAlign: "center",
                          padding: "0.7rem 1.5rem",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "1rem", color: "var(--k-c-orange)",
                          cursor: "pointer", fontWeight: 500, marginTop: "0.25rem",
                        }}
                      >
                        تسجيل الخروج
                      </button>
                    </SheetClose>
                  </>
                ) : (
                  <SheetClose asChild>
                    <button
                      onClick={() => handleItemClick(() => setLocation("/sign-in"))}
                      style={{
                        background: "none", border: "1px solid var(--k-border)",
                        borderRadius: "999px", width: "100%", textAlign: "center",
                        padding: "0.7rem 1.5rem",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        fontSize: "1rem", color: "var(--k-fg-muted)",
                        cursor: "pointer", fontWeight: 500, marginTop: "0.25rem",
                      }}
                    >
                      تسجيل الدخول
                    </button>
                  </SheetClose>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
