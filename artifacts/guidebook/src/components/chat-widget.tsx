import { useState, useEffect, useRef, useCallback, type ReactNode } from "react";
import { MessageSquare, Send, X, Minus, Bot, ArrowLeft, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { getUserToken, getAdminToken } from "@/lib/api";
import { getUserSession } from "@/pages/sign-in-up";
import { useLanguage } from "@/lib/i18n";

interface Message {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: number;
  streaming?: boolean;
}

interface ConvListItem {
  id: number;
  title: string;
  language: string;
  createdAt: string;
  updatedAt: string;
  dashboardSlug: string | null;
  lastMessage: { role: string; content: string } | null;
}

type View = "list" | "lang-pick" | "chat";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function renderMarkdown(raw: string): ReactNode {
  const text = raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
  const lines = text.split("\n");
  const nodes: ReactNode[] = [];
  let key = 0;

  const inline = (s: string): ReactNode => {
    const parts = s.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((p, i) =>
      p.startsWith("**") && p.endsWith("**")
        ? <strong key={i}>{p.slice(2, -2)}</strong>
        : p
    );
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();

    if (!t) {
      nodes.push(<div key={key++} style={{ height: "10px" }} />);
      i++;
      continue;
    }
    if (t === "---") {
      nodes.push(<hr key={key++} style={{ border: "none", borderTop: "1px solid hsl(var(--border))", margin: "6px 0" }} />);
      i++;
      continue;
    }
    if (t.startsWith("## ")) {
      nodes.push(<div key={key++} style={{ fontWeight: 700, fontSize: "14px", marginTop: "12px", marginBottom: "6px" }}>{inline(t.slice(3))}</div>);
      i++;
      continue;
    }
    if (t.startsWith("### ")) {
      nodes.push(<div key={key++} style={{ fontWeight: 600, fontSize: "13px", marginTop: "8px", marginBottom: "4px" }}>{inline(t.slice(4))}</div>);
      i++;
      continue;
    }
    if (t.startsWith("- ") || t.startsWith("* ")) {
      const items: ReactNode[] = [];
      while (i < lines.length && (lines[i].trim().startsWith("- ") || lines[i].trim().startsWith("* "))) {
        items.push(<li key={i} style={{ marginBottom: "5px" }}>{inline(lines[i].trim().slice(2))}</li>);
        i++;
      }
      nodes.push(<ul key={key++} style={{ margin: "4px 0 8px 0", paddingInlineStart: "18px", listStyle: "disc" }}>{items}</ul>);
      continue;
    }
    nodes.push(<div key={key++} style={{ marginBottom: "3px" }}>{inline(line)}</div>);
    i++;
  }
  return <>{nodes}</>;
}

function authHeaders(): Record<string, string> {
  const h: Record<string, string> = {};
  const u = getUserToken();
  if (u) h["x-user-token"] = u;
  const a = getAdminToken();
  if (a) h["x-admin-token"] = a;
  return h;
}

function formatChatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterdayStart = new Date(todayStart.getTime() - 86400000);
  const weekAgo = new Date(todayStart.getTime() - 6 * 86400000);

  if (d >= todayStart) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (d >= yesterdayStart) return "Yesterday";
  if (d >= weekAgo) {
    return d.toLocaleDateString([], { weekday: "short" });
  }
  return d.toLocaleDateString([], { day: "2-digit", month: "2-digit", year: "2-digit" });
}

async function fetchConvList(): Promise<ConvListItem[]> {
  const res = await fetch(`${BASE}/api/chat/conversations`, {
    headers: { ...authHeaders() },
  });
  if (!res.ok) return [];
  return res.json() as Promise<ConvListItem[]>;
}

async function createConversation(dashboardSlug: string | null, language: string): Promise<number> {
  const res = await fetch(`${BASE}/api/chat/conversations`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({ dashboardSlug, language }),
  });
  if (res.status === 401) throw new Error("session_expired");
  if (!res.ok) throw new Error("Failed to create conversation");
  const data = await res.json() as { id: number };
  return data.id;
}

async function loadHistory(conversationId: number): Promise<Message[]> {
  const res = await fetch(`${BASE}/api/chat/conversations/${conversationId}`, {
    headers: { ...authHeaders() },
  });
  if (!res.ok) return [];
  const data = await res.json() as { messages: Array<{ role: string; content: string; createdAt: string }> };
  return (data.messages ?? []).map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
    timestamp: new Date(m.createdAt).getTime(),
  }));
}

export function ChatWidget() {
  const [location] = useLocation();
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [view, setView] = useState<View>("list");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chatLang, setChatLang] = useState<"ar" | "en">("ar");
  const [loading, setLoading] = useState(false);
  const [convId, setConvId] = useState<number | null>(null);
  const [convList, setConvList] = useState<ConvListItem[]>([]);
  const [convListLoading, setConvListLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const appIsRTL = lang === "ar";
  const isRTL = chatLang === "ar";

  const dashboardSlug = (() => {
    const m = location.match(/^\/dashboard\/([^/]+)/);
    return m ? m[1] : null;
  })();

  const isDashboardPage = !!dashboardSlug;
  const session = getUserSession();
  const isLoggedIn = !!session || !!getAdminToken();
  const shouldShow = isDashboardPage && isLoggedIn;

  const userName = session ? `${session.firstName ?? ""} ${session.lastName ?? ""}`.trim() : null;

  const loadConvList = useCallback(async () => {
    setConvListLoading(true);
    try {
      const list = await fetchConvList();
      setConvList(list);
    } catch {
      setConvList([]);
    } finally {
      setConvListLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && view === "list") {
      loadConvList();
    }
  }, [open, view, loadConvList]);

  // Scroll to latest message whenever messages change during streaming
  useEffect(() => {
    if (open && view === "chat" && !minimized) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, minimized, view]);

  // Focus the input only once when entering the chat view (not on every message update)
  useEffect(() => {
    if (!open || view !== "chat" || minimized) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 100);
    return () => clearTimeout(timer);
  }, [open, view, minimized]);

  const openConversation = async (item: ConvListItem) => {
    setChatLoading(true);
    setChatError(null);
    setMessages([]);
    setConvId(item.id);
    setChatLang(item.language === "en" ? "en" : "ar");
    setView("chat");
    try {
      const history = await loadHistory(item.id);
      setMessages(history);
    } catch {
      setChatError("Could not load messages. Please try again.");
    } finally {
      setChatLoading(false);
    }
  };

  const startNewChat = async (selectedLang: "ar" | "en") => {
    setChatLoading(true);
    setChatError(null);
    setMessages([]);
    setConvId(null);
    setChatLang(selectedLang);
    setView("chat");
    try {
      const id = await createConversation(dashboardSlug, selectedLang);
      setConvId(id);
    } catch (err) {
      const isExpired = err instanceof Error && err.message === "session_expired";
      setChatError(
        isExpired
          ? (selectedLang === "ar" ? "انتهت جلستك. يرجى تسجيل الدخول مجدداً." : "Your session has expired. Please sign in again.")
          : (selectedLang === "ar" ? "تعذّر الاتصال. يرجى المحاولة لاحقاً." : "Could not connect. Please try again later.")
      );
    } finally {
      setChatLoading(false);
    }
  };

  const goBackToList = () => {
    abortRef.current?.abort();
    setView("list");
    setMessages([]);
    setConvId(null);
    setChatError(null);
    loadConvList();
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading || !convId) return;

    setInput("");
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }
    setMessages((prev) => [...prev, { role: "user", content: text, timestamp: Date.now() }]);

    const placeholderTs = Date.now();
    setMessages((prev) => [...prev, { role: "assistant", content: "", timestamp: placeholderTs, streaming: true }]);
    setLoading(true);

    abortRef.current = new AbortController();

    try {
      const res = await fetch(`${BASE}/api/chat/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ content: text, language: chatLang }),
        signal: abortRef.current.signal,
      });

      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const obj = JSON.parse(line.slice(6)) as { content?: string; done?: boolean; error?: string };
            if (obj.content) {
              full += obj.content;
              setMessages((prev) =>
                prev.map((m) =>
                  m.timestamp === placeholderTs ? { ...m, content: full } : m
                )
              );
            }
            if (obj.done || obj.error) break;
          } catch {}
        }
      }
      setMessages((prev) =>
        prev.map((m) => (m.timestamp === placeholderTs ? { ...m, streaming: false } : m))
      );
      setTimeout(() => inputRef.current?.focus(), 50);
    } catch (err: unknown) {
      if ((err as Error).name !== "AbortError") {
        setMessages((prev) =>
          prev.map((m) =>
            m.timestamp === placeholderTs
              ? { ...m, content: chatLang === "ar" ? "حدث خطأ. يرجى المحاولة مجدداً." : "Something went wrong. Please try again.", streaming: false }
              : m
          )
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  if (!shouldShow) return null;

  const primaryBg = "hsl(var(--primary))";
  const primaryFg = "hsl(var(--primary-foreground))";
  const panelStyle: React.CSSProperties = {
    position: "fixed",
    bottom: "24px",
    right: appIsRTL ? "auto" : "24px",
    left: appIsRTL ? "24px" : "auto",
    zIndex: 9999,
    width: "390px",
    maxWidth: "calc(100vw - 32px)",
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 16px 48px rgba(0,0,0,0.22)",
    display: "flex",
    flexDirection: "column",
    fontFamily: "inherit",
    background: "hsl(var(--background))",
  };

  const headerBtn = (onClick: () => void, children: ReactNode, title?: string): ReactNode => (
    <button onClick={onClick} title={title} style={{ background: "rgba(255,255,255,0.18)", border: "none", color: primaryFg, cursor: "pointer", padding: "6px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {children}
    </button>
  );

  return (
    <>
      {/* Floating open button */}
      <button
        onClick={() => { setOpen(true); setMinimized(false); }}
        style={{
          position: "fixed",
          bottom: "24px",
          right: appIsRTL ? "auto" : "24px",
          left: appIsRTL ? "24px" : "auto",
          zIndex: 9999,
          display: open ? "none" : "flex",
          alignItems: "center",
          gap: "8px",
          height: "52px",
          padding: "0 20px",
          borderRadius: "9999px",
          backgroundColor: primaryBg,
          color: primaryFg,
          fontWeight: 600,
          fontSize: "14px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.22)",
          cursor: "pointer",
          border: "none",
          fontFamily: "inherit",
        }}
      >
        <Bot size={18} />
        {lang === "ar" ? "مساعد المبادرة" : "AI Assistant"}
      </button>

      {open && (
        <div style={panelStyle}>

          {/* ── LIST VIEW ── */}
          {view === "list" && (
            <div style={{ display: "flex", flexDirection: "column", direction: appIsRTL ? "rtl" : "ltr" }}>
              {/* Header */}
              <div style={{ background: primaryBg, color: primaryFg, padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <MessageSquare size={16} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "14px" }}>{lang === "ar" ? "المحادثات" : "AI Chats"}</div>
                    {userName && <div style={{ fontSize: "11px", opacity: 0.8 }}>{userName}</div>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  {headerBtn(() => setMinimized((m) => !m), <Minus size={15} />)}
                  {headerBtn(() => setOpen(false), <X size={15} />)}
                </div>
              </div>

              {/* New Chat button */}
              <button
                onClick={() => setView("lang-pick")}
                style={{
                  margin: "12px 14px 4px",
                  padding: "10px 16px",
                  background: primaryBg,
                  color: primaryFg,
                  border: "none",
                  borderRadius: "10px",
                  fontWeight: 700,
                  fontSize: "13.5px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontFamily: "inherit",
                  justifyContent: "center",
                }}
              >
                <Plus size={16} />
                {lang === "ar" ? "محادثة جديدة" : "New Chat"}
              </button>

              {/* Conversation list */}
              {!minimized && (
                <div style={{ overflowY: "auto", maxHeight: "420px", minHeight: "200px" }}>
                  {convListLoading && (
                    <div style={{ textAlign: "center", color: "hsl(var(--muted-foreground))", fontSize: "13px", padding: "32px 0" }}>
                      {lang === "ar" ? "جاري التحميل..." : "Loading..."}
                    </div>
                  )}
                  {!convListLoading && convList.length === 0 && (
                    <div style={{ textAlign: "center", color: "hsl(var(--muted-foreground))", fontSize: "13px", padding: "40px 20px", lineHeight: 1.7 }}>
                      {lang === "ar"
                        ? "لا توجد محادثات سابقة.\nابدأ محادثة جديدة ↑"
                        : "No previous chats yet.\nStart a new one ↑"}
                    </div>
                  )}
                  {!convListLoading && convList.map((conv) => (
                    <button
                      key={conv.id}
                      onClick={() => openConversation(conv)}
                      style={{
                        width: "100%",
                        padding: "12px 16px",
                        background: "none",
                        border: "none",
                        borderBottom: "1px solid hsl(var(--border))",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "12px",
                        textAlign: appIsRTL ? "right" : "left",
                        fontFamily: "inherit",
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "hsl(var(--muted))")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
                    >
                      {/* Avatar circle */}
                      <div style={{
                        width: "42px", height: "42px", borderRadius: "50%", flexShrink: 0,
                        background: primaryBg, color: primaryFg,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "16px", fontWeight: 700,
                      }}>
                        <Bot size={18} />
                      </div>
                      {/* Text content */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                          <span style={{ fontWeight: 600, fontSize: "13.5px", color: "hsl(var(--foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                            {conv.title}
                          </span>
                          <span style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", whiteSpace: "nowrap", flexShrink: 0 }}>
                            {formatChatDate(conv.updatedAt)}
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "3px" }}>
                          <span style={{
                            fontSize: "10px", padding: "1px 6px", borderRadius: "9999px",
                            background: "hsl(var(--muted))", color: "hsl(var(--muted-foreground))",
                            fontWeight: 600, flexShrink: 0,
                          }}>
                            {conv.language === "en" ? "EN" : "AR"}
                          </span>
                          {conv.lastMessage ? (
                            <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {conv.lastMessage.role === "user" ? "✓ " : ""}{conv.lastMessage.content.replace(/<think>[\s\S]*?<\/think>/g, "").slice(0, 55)}
                            </span>
                          ) : (
                            <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))", fontStyle: "italic" }}>
                              {lang === "ar" ? "لا توجد رسائل" : "No messages yet"}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── LANG PICK VIEW ── */}
          {view === "lang-pick" && (
            <div style={{ display: "flex", flexDirection: "column", direction: appIsRTL ? "rtl" : "ltr" }}>
              {/* Header */}
              <div style={{ background: primaryBg, color: primaryFg, padding: "14px 16px", display: "flex", alignItems: "center", gap: "10px" }}>
                {headerBtn(
                  () => setView("list"),
                  <ArrowLeft size={16} style={{ transform: appIsRTL ? "scaleX(-1)" : "none" }} />
                )}
                <div style={{ fontWeight: 700, fontSize: "14px" }}>
                  {lang === "ar" ? "لغة المحادثة" : "Chat Language"}
                </div>
              </div>

              {/* Language options */}
              <div style={{ padding: "28px 20px 32px", display: "flex", flexDirection: "column", gap: "14px" }}>
                <p style={{ fontSize: "13.5px", color: "hsl(var(--muted-foreground))", textAlign: "center", marginBottom: "8px" }}>
                  {lang === "ar"
                    ? "اختر لغة المحادثة — لا يمكن تغييرها لاحقاً"
                    : "Choose a language — it cannot be changed later"}
                </p>
                <button
                  onClick={() => startNewChat("ar")}
                  style={{
                    padding: "16px",
                    borderRadius: "12px",
                    border: "2px solid hsl(var(--border))",
                    background: "hsl(var(--card))",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "border-color 0.15s, background 0.15s",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "4px",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = primaryBg; e.currentTarget.style.background = "hsl(var(--muted))"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "hsl(var(--border))"; e.currentTarget.style.background = "hsl(var(--card))"; }}
                >
                  <span style={{ fontSize: "22px" }}>🇸🇦</span>
                  <span style={{ fontWeight: 700, fontSize: "15px", color: "hsl(var(--foreground))" }}>العربية</span>
                  <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>Arabic</span>
                </button>
                <button
                  onClick={() => startNewChat("en")}
                  style={{
                    padding: "16px",
                    borderRadius: "12px",
                    border: "2px solid hsl(var(--border))",
                    background: "hsl(var(--card))",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "border-color 0.15s, background 0.15s",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "4px",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = primaryBg; e.currentTarget.style.background = "hsl(var(--muted))"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "hsl(var(--border))"; e.currentTarget.style.background = "hsl(var(--card))"; }}
                >
                  <span style={{ fontSize: "22px" }}>🇬🇧</span>
                  <span style={{ fontWeight: 700, fontSize: "15px", color: "hsl(var(--foreground))" }}>English</span>
                  <span style={{ fontSize: "12px", color: "hsl(var(--muted-foreground))" }}>الإنجليزية</span>
                </button>
              </div>
            </div>
          )}

          {/* ── CHAT VIEW ── */}
          {view === "chat" && (
            <div style={{ display: "flex", flexDirection: "column", direction: isRTL ? "rtl" : "ltr" }}>
              {/* Header */}
              <div style={{ background: primaryBg, color: primaryFg, padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {headerBtn(goBackToList, <ArrowLeft size={16} style={{ transform: isRTL ? "scaleX(-1)" : "none" }} />, isRTL ? "العودة" : "Back")}
                  <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Bot size={16} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "13.5px" }}>
                      {isRTL ? "مساعد المبادرة الذكي" : "Initiative AI Assistant"}
                    </div>
                    <div style={{ fontSize: "10.5px", opacity: 0.8 }}>
                      {isRTL ? "اسألني أي سؤال عن المنصة" : "Ask me anything about the platform"}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  {headerBtn(() => setMinimized((m) => !m), <Minus size={15} />)}
                  {headerBtn(() => setOpen(false), <X size={15} />)}
                </div>
              </div>

              {!minimized && (
                <>
                  {/* Messages */}
                  <div style={{
                    background: "hsl(var(--background))",
                    flex: 1, overflowY: "auto",
                    padding: "16px", minHeight: "320px", maxHeight: "420px",
                    display: "flex", flexDirection: "column", gap: "12px",
                  }}>
                    {chatLoading && (
                      <div style={{ textAlign: "center", color: "hsl(var(--muted-foreground))", fontSize: "13px", marginTop: "64px" }}>
                        {isRTL ? "جارٍ التحميل..." : "Loading..."}
                      </div>
                    )}
                    {chatError && (
                      <div style={{ textAlign: "center", color: "hsl(var(--destructive))", fontSize: "13px", marginTop: "48px", padding: "0 20px" }}>
                        {chatError}
                      </div>
                    )}
                    {!chatLoading && !chatError && messages.length === 0 && (
                      <div style={{
                        textAlign: "center", color: "hsl(var(--muted-foreground))",
                        fontSize: "13px", marginTop: "48px", padding: "0 20px", lineHeight: 1.7,
                        whiteSpace: "pre-line",
                      }}>
                        {isRTL
                          ? "مرحباً! أنا مساعدك الذكي لمنصة مبادرات الطلاب.\nاسألني عن أي شيء يخص مبادرتك أو المنصة."
                          : "Hello! I'm your AI assistant for the Student Initiatives Platform.\nAsk me anything about your initiative or the platform."}
                      </div>
                    )}
                    {messages.map((msg, idx) => (
                      <div key={idx} style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems:
                          msg.role === "user" ? (isRTL ? "flex-start" : "flex-end")
                          : msg.role === "system" ? "center"
                          : (isRTL ? "flex-end" : "flex-start"),
                      }}>
                        {msg.role === "system" ? (
                          <span style={{ fontSize: "11px", color: "hsl(var(--muted-foreground))", background: "hsl(var(--muted))", padding: "4px 12px", borderRadius: "9999px" }}>
                            {msg.content}
                          </span>
                        ) : (
                          <div style={{
                            maxWidth: "84%",
                            padding: "10px 14px",
                            borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                            background: msg.role === "user" ? primaryBg : "hsl(var(--card))",
                            color: msg.role === "user" ? primaryFg : "hsl(var(--foreground))",
                            fontSize: "13.5px",
                            lineHeight: 1.7,
                            border: msg.role === "assistant" ? "1px solid hsl(var(--border))" : "none",
                            wordBreak: "break-word",
                          }}>
                            {msg.streaming && !msg.content ? (
                              <span style={{ opacity: 0.6, fontStyle: "italic" }}>
                                {isRTL ? "جاري التفكير..." : "Thinking..."}
                              </span>
                            ) : msg.role === "assistant" ? (
                              <>
                                {renderMarkdown(msg.content)}
                                {msg.streaming && <span style={{ opacity: 0.5, marginInlineStart: "2px" }}>▌</span>}
                              </>
                            ) : (
                              <span style={{ whiteSpace: "pre-wrap" }}>{msg.content}</span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    <div ref={bottomRef} />
                  </div>

                  {/* Input */}
                  <div style={{
                    background: "hsl(var(--background))",
                    borderTop: "1px solid hsl(var(--border))",
                    padding: "10px 12px",
                    display: "flex", gap: "8px", alignItems: "flex-end",
                  }}>
                    <textarea
                      ref={inputRef}
                      value={input}
                      rows={1}
                      onChange={(e) => {
                        setInput(e.target.value);
                        const el = e.target;
                        el.style.height = "auto";
                        el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
                      }}
                      onKeyDown={handleKey}
                      placeholder={isRTL ? "اكتب سؤالك هنا..." : "Type your question..."}
                      disabled={loading || chatLoading || !!chatError}
                      style={{
                        flex: 1, border: "1px solid hsl(var(--border))",
                        borderRadius: "12px", padding: "9px 14px",
                        fontSize: "13.5px", outline: "none", resize: "none",
                        background: "hsl(var(--background))", color: "hsl(var(--foreground))",
                        fontFamily: "inherit", direction: isRTL ? "rtl" : "ltr",
                        opacity: loading || chatLoading || !!chatError ? 0.6 : 1,
                        lineHeight: 1.5, overflowY: "auto",
                      }}
                    />
                    <button
                      onClick={send}
                      disabled={!input.trim() || loading || chatLoading || !!chatError}
                      style={{
                        background: primaryBg, color: primaryFg,
                        border: "none", borderRadius: "50%",
                        width: "38px", height: "38px",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        cursor: !input.trim() || loading || chatLoading || !!chatError ? "not-allowed" : "pointer",
                        opacity: !input.trim() || loading || chatLoading || !!chatError ? 0.4 : 1,
                        flexShrink: 0,
                      }}
                    >
                      <Send size={15} style={{ transform: isRTL ? "scaleX(-1)" : "none" }} />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
