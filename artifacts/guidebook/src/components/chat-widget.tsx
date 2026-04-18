import { useState, useEffect, useRef, useCallback } from "react";
import { MessageSquare, Send, X, Minus } from "lucide-react";

interface Message {
  type: "visitor" | "admin" | "system";
  text: string;
  timestamp: number;
}

function generateSessionId() {
  const stored = sessionStorage.getItem("chat_session_id");
  if (stored) return stored;
  const id = crypto.randomUUID();
  sessionStorage.setItem("chat_session_id", id);
  return id;
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [connected, setConnected] = useState(false);
  const [unread, setUnread] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionId = useRef(generateSessionId());
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const url = `${proto}//${host}/api/ws/chat?sessionId=${sessionId.current}`;

    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data) as Message;
        setMessages((prev) => [...prev, msg]);
        if (msg.type === "admin" && (!open || minimized)) {
          setUnread((n) => n + 1);
        }
      } catch {}
    };

    ws.onclose = () => {
      setConnected(false);
      setTimeout(connect, 3000);
    };

    ws.onerror = () => ws.close();
  }, [open, minimized]);

  useEffect(() => {
    if (open) {
      connect();
      setUnread(0);
    }
  }, [open, connect]);

  useEffect(() => {
    if (open && !minimized) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      inputRef.current?.focus();
    }
  }, [messages, open, minimized]);

  const send = () => {
    const text = input.trim();
    if (!text || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(JSON.stringify({ text }));
    setMessages((prev) => [
      ...prev,
      { type: "visitor", text, timestamp: Date.now() },
    ]);
    setInput("");
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <>
      <button
        data-testid="button-open-chat"
        onClick={() => { setOpen(true); setMinimized(false); setUnread(0); }}
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          zIndex: 9999,
          display: open ? "none" : "flex",
          alignItems: "center",
          gap: "8px",
          height: "56px",
          padding: "0 24px",
          borderRadius: "9999px",
          backgroundColor: "hsl(var(--primary))",
          color: "hsl(var(--primary-foreground))",
          fontWeight: 600,
          fontSize: "15px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.22)",
          cursor: "pointer",
          border: "none",
          fontFamily: "inherit",
        }}
      >
        <MessageSquare size={20} />
        Chat with us
        {unread > 0 && (
          <span style={{
            background: "#ef4444",
            color: "#fff",
            borderRadius: "9999px",
            fontSize: "11px",
            fontWeight: 700,
            padding: "1px 7px",
            marginLeft: "2px",
          }}>
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            width: "360px",
            maxWidth: "calc(100vw - 32px)",
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 16px 48px rgba(0,0,0,0.20)",
            display: "flex",
            flexDirection: "column",
            fontFamily: "inherit",
          }}
        >
          <div style={{
            background: "hsl(var(--primary))",
            color: "hsl(var(--primary-foreground))",
            padding: "16px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{
                width: "10px", height: "10px", borderRadius: "50%",
                background: connected ? "#4ade80" : "#fbbf24",
                flexShrink: 0,
              }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: "15px" }}>Live Chat</div>
                <div style={{ fontSize: "12px", opacity: 0.8 }}>
                  {connected ? "Connected — reply via Telegram" : "Connecting..."}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => setMinimized((m) => !m)}
                style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "4px", opacity: 0.8 }}
                aria-label="Minimize"
              >
                <Minus size={18} />
              </button>
              <button
                onClick={() => setOpen(false)}
                style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: "4px", opacity: 0.8 }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              <div
                style={{
                  background: "hsl(var(--background))",
                  flex: 1,
                  overflowY: "auto",
                  padding: "16px",
                  minHeight: "300px",
                  maxHeight: "400px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                {messages.length === 0 && (
                  <div style={{
                    textAlign: "center",
                    color: "hsl(var(--muted-foreground))",
                    fontSize: "14px",
                    marginTop: "48px",
                    padding: "0 24px",
                    lineHeight: 1.6,
                  }}>
                    Send a message and we'll reply directly.<br />
                    <span style={{ fontSize: "12px", opacity: 0.7 }}>No sign-up needed.</span>
                  </div>
                )}

                {messages.map((msg, i) => (
                  <div key={i} style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: msg.type === "visitor" ? "flex-end"
                      : msg.type === "system" ? "center" : "flex-start",
                  }}>
                    {msg.type === "system" ? (
                      <span style={{
                        fontSize: "11px",
                        color: "hsl(var(--muted-foreground))",
                        background: "hsl(var(--muted))",
                        padding: "4px 12px",
                        borderRadius: "9999px",
                      }}>
                        {msg.text}
                      </span>
                    ) : (
                      <div style={{
                        maxWidth: "80%",
                        padding: "10px 14px",
                        borderRadius: msg.type === "visitor" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                        background: msg.type === "visitor"
                          ? "hsl(var(--primary))"
                          : "hsl(var(--card))",
                        color: msg.type === "visitor"
                          ? "hsl(var(--primary-foreground))"
                          : "hsl(var(--foreground))",
                        fontSize: "14px",
                        lineHeight: 1.5,
                        border: msg.type === "admin" ? "1px solid hsl(var(--border))" : "none",
                      }}>
                        {msg.text}
                        <div style={{
                          fontSize: "10px",
                          opacity: 0.6,
                          marginTop: "4px",
                          textAlign: "right",
                        }}>
                          {formatTime(msg.timestamp)}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <div style={{
                background: "hsl(var(--background))",
                borderTop: "1px solid hsl(var(--border))",
                padding: "12px 16px",
                display: "flex",
                gap: "8px",
                alignItems: "center",
              }}>
                <input
                  ref={inputRef}
                  data-testid="input-chat-message"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Type a message..."
                  style={{
                    flex: 1,
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "9999px",
                    padding: "10px 16px",
                    fontSize: "14px",
                    outline: "none",
                    background: "hsl(var(--background))",
                    color: "hsl(var(--foreground))",
                    fontFamily: "inherit",
                  }}
                />
                <button
                  data-testid="button-send-chat"
                  onClick={send}
                  disabled={!input.trim() || !connected}
                  style={{
                    background: "hsl(var(--primary))",
                    color: "hsl(var(--primary-foreground))",
                    border: "none",
                    borderRadius: "50%",
                    width: "40px",
                    height: "40px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: input.trim() && connected ? "pointer" : "not-allowed",
                    opacity: input.trim() && connected ? 1 : 0.4,
                    flexShrink: 0,
                  }}
                  aria-label="Send"
                >
                  <Send size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
