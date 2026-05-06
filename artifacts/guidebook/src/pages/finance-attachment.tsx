import React, { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { fetchDashboardBySlug, fetchFinanceEntry, type ApiFinanceEntry } from "@/lib/api";

function resolveAttachmentUrl(objectPath: string | null | undefined): string | null {
  if (!objectPath) return null;
  if (objectPath.startsWith("/objects/")) return "/api/storage" + objectPath;
  return objectPath;
}

export default function FinanceAttachmentPage() {
  const [, params] = useRoute<{ slug: string; entryId: string }>("/dashboard/:slug/finance/attachment/:entryId");
  const [, setLocation] = useLocation();
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const slug = params?.slug ?? "";
  const entryIdStr = params?.entryId ?? "";

  const [entry, setEntry] = useState<ApiFinanceEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [contentType, setContentType] = useState<string | null>(null);

  useEffect(() => {
    if (!slug || !entryIdStr) return;
    const entryId = Number(entryIdStr);
    if (!Number.isFinite(entryId)) { setError("Invalid entry ID"); setLoading(false); return; }

    (async () => {
      try {
        const dashboard = await fetchDashboardBySlug(slug);
        const e = await fetchFinanceEntry(dashboard.id, entryId);
        setEntry(e);

        const url = resolveAttachmentUrl(e.attachmentUrl);
        if (url) {
          try {
            const head = await fetch(url, { method: "HEAD" });
            setContentType(head.headers.get("content-type") ?? null);
          } catch { /* ignore probe failure */ }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : (ar ? "حدث خطأ" : "Failed to load attachment"));
      } finally {
        setLoading(false);
      }
    })();
  }, [slug, entryIdStr]);

  const attachmentUrl = resolveAttachmentUrl(entry?.attachmentUrl);
  const isImage = !!contentType?.startsWith("image/");
  const isPdf = !!contentType?.includes("pdf");

  const btnBack: React.CSSProperties = {
    padding: "0.45rem 1rem",
    border: "1px solid var(--k-border)",
    borderRadius: "0.45rem",
    background: "var(--k-bg)",
    color: "var(--k-fg-muted)",
    cursor: "pointer",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.85rem",
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "'IBM Plex Sans Arabic', sans-serif", background: "var(--k-bg)" }}>
        <span style={{ color: "var(--k-fg-muted)" }}>{ar ? "جارٍ التحميل..." : "Loading..."}</span>
      </div>
    );
  }

  if (error || !entry || !attachmentUrl) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: "1rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif", background: "var(--k-bg)" }}>
        <span style={{ fontSize: "2.5rem" }}>⚠️</span>
        <h2 style={{ color: "var(--k-fg)", fontFamily: "'KFUPM Display', sans-serif", margin: 0 }}>
          {ar ? "تعذّر تحميل المرفق" : "Attachment unavailable"}
        </h2>
        <p style={{ color: "var(--k-fg-muted)", fontSize: "0.88rem", margin: 0 }}>
          {error ?? (entry && !attachmentUrl
            ? (ar ? "لا يوجد ملف مرفق لهذا البند" : "No file attached to this entry")
            : (ar ? "لم يتم العثور على البند" : "Entry not found"))}
        </p>
        <button style={btnBack} onClick={() => setLocation(`/dashboard/${slug}`)}>
          {ar ? "← العودة إلى اللوحة" : "← Back to Dashboard"}
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", fontFamily: "'IBM Plex Sans Arabic', sans-serif", background: "var(--k-bg)" }}>

      {/* ── Header bar ── */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem 1.25rem", borderBottom: "1px solid var(--k-divider)", background: "var(--k-bg-2)", flexShrink: 0, flexWrap: "wrap" }}>
        <button style={btnBack} onClick={() => setLocation(`/dashboard/${slug}`)}>
          {ar ? "← العودة" : "← Back"}
        </button>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--k-teal)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.1rem" }}>
            {ar ? "مرفق المالية" : "Finance Attachment"}
          </div>
          <div style={{ fontWeight: 700, color: "var(--k-fg)", fontSize: "0.95rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {entry.itemName}
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexShrink: 0 }}>
          {contentType && (
            <span style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", padding: "0.2rem 0.5rem", border: "1px solid var(--k-divider)", borderRadius: "0.35rem" }}>
              {contentType.split(";")[0]}
            </span>
          )}
          <a
            href={attachmentUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            style={{ padding: "0.45rem 1rem", background: "var(--k-teal-18)", border: "1px solid var(--k-teal-45)", borderRadius: "0.45rem", color: "var(--k-teal)", textDecoration: "none", fontSize: "0.85rem", whiteSpace: "nowrap" }}
          >
            ⬇ {ar ? "تنزيل" : "Download"}
          </a>
        </div>
      </div>

      {/* ── Preview area ── */}
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        {isImage ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", padding: "1.5rem", overflow: "auto", background: "var(--k-bg)" }}>
            <img
              src={attachmentUrl}
              alt={entry.itemName}
              style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: "0.5rem", boxShadow: "0 4px 24px rgba(0,0,0,0.15)" }}
            />
          </div>
        ) : isPdf || !contentType ? (
          <iframe
            src={attachmentUrl}
            style={{ width: "100%", height: "100%", border: "none" }}
            title={entry.itemName}
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: "1rem" }}>
            <span style={{ fontSize: "3.5rem" }}>📎</span>
            <p style={{ color: "var(--k-fg-muted)", fontSize: "0.9rem", margin: 0 }}>
              {ar ? "لا يمكن معاينة هذا النوع من الملفات في المتصفح." : "This file type cannot be previewed in the browser."}
            </p>
            <a
              href={attachmentUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              style={{ padding: "0.65rem 1.5rem", background: "var(--k-teal)", border: "none", borderRadius: "0.55rem", color: "#fff", textDecoration: "none", fontSize: "0.9rem" }}
            >
              ⬇ {ar ? "تنزيل الملف" : "Download File"}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
