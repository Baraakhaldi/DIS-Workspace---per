import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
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

interface NavItem {
  label: string;
  path: string;
  action: () => void;
  primary?: boolean;
}

interface NavbarProps {
  items?: NavItem[];
}

export function Navbar({ items }: NavbarProps) {
  const [location, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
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

  const defaultItems: NavItem[] = (items ?? [
    { label: "كتيب مرشد", path: "/guidebook", action: () => setLocation("/guidebook") },
    { label: "قدم الآن", path: "/apply", action: () => setLocation("/apply"), primary: true },
  ]).filter(item => !(item.path === "/apply" && (location === "/apply" || location.startsWith("/apply/"))));

  const handleItemClick = (action: () => void) => {
    setOpen(false);
    action();
  };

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

      {/* Center slot: nav links — absolutely centered, desktop only */}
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

      {/* Right slot: auth (desktop) + mobile menu */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>

        {/* Desktop auth area — hidden on mobile */}
        <div className="hidden md:flex" style={{ alignItems: "center" }}>
          {/* Auth area: user info OR sign-in button */}
          {session ? (
            <div ref={dropRef} style={{ position: "relative" }}>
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
                {/* Avatar circle */}
                <div style={{
                  width: 36, height: 36,
                  borderRadius: "50%",
                  background: "var(--k-teal-18)",
                  border: "1.5px solid var(--k-teal-30)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontWeight: 800,
                  fontSize: "0.9rem",
                  color: "var(--k-teal)",
                }}>
                  {session.name.charAt(0).toUpperCase()}
                </div>
                {/* Name + position */}
                <div style={{ textAlign: "right" }}>
                  <div style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                    color: "var(--k-fg)",
                    lineHeight: 1.2,
                    whiteSpace: "nowrap",
                  }}>{session.name}</div>
                  <div style={{
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.72rem",
                    color: session.position ? "var(--k-teal)" : "var(--k-fg-faint)",
                    lineHeight: 1.2,
                    marginTop: "0.1rem",
                    whiteSpace: "nowrap",
                  }}>
                    {session.position ?? "لا يوجد منصب"}
                  </div>
                </div>
              </button>

              {/* Dropdown */}
              {dropOpen && (
                <div style={{
                  position: "absolute",
                  top: "calc(100% + 0.5rem)",
                  right: 0,
                  background: "var(--k-nav-bg)",
                  border: "1px solid var(--k-nav-border)",
                  borderRadius: "0.75rem",
                  padding: "0.4rem",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
                  minWidth: 140,
                  backdropFilter: "blur(16px)",
                  WebkitBackdropFilter: "blur(16px)",
                  zIndex: 100,
                  direction: "rtl",
                }}>
                  <button
                    onClick={handleSignOut}
                    style={{
                      width: "100%",
                      textAlign: "right",
                      padding: "0.55rem 0.8rem",
                      background: "none",
                      border: "none",
                      borderRadius: "0.5rem",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.85rem",
                      color: "var(--k-fg-muted)",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.color = "var(--k-c-orange)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "var(--k-fg-muted)"; }}
                  >
                    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                      <path d="M5 2H3a1 1 0 00-1 1v8a1 1 0 001 1h2M9 10l3-3-3-3M12 7H5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    تسجيل الخروج
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => setLocation("/sign-in")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                background: "none",
                border: "1px solid var(--k-border)",
                borderRadius: "999px",
                padding: "0.38rem 1.1rem",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.88rem",
                color: "var(--k-fg-muted)",
                cursor: "pointer",
                fontWeight: 500,
                whiteSpace: "nowrap",
                transition: "border-color 150ms ease, color 150ms ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--k-teal-45)";
                e.currentTarget.style.color = "var(--k-teal)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--k-border)";
                e.currentTarget.style.color = "var(--k-fg-muted)";
              }}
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
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0.4rem",
                  borderRadius: "0.5rem",
                  color: "var(--k-fg)",
                }}
              >
                {open ? <X size={22} /> : <Menu size={22} />}
              </button>
            </SheetTrigger>

            <SheetContent
              side="right"
              style={{
                background: "var(--k-nav-bg)",
                backdropFilter: "blur(24px)",
                WebkitBackdropFilter: "blur(24px)",
                borderLeft: "1px solid var(--k-nav-border)",
                display: "flex",
                flexDirection: "column",
                paddingTop: "4rem",
                gap: "0.5rem",
              }}
            >
              <nav
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: "0.25rem",
                  direction: "rtl",
                }}
              >
                {defaultItems
                  .filter((item) => !item.primary)
                  .map((item) => {
                    const isActive = location === item.path;
                    return (
                      <SheetClose asChild key={item.label}>
                        <button
                          onClick={() => handleItemClick(item.action)}
                          style={{
                            background: isActive ? "var(--k-teal-18)" : "none",
                            border: "none",
                            width: "100%",
                            textAlign: "right",
                            padding: "0.85rem 1rem",
                            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                            fontSize: "1.05rem",
                            color: isActive ? "var(--k-teal)" : "var(--k-fg-muted)",
                            cursor: "pointer",
                            borderRadius: "0.5rem",
                            fontWeight: isActive ? 600 : 400,
                            transition: "background 150ms ease, color 150ms ease",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = "var(--k-teal-18)";
                            e.currentTarget.style.color = "var(--k-teal)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = isActive ? "var(--k-teal-18)" : "none";
                            e.currentTarget.style.color = isActive ? "var(--k-teal)" : "var(--k-fg-muted)";
                          }}
                        >
                          {item.label}
                        </button>
                      </SheetClose>
                    );
                  })}

                {/* Primary CTA in drawer */}
                {defaultItems
                  .filter((item) => item.primary)
                  .map((item) => (
                    <SheetClose asChild key={`drawer-${item.label}`}>
                      <button
                        onClick={() => handleItemClick(item.action)}
                        style={{
                          background: "var(--k-teal-18)",
                          border: "1px solid var(--k-teal-45)",
                          borderRadius: "999px",
                          width: "100%",
                          textAlign: "center",
                          padding: "0.7rem 1.5rem",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          fontSize: "1rem",
                          color: "var(--k-teal)",
                          cursor: "pointer",
                          fontWeight: 600,
                          marginTop: "0.5rem",
                        }}
                      >
                        {item.label}
                      </button>
                    </SheetClose>
                  ))}

                {/* Sign-in in drawer */}
                <SheetClose asChild>
                  <button
                    onClick={() => handleItemClick(() => setLocation("/sign-in"))}
                    style={{
                      background: "none",
                      border: "1px solid var(--k-border)",
                      borderRadius: "999px",
                      width: "100%",
                      textAlign: "center",
                      padding: "0.7rem 1.5rem",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "1rem",
                      color: "var(--k-fg-muted)",
                      cursor: "pointer",
                      fontWeight: 500,
                      marginTop: "0.25rem",
                    }}
                  >
                    تسجيل الدخول
                  </button>
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.header>
  );
}
