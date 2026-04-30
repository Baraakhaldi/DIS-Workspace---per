import React, { useEffect, useRef, useState, useCallback } from "react";
import { useLanguage } from "@/lib/i18n";
import type { ApiInitiativeDashboard, ApiChatMessage, ChatAttachment } from "@/lib/api";
import { fetchChatMessages, fetchChatDates, sendChatMessage, fetchTeamMembers, SessionExpiredError } from "@/lib/api";
import { useLocation } from "wouter";

interface ChatSectionProps {
  dashboard: ApiInitiativeDashboard;
  userRole: string;
}

const ROLE_LABELS: Record<string, { ar: string; en: string; color: string }> = {
  admin:        { ar: "إدارة",       en: "Admin",       color: "var(--k-c-amber)" },
  leader:       { ar: "قائد",        en: "Leader",      color: "var(--k-teal)" },
  track_lead:   { ar: "قائد مسار",   en: "Track Lead",  color: "var(--k-c-blue)" },
  finance_lead: { ar: "قائد مالية",  en: "Finance Lead", color: "var(--k-c-purple)" },
  member:       { ar: "عضو",         en: "Member",      color: "var(--k-fg-muted)" },
  submitter:    { ar: "مقدّم",       en: "Submitter",   color: "var(--k-fg-muted)" },
};

const SECTIONS: { key: string; ar: string; en: string }[] = [
  { key: "overview",  ar: "نظرة عامة",    en: "Overview" },
  { key: "timeline",  ar: "الجدول الزمني", en: "Timeline" },
  { key: "tracks",    ar: "المسارات",      en: "Tracks" },
  { key: "finance",   ar: "المالية",       en: "Finance" },
  { key: "team",      ar: "الفريق",        en: "Team" },
  { key: "logs",      ar: "السجلات",       en: "Logs" },
  { key: "resources", ar: "المصادر",       en: "Resources" },
  { key: "chat",      ar: "المحادثة",      en: "Chat" },
];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(dateStr: string, lang: string): string {
  try {
    const d = new Date(dateStr + "T00:00:00");
    if (lang === "ar") return d.toLocaleDateString("ar-SA", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    return d.toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric" });
  } catch { return dateStr; }
}

function formatTime(iso: string, lang: string): string {
  try {
    return new Date(iso).toLocaleTimeString(lang === "ar" ? "ar-SA" : "en-US", { hour: "2-digit", minute: "2-digit" });
  } catch { return ""; }
}

type MentionType = "@" | "#" | "$" | null;

interface MentionSuggestion {
  label: string;
  sublabel?: string;
  insert: string;
}

export default function ChatSection({ dashboard, userRole }: ChatSectionProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const [, setLocation] = useLocation();

  const [messages, setMessages] = useState<ApiChatMessage[]>([]);
  const [dateHistory, setDateHistory] = useState<string[]>([]);
  const [viewingDate, setViewingDate] = useState<string>(todayStr());
  const [showHistory, setShowHistory] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [attachLabel, setAttachLabel] = useState("");
  const [attachUrl, setAttachUrl] = useState("");
  const [showAttachForm, setShowAttachForm] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const [mentionType, setMentionType] = useState<MentionType>(null);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionStart, setMentionStart] = useState(0);
  const [mentionSuggestions, setMentionSuggestions] = useState<MentionSuggestion[]>([]);
  const [members, setMembers] = useState<Array<{ name: string; role: string }>>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isToday = viewingDate === todayStr();

  const loadMessages = useCallback(async (date: string, silent = false) => {
    if (!silent) setLoadingMessages(true);
    try {
      const msgs = await fetchChatMessages(dashboard.id, date);
      setMessages(msgs);
      setSessionExpired(false);
    } catch (e) {
      if (e instanceof SessionExpiredError) setSessionExpired(true);
    } finally { setLoadingMessages(false); }
  }, [dashboard.id]);

  const loadDates = useCallback(async () => {
    try {
      const dates = await fetchChatDates(dashboard.id);
      setDateHistory(dates);
    } catch { /* ignore */ }
  }, [dashboard.id]);

  useEffect(() => {
    loadMessages(viewingDate);
  }, [viewingDate, loadMessages]);

  useEffect(() => {
    loadDates();
  }, [loadDates]);

  useEffect(() => {
    if (!isToday) return;
    const id = setInterval(() => { void loadMessages(todayStr(), true); }, 5000);
    return () => clearInterval(id);
  }, [isToday, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    fetchTeamMembers(dashboard.id)
      .then(rows => setMembers(rows.map(r => ({ name: r.name ?? r.positionTitle, role: r.positionTitle }))))
      .catch(() => {});
  }, [dashboard.id]);

  function detectMention(value: string, pos: number) {
    const before = value.slice(0, pos);
    const lastAt = before.lastIndexOf("@");
    const lastHash = before.lastIndexOf("#");
    const lastDollar = before.lastIndexOf("$");
    const maxIdx = Math.max(lastAt, lastHash, lastDollar);
    if (maxIdx < 0) { setMentionType(null); return; }

    const trigger = value[maxIdx] as "@" | "#" | "$";
    const query = before.slice(maxIdx + 1);
    if (/\s/.test(query)) { setMentionType(null); return; }

    setMentionType(trigger);
    setMentionQuery(query);
    setMentionStart(maxIdx);

    const q = query.toLowerCase();

    if (trigger === "@") {
      const filtered = members
        .filter(m => m.name.toLowerCase().includes(q))
        .map(m => ({ label: m.name, sublabel: m.role, insert: `@${m.name}` }));
      setMentionSuggestions(filtered.slice(0, 8));
    } else if (trigger === "#") {
      const tracks = dashboard.tracks.map(key => {
        return { key, label: key };
      });
      const filtered = tracks
        .filter(t => t.label.toLowerCase().includes(q))
        .map(t => ({ label: t.label, insert: `#${t.key}` }));
      setMentionSuggestions(filtered.slice(0, 8));
    } else if (trigger === "$") {
      const filtered = SECTIONS
        .filter(s => s.ar.includes(q) || s.en.toLowerCase().includes(q))
        .map(s => ({ label: ar ? s.ar : s.en, sublabel: ar ? s.en : s.ar, insert: `$${s.key}` }));
      setMentionSuggestions(filtered.slice(0, 8));
    }
  }

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setText(val);
    detectMention(val, e.target.selectionStart ?? val.length);
  }

  function handleTextKeyUp(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const ta = e.currentTarget;
    detectMention(ta.value, ta.selectionStart ?? ta.value.length);
  }

  function insertMention(suggestion: MentionSuggestion) {
    const before = text.slice(0, mentionStart);
    const after = text.slice(mentionStart + 1 + mentionQuery.length);
    const newText = before + suggestion.insert + " " + after;
    setText(newText);
    setMentionType(null);
    setMentionSuggestions([]);
    setTimeout(() => {
      if (textareaRef.current) {
        const pos = (before + suggestion.insert + " ").length;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(pos, pos);
      }
    }, 0);
  }

  function closeMention() {
    setMentionType(null);
    setMentionSuggestions([]);
  }

  async function handleSend() {
    if (!text.trim() && attachments.length === 0) return;
    setSending(true);
    setSendError("");
    try {
      const msg = await sendChatMessage(dashboard.id, { text: text.trim(), attachments });
      setMessages(prev => [...prev, msg]);
      setText("");
      setAttachments([]);
      setShowAttachForm(false);
      if (!dateHistory.includes(todayStr())) {
        setDateHistory(prev => [todayStr(), ...prev]);
      }
    } catch (e) {
      if (e instanceof SessionExpiredError) {
        setSessionExpired(true);
      } else {
        setSendError(e instanceof Error ? e.message : ar ? "حدث خطأ" : "Error sending message");
      }
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (mentionType && mentionSuggestions.length > 0 && e.key === "Escape") {
      e.preventDefault();
      closeMention();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !mentionType) {
      e.preventDefault();
      void handleSend();
    }
  }

  function addAttachment() {
    if (!attachUrl.trim()) return;
    setAttachments(prev => [...prev, { label: attachLabel.trim() || attachUrl.trim(), url: attachUrl.trim() }]);
    setAttachLabel("");
    setAttachUrl("");
    setShowAttachForm(false);
  }

  function removeAttachment(i: number) {
    setAttachments(prev => prev.filter((_, idx) => idx !== i));
  }

  const roleInfo = (role: string) => ROLE_LABELS[role] ?? { ar: role, en: role, color: "var(--k-fg-muted)" };

  const canWrite = isToday;

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    border: "none",
    borderRadius: "0.5rem",
    fontWeight: 600,
    transition: "all 0.15s",
  };

  if (sessionExpired) {
    const signInPath = userRole === "admin" ? "/admin/login" : "/sign-in";
    return (
      <div style={{
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        height: "calc(100vh - 160px)", minHeight: 480, gap: "1rem",
        background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.85rem",
      }}>
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="var(--k-fg-faint)" strokeWidth="1.5" strokeLinecap="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r="0.5" fill="currentColor"/>
        </svg>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.1rem", color: "var(--k-fg)", marginBottom: "0.4rem" }}>
            {ar ? "انتهت جلستك" : "Session Expired"}
          </div>
          <div style={{ color: "var(--k-fg-muted)", fontSize: "0.85rem" }}>
            {ar ? "يرجى تسجيل الدخول مجدداً للمتابعة" : "Please sign in again to continue"}
          </div>
        </div>
        <button
          onClick={() => setLocation(signInPath)}
          style={{
            ...btnBase,
            background: "var(--k-teal)",
            color: "#fff",
            padding: "0.55rem 1.5rem",
            fontSize: "0.9rem",
            borderRadius: "0.6rem",
          }}
        >
          {ar ? "تسجيل الدخول" : "Sign In"}
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem", height: "calc(100vh - 160px)", minHeight: 480 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>
        <div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.3rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "المحادثة" : "Chat"}
          </h2>
          <div style={{ color: "var(--k-fg-muted)", fontSize: "0.82rem", marginTop: "0.2rem" }}>
            {ar ? "تواصل مع الفريق والإدارة" : "Communicate with your team and admin"}
          </div>
        </div>
        <div style={{ flex: 1 }} />
        <button
          onClick={() => setShowHistory(h => !h)}
          title={ar ? "سجل المحادثات" : "Chat history"}
          style={{
            ...btnBase,
            padding: "0.45rem 0.9rem",
            background: showHistory ? "var(--k-teal-18)" : "var(--k-bg-2)",
            border: `1px solid ${showHistory ? "var(--k-teal)" : "var(--k-border)"}`,
            color: showHistory ? "var(--k-teal)" : "var(--k-fg-muted)",
            fontSize: "0.82rem",
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          {ar ? "السجل" : "History"}
        </button>
      </div>

      <div style={{ display: "flex", flex: 1, gap: "1rem", overflow: "hidden" }}>
        {/* History panel */}
        {showHistory && (
          <div style={{
            width: 200,
            flexShrink: 0,
            background: "var(--k-bg-2)",
            border: "1px solid var(--k-divider)",
            borderRadius: "0.75rem",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}>
            <div style={{ padding: "0.65rem 0.75rem", borderBottom: "1px solid var(--k-divider)", fontSize: "0.75rem", fontWeight: 700, color: "var(--k-fg-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              {ar ? "الأيام السابقة" : "Past Days"}
            </div>
            <div style={{ overflowY: "auto", flex: 1 }}>
              <button
                onClick={() => { setViewingDate(todayStr()); setShowHistory(false); }}
                style={{
                  ...btnBase,
                  width: "100%",
                  padding: "0.55rem 0.75rem",
                  background: viewingDate === todayStr() ? "var(--k-teal-18)" : "transparent",
                  color: viewingDate === todayStr() ? "var(--k-teal)" : "var(--k-fg)",
                  fontSize: "0.82rem",
                  textAlign: ar ? "right" : "left",
                  borderRadius: 0,
                  borderBottom: "1px solid var(--k-divider)",
                }}
              >
                {ar ? "اليوم" : "Today"}
              </button>
              {dateHistory.filter(d => d !== todayStr()).map(d => (
                <button
                  key={d}
                  onClick={() => { setViewingDate(d); setShowHistory(false); }}
                  style={{
                    ...btnBase,
                    width: "100%",
                    padding: "0.55rem 0.75rem",
                    background: viewingDate === d ? "var(--k-teal-18)" : "transparent",
                    color: viewingDate === d ? "var(--k-teal)" : "var(--k-fg-muted)",
                    fontSize: "0.78rem",
                    textAlign: ar ? "right" : "left",
                    borderRadius: 0,
                    borderBottom: "1px solid var(--k-divider)",
                  }}
                >
                  {formatDate(d, lang)}
                </button>
              ))}
              {dateHistory.length === 0 && (
                <div style={{ padding: "1rem 0.75rem", color: "var(--k-fg-faint)", fontSize: "0.78rem" }}>
                  {ar ? "لا توجد محادثات سابقة" : "No past conversations"}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Chat area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
          {/* Date label */}
          {!isToday && (
            <div style={{ textAlign: "center", marginBottom: "0.75rem", flexShrink: 0 }}>
              <span style={{ fontSize: "0.78rem", color: "var(--k-fg-muted)", background: "var(--k-bg-2)", padding: "0.3rem 0.75rem", borderRadius: "999px", border: "1px solid var(--k-divider)" }}>
                {formatDate(viewingDate, lang)} — {ar ? "قراءة فقط" : "Read-only"}
              </span>
            </div>
          )}

          {/* Messages list */}
          <div style={{
            flex: 1,
            overflowY: "auto",
            padding: "0.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
          }}>
            {loadingMessages ? (
              <div style={{ color: "var(--k-fg-muted)", textAlign: "center", padding: "2rem", fontSize: "0.9rem" }}>
                {ar ? "جاري التحميل…" : "Loading…"}
              </div>
            ) : messages.length === 0 ? (
              <div style={{ color: "var(--k-fg-faint)", textAlign: "center", padding: "3rem", fontSize: "0.88rem" }}>
                {ar ? "لا توجد رسائل لهذا اليوم" : "No messages for this day"}
              </div>
            ) : (
              messages.map((msg, i) => {
                const ri = roleInfo(msg.senderRole);
                const attachs = Array.isArray(msg.attachments) ? msg.attachments : [];
                const positionLabel = ar
                  ? (msg.senderPositionTitle ?? null)
                  : ((msg.senderPositionTitleEn || msg.senderPositionTitle) ?? null);
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.15rem",
                      padding: "0.65rem 0.85rem",
                      background: "var(--k-bg-2)",
                      border: "1px solid var(--k-divider)",
                      borderRadius: "0.65rem",
                      borderInlineStart: `3px solid ${ri.color}`,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--k-fg)" }}>
                        {msg.senderName ?? (ar ? "مستخدم" : "User")}
                      </span>
                      <span style={{
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        color: ri.color,
                        background: `color-mix(in srgb, ${ri.color} 14%, transparent)`,
                        padding: "0.1rem 0.45rem",
                        borderRadius: "999px",
                        border: `1px solid color-mix(in srgb, ${ri.color} 30%, transparent)`,
                      }}>
                        {positionLabel ?? (ar ? ri.ar : ri.en)}
                      </span>
                      <span style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginInlineStart: "auto" }}>
                        {formatTime(msg.createdAt, lang)}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.9rem", color: "var(--k-fg)", lineHeight: 1.6, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                      {renderMentions(msg.text, ar)}
                    </div>
                    {attachs.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.25rem" }}>
                        {attachs.map((a, ai) => (
                          <a
                            key={ai}
                            href={a.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: "0.78rem",
                              color: "var(--k-teal)",
                              background: "var(--k-teal-18)",
                              border: "1px solid var(--k-teal-45)",
                              borderRadius: "0.4rem",
                              padding: "0.2rem 0.55rem",
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.3rem",
                            }}
                          >
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                              <path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/><path d="M16 2h6v6"/><line x1="11" y1="13" x2="22" y2="2"/>
                            </svg>
                            {a.label}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Compose area */}
          {canWrite && (
            <div style={{ flexShrink: 0, marginTop: "0.5rem", position: "relative" }}>
              {/* Mention popover */}
              {mentionType && mentionSuggestions.length > 0 && (
                <div style={{
                  position: "absolute",
                  bottom: "100%",
                  insetInlineStart: 0,
                  insetInlineEnd: 0,
                  marginBottom: "0.4rem",
                  background: "var(--k-bg-2)",
                  border: "1px solid var(--k-teal-45)",
                  borderRadius: "0.65rem",
                  overflow: "hidden",
                  zIndex: 20,
                  boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                }}>
                  <div style={{ padding: "0.35rem 0.65rem", fontSize: "0.7rem", fontWeight: 700, color: "var(--k-teal)", borderBottom: "1px solid var(--k-divider)", letterSpacing: "0.06em", textTransform: "uppercase" }}>
                    {mentionType === "@" ? (ar ? "أعضاء الفريق" : "Team Members") :
                      mentionType === "#" ? (ar ? "المسارات" : "Tracks") :
                      (ar ? "الأقسام" : "Sections")}
                  </div>
                  {mentionSuggestions.map((s, i) => (
                    <button
                      key={i}
                      onMouseDown={e => { e.preventDefault(); insertMention(s); }}
                      style={{
                        ...btnBase,
                        width: "100%",
                        padding: "0.5rem 0.75rem",
                        background: "transparent",
                        color: "var(--k-fg)",
                        fontSize: "0.85rem",
                        textAlign: "start",
                        borderRadius: 0,
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <span style={{ color: "var(--k-teal)", fontWeight: 700 }}>{mentionType}</span>
                      <span>{s.label}</span>
                      {s.sublabel && <span style={{ color: "var(--k-fg-faint)", fontSize: "0.75rem" }}>{s.sublabel}</span>}
                    </button>
                  ))}
                </div>
              )}

              {/* Attachments preview */}
              {attachments.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginBottom: "0.4rem" }}>
                  {attachments.map((a, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.78rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", borderRadius: "0.4rem", padding: "0.2rem 0.5rem", color: "var(--k-teal)" }}>
                      {a.label}
                      <button onClick={() => removeAttachment(i)} style={{ ...btnBase, background: "none", padding: 0, color: "var(--k-teal)", fontSize: "1rem", lineHeight: 1 }}>×</button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add link form */}
              {showAttachForm && (
                <div style={{ marginBottom: "0.5rem", background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.65rem", padding: "0.65rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "var(--k-fg-muted)" }}>{ar ? "إضافة رابط" : "Add Link"}</div>
                  <input
                    type="text"
                    placeholder={ar ? "عنوان الرابط (اختياري)" : "Link label (optional)"}
                    value={attachLabel}
                    onChange={e => setAttachLabel(e.target.value)}
                    style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif", padding: "0.4rem 0.65rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.4rem", color: "var(--k-fg)", fontSize: "0.82rem", outline: "none" }}
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={attachUrl}
                    onChange={e => setAttachUrl(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addAttachment(); } }}
                    style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif", padding: "0.4rem 0.65rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", borderRadius: "0.4rem", color: "var(--k-fg)", fontSize: "0.82rem", outline: "none" }}
                  />
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button onClick={addAttachment} style={{ ...btnBase, padding: "0.35rem 0.75rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.8rem" }}>
                      {ar ? "إضافة" : "Add"}
                    </button>
                    <button onClick={() => setShowAttachForm(false)} style={{ ...btnBase, padding: "0.35rem 0.75rem", background: "var(--k-bg)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.8rem" }}>
                      {ar ? "إلغاء" : "Cancel"}
                    </button>
                  </div>
                </div>
              )}

              {/* Input row */}
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-end" }}>
                <div style={{ flex: 1, position: "relative" }}>
                  <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={handleTextChange}
                    onKeyDown={handleKeyDown}
                    onKeyUp={handleTextKeyUp}
                    placeholder={ar ? "اكتب رسالتك… (@عضو، #مسار، $قسم)" : "Type a message… (@member, #track, $section)"}
                    rows={2}
                    style={{
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      width: "100%",
                      resize: "none",
                      padding: "0.65rem 0.85rem",
                      background: "var(--k-bg-2)",
                      border: "1px solid var(--k-border)",
                      borderRadius: "0.65rem",
                      color: "var(--k-fg)",
                      fontSize: "0.9rem",
                      outline: "none",
                      boxSizing: "border-box",
                      lineHeight: 1.55,
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                  <button
                    onClick={() => setShowAttachForm(v => !v)}
                    title={ar ? "إضافة رابط" : "Add link"}
                    style={{
                      ...btnBase,
                      padding: "0.5rem",
                      background: showAttachForm ? "var(--k-teal-18)" : "var(--k-bg-2)",
                      border: `1px solid ${showAttachForm ? "var(--k-teal)" : "var(--k-border)"}`,
                      color: showAttachForm ? "var(--k-teal)" : "var(--k-fg-muted)",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/>
                      <path d="M16 2h6v6"/><line x1="11" y1="13" x2="22" y2="2"/>
                    </svg>
                  </button>
                  <button
                    onClick={() => void handleSend()}
                    disabled={sending || (!text.trim() && attachments.length === 0)}
                    style={{
                      ...btnBase,
                      padding: "0.5rem 0.9rem",
                      background: sending || (!text.trim() && attachments.length === 0) ? "rgba(26,171,181,0.4)" : "var(--k-teal)",
                      color: "#fff",
                      fontSize: "0.88rem",
                      opacity: sending ? 0.7 : 1,
                    }}
                  >
                    {ar ? "إرسال" : "Send"}
                  </button>
                </div>
              </div>
              {sendError && (
                <div style={{ marginTop: "0.35rem", fontSize: "0.8rem", color: "var(--k-c-red)", padding: "0.3rem 0.5rem" }}>
                  {sendError}
                </div>
              )}
              <div style={{ marginTop: "0.35rem", fontSize: "0.72rem", color: "var(--k-fg-faint)" }}>
                {ar ? "Enter للإرسال • Shift+Enter لسطر جديد" : "Enter to send • Shift+Enter for new line"}
              </div>
            </div>
          )}

          {!canWrite && (
            <div style={{ flexShrink: 0, marginTop: "0.5rem", textAlign: "center", padding: "0.65rem", background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "0.65rem", color: "var(--k-fg-muted)", fontSize: "0.82rem" }}>
              {ar ? "عرض الأرشيف — للإرسال عد لمحادثة اليوم" : "Archive view — return to today to send messages"}
              <button
                onClick={() => setViewingDate(todayStr())}
                style={{ ...btnBase, marginInlineStart: "0.75rem", padding: "0.25rem 0.65rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", color: "var(--k-teal)", fontSize: "0.78rem" }}
              >
                {ar ? "اليوم" : "Today"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function renderMentions(text: string, ar: boolean): React.ReactNode {
  const parts = text.split(/([@#$][\w\u0600-\u06FF]+)/g);
  return parts.map((part, i) => {
    if (/^[@#$][\w\u0600-\u06FF]+/.test(part)) {
      const sigil = part[0];
      const color = sigil === "@" ? "var(--k-teal)" : sigil === "#" ? "var(--k-c-blue)" : "var(--k-c-purple)";
      return (
        <span key={i} style={{ color, fontWeight: 600 }}>{part}</span>
      );
    }
    return part;
  });
}
