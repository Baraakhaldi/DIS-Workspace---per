import { useState, useEffect, useRef, useCallback } from "react";
import { MessageSquare, Send, X, Minus, Bot, Globe } from "lucide-react";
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

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

function authHeaders(): Record<string, string> {
  const h: Record<string, string> = {};
  const u = getUserToken();
  if (u) h["x-user-token"] = u;
  const a = getAdminToken();
  if (a) h["x-admin-token"] = a;
  return h;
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
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chatLang, setChatLang] = useState<"ar" | "en">("ar");
  const [loading, setLoading] = useState(false);
  const [convId, setConvId] = useState<number | null>(null);
  const [initializing, setInitializing] = useState(false);
  const [initFailed, setInitFailed] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isRTL = chatLang === "ar";

  const dashboardSlug = (() => {
    const m = location.match(/^\/dashboard\/([^/]+)/);
    return m ? m[1] : null;
  })();

  const isDashboardPage = !!dashboardSlug;
  const session = getUserSession();
  const isLoggedIn = !!session || !!getAdminToken();

  const shouldShow = isDashboardPage && isLoggedIn;

  useEffect(() => {
    setChatLang(lang === "ar" ? "ar" : "en");
  }, [lang]);

  const initConversation = useCallback(async () => {
    if (convId || initializing || initFailed) return;
    setInitializing(true);
    try {
      const id = await createConversation(dashboardSlug, chatLang);
      setConvId(id);
      const history = await loadHistory(id);
      if (history.length > 0) setMessages(history);
    } catch (err) {
      setInitFailed(true);
      const isExpired = err instanceof Error && err.message === "session_expired";
      setMessages([{
        role: "system",
        content: isExpired
          ? (chatLang === "ar" ? "انتهت جلستك. يرجى تسجيل الدخول مجدداً." : "Your session has expired. Please sign in again.")
          : (chatLang === "ar" ? "تعذّر الاتصال. يرجى المحاولة لاحقاً." : "Could not connect. Please try again later."),
        timestamp: Date.now(),
      }]);
    } finally {
      setInitializing(false);
    }
  }, [convId, initializing, initFailed, dashboardSlug, chatLang]);

  useEffect(() => {
    if (open && !convId && !initializing && !initFailed) {
      initConversation();
    }
  }, [open, convId, initializing, initFailed, initConversation]);

  useEffect(() => {
    if (open && !minimized) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      inputRef.current?.focus();
    }
  }, [messages, open, minimized]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading || !convId) return;

    setInput("");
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

  const switchLang = () => {
    setChatLang((l) => (l === "ar" ? "en" : "ar"));
  };

  if (!shouldShow) return null;

  const labels = {
    ar: {
      openBtn: "مساعد المبادرة",
      title: "مساعد المبادرة الذكي",
      subtitle: "اسألني أي سؤال عن المنصة",
      placeholder: "اكتب سؤالك هنا...",
      empty: "مرحباً! أنا مساعدك الذكي لمنصة مبادرات الطلاب.\nاسألني عن أي شيء يخص مبادرتك أو المنصة.",
      thinking: "جاري التفكير...",
    },
    en: {
      openBtn: "AI Assistant",
      title: "Initiative AI Assistant",
      subtitle: "Ask me anything about the platform",
      placeholder: "Type your question...",
      empty: "Hello! I'm your AI assistant for the Student Initiatives Platform.\nAsk me anything about your initiative or the platform.",
      thinking: "Thinking...",
    },
  };
  const t = labels[chatLang];

  return (
    <>
      <button
        onClick={() => { setOpen(true); setMinimized(false); }}
        style={{
          position: "fixed",
          bottom: "24px",
          right: isRTL ? "auto" : "24px",
          left: isRTL ? "24px" : "auto",
          zIndex: 9999,
          display: open ? "none" : "flex",
          alignItems: "center",
          gap: "8px",
          height: "52px",
          padding: "0 20px",
          borderRadius: "9999px",
          backgroundColor: "hsl(var(--primary))",
          color: "hsl(var(--primary-foreground))",
          fontWeight: 600,
          fontSize: "14px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.22)",
          cursor: "pointer",
          border: "none",
          fontFamily: "inherit",
          direction: isRTL ? "rtl" : "ltr",
        }}
      >
        <Bot size={18} />
        {t.openBtn}
      </button>

      {open && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: isRTL ? "auto" : "24px",
            left: isRTL ? "24px" : "auto",
            zIndex: 9999,
            width: "380px",
            maxWidth: "calc(100vw - 32px)",
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 16px 48px rgba(0,0,0,0.22)",
            display: "flex",
            flexDirection: "column",
            fontFamily: "inherit",
            direction: isRTL ? "rtl" : "ltr",
          }}
        >
          {/* Header */}
          <div style={{
            background: "hsl(var(--primary))",
            color: "hsl(var(--primary-foreground))",
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{
                width: "36px", height: "36px", borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Bot size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "14px" }}>{t.title}</div>
                <div style={{ fontSize: "11px", opacity: 0.8 }}>{t.subtitle}</div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
              <button
                onClick={switchLang}
                title={chatLang === "ar" ? "Switch to English" : "التبديل للعربية"}
                style={{
                  background: "rgba(255,255,255,0.2)", border: "none",
                  color: "inherit", cursor: "pointer", padding: "5px 9px",
                  borderRadius: "9999px", fontSize: "11px", fontWeight: 700,
                  display: "flex", alignItems: "center", gap: "4px",
                }}
              >
                <Globe size={12} />
                {chatLang === "ar" ? "EN" : "AR"}
              </button>
              <button onClick={() => setMinimized((m) => !m)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "4px", opacity: 0.8 }}>
                <Minus size={16} />
              </button>
              <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "4px", opacity: 0.8 }}>
                <X size={16} />
              </button>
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
                {initializing && (
                  <div style={{ textAlign: "center", color: "hsl(var(--muted-foreground))", fontSize: "13px", marginTop: "64px" }}>
                    {chatLang === "ar" ? "جارٍ تهيئة المساعد..." : "Initializing assistant..."}
                  </div>
                )}
                {!initializing && messages.length === 0 && (
                  <div style={{
                    textAlign: "center", color: "hsl(var(--muted-foreground))",
                    fontSize: "13px", marginTop: "48px", padding: "0 20px", lineHeight: 1.7,
                    whiteSpace: "pre-line",
                  }}>
                    {t.empty}
                  </div>
                )}
                {messages.map((msg, i) => (
                  <div key={i} style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems:
                      msg.role === "user" ? (isRTL ? "flex-start" : "flex-end")
                      : msg.role === "system" ? "center"
                      : (isRTL ? "flex-end" : "flex-start"),
                  }}>
                    {msg.role === "system" ? (
                      <span style={{
                        fontSize: "11px", color: "hsl(var(--muted-foreground))",
                        background: "hsl(var(--muted))", padding: "4px 12px", borderRadius: "9999px",
                      }}>
                        {msg.content}
                      </span>
                    ) : (
                      <div style={{
                        maxWidth: "82%",
                        padding: "10px 14px",
                        borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                        background: msg.role === "user" ? "hsl(var(--primary))" : "hsl(var(--card))",
                        color: msg.role === "user" ? "hsl(var(--primary-foreground))" : "hsl(var(--foreground))",
                        fontSize: "13.5px",
                        lineHeight: 1.65,
                        border: msg.role === "assistant" ? "1px solid hsl(var(--border))" : "none",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                      }}>
                        {msg.streaming && !msg.content ? (
                          <span style={{ opacity: 0.6, fontStyle: "italic" }}>{t.thinking}</span>
                        ) : (
                          msg.content
                        )}
                        {msg.streaming && msg.content && (
                          <span style={{ opacity: 0.5, marginInlineStart: "2px" }}>▌</span>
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
                display: "flex", gap: "8px", alignItems: "center",
              }}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder={t.placeholder}
                  disabled={loading || initializing}
                  style={{
                    flex: 1, border: "1px solid hsl(var(--border))",
                    borderRadius: "9999px", padding: "9px 16px",
                    fontSize: "13.5px", outline: "none",
                    background: "hsl(var(--background))", color: "hsl(var(--foreground))",
                    fontFamily: "inherit", direction: isRTL ? "rtl" : "ltr",
                    opacity: loading || initializing ? 0.6 : 1,
                  }}
                />
                <button
                  onClick={send}
                  disabled={!input.trim() || loading || initializing}
                  style={{
                    background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))",
                    border: "none", borderRadius: "50%",
                    width: "38px", height: "38px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    cursor: !input.trim() || loading || initializing ? "not-allowed" : "pointer",
                    opacity: !input.trim() || loading || initializing ? 0.4 : 1,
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
    </>
  );
}
