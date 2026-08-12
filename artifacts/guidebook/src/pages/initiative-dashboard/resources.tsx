import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n";
import type {
  ApiInitiativeDashboard,
  ApiInitiativeResource,
  ApiDashboardLibrary,
  ApiLibraryGroup,
  ApiLibraryResource,
  ApiLibraryBlock,
} from "@/lib/api";
import {
  fetchInitiativeResources,
  createInitiativeResource,
  fetchDashboardLibrary,
} from "@/lib/api";
import { TRACK_PLACEHOLDER_DATA } from "./placeholder-data";

interface ResourcesProps {
  dashboard: ApiInitiativeDashboard;
  isAdmin?: boolean;
}

// ── Shared helpers ────────────────────────────────────────────────────────

const TYPE_ICON: Record<string, string> = {
  video: "🎬",
  link: "🔗",
  text: "📝",
  external: "↗",
};

function resourceIcon(resourceType: string, fallback = "📄"): string {
  return TYPE_ICON[resourceType] ?? fallback;
}

function toEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    // YouTube watch
    if ((u.hostname === "www.youtube.com" || u.hostname === "youtube.com") && u.pathname === "/watch") {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    // YouTube short link
    if (u.hostname === "youtu.be") {
      const v = u.pathname.slice(1);
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    // YouTube embed already
    if ((u.hostname === "www.youtube.com" || u.hostname === "youtube.com") && u.pathname.startsWith("/embed/")) {
      return url;
    }
    // Vimeo
    if (u.hostname === "vimeo.com" || u.hostname === "www.vimeo.com") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
  } catch { /* ignore */ }
  return null;
}

// ── Block renderer ────────────────────────────────────────────────────────

function BlockRenderer({ block, color, ar }: { block: ApiLibraryBlock; color: string; ar: boolean }) {
  if (block.blockType === "divider") {
    return <hr style={{ border: "none", borderTop: "1px solid var(--k-divider)", margin: "0.25rem 0" }} />;
  }

  if (block.blockType === "text") {
    const text = String(block.content.text ?? "");
    if (!text) return null;
    return (
      <p style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", margin: 0, lineHeight: 1.65, whiteSpace: "pre-wrap" }}>
        {text}
      </p>
    );
  }

  if (block.blockType === "video") {
    const rawUrl = String(block.content.url ?? "");
    const caption = String(block.content.caption ?? "");
    if (!rawUrl) return null;
    const embedUrl = toEmbedUrl(rawUrl);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
        {embedUrl ? (
          <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, borderRadius: "0.5rem", overflow: "hidden", background: "#000" }}>
            <iframe
              src={embedUrl}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", border: "none" }}
              title={caption || "video"}
            />
          </div>
        ) : (
          <a href={rawUrl} target="_blank" rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", alignSelf: "flex-start", padding: "0.3rem 0.85rem", background: `${color}15`, border: `1px solid ${color}50`, borderRadius: "0.45rem", color, fontSize: "0.78rem", fontWeight: 700, textDecoration: "none" }}>
            🎬 {ar ? "فتح الفيديو ↗" : "Open Video ↗"}
          </a>
        )}
        {caption && (
          <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", fontStyle: "italic" }}>{caption}</div>
        )}
      </div>
    );
  }

  if (block.blockType === "link") {
    const url = String(block.content.url ?? "");
    const label = String(block.content.label ?? url);
    const description = String(block.content.description ?? "");
    if (!url) return null;
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        style={{ display: "flex", flexDirection: "column", gap: "0.2rem", padding: "0.55rem 0.75rem", background: `${color}10`, border: `1px solid ${color}35`, borderRadius: "0.5rem", textDecoration: "none" }}
      >
        <div style={{ fontSize: "0.82rem", fontWeight: 700, color, display: "flex", alignItems: "center", gap: "0.3rem" }}>
          🔗 {label}
          <span style={{ fontSize: "0.7rem", opacity: 0.7 }}>↗</span>
        </div>
        {description && (
          <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)" }}>{description}</div>
        )}
      </a>
    );
  }

  return null;
}

// ── Library resource card ─────────────────────────────────────────────────

function LibraryCard({
  resource,
  sectionColor,
  ar,
}: {
  resource: ApiLibraryResource;
  sectionColor: string;
  ar: boolean;
}) {
  const color = sectionColor || "var(--k-teal)";
  const title = ar ? resource.titleAr || resource.titleEn : resource.titleEn || resource.titleAr;
  const subtitle = ar ? resource.titleEn : resource.titleAr;
  const blocks = resource.blocks ?? [];
  const hasBlocks = blocks.length > 0;

  // Derive legacy icon only when no blocks
  const icon = resourceIcon(resource.resourceType);

  return (
    <div
      style={{
        background: "var(--k-bg-2)",
        border: "1px solid var(--k-divider)",
        borderRadius: "0.85rem",
        padding: "1.1rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.6rem",
        borderInlineStart: `3px solid ${color}`,
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem" }}>
        <span style={{ fontSize: "1.3rem", flexShrink: 0, marginTop: "0.05rem" }}>{icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--k-fg)", lineHeight: 1.3 }}>
            {title}
          </div>
          {subtitle && subtitle !== title && (
            <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.15rem" }}>
              {subtitle}
            </div>
          )}
        </div>
      </div>

      {/* Description (always show if present) */}
      {resource.description && (
        <p style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", margin: 0, lineHeight: 1.55 }}>
          {resource.description}
        </p>
      )}

      {/* Block-based body */}
      {hasBlocks && (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
          {blocks.map(block => (
            <BlockRenderer key={block.id} block={block} color={color} ar={ar} />
          ))}
        </div>
      )}

      {/* Legacy URL (shown only when no blocks) */}
      {!hasBlocks && resource.url && (
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
            alignSelf: "flex-start",
            marginTop: "0.1rem",
            padding: "0.3rem 0.85rem",
            background: `${color}15`,
            border: `1px solid ${color}50`,
            borderRadius: "0.45rem",
            color,
            fontSize: "0.78rem",
            fontWeight: 700,
            textDecoration: "none",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            cursor: "pointer",
          }}
        >
          {ar ? "فتح الرابط ↗" : "Open ↗"}
        </a>
      )}
    </div>
  );
}

// ── Library group section (collapsible) ───────────────────────────────────

function LibraryGroupSection({
  group,
  ar,
}: {
  group: ApiLibraryGroup;
  ar: boolean;
}) {
  const [open, setOpen] = useState(true);
  const { section } = group;
  const title = ar ? section.titleAr || section.titleEn : section.titleEn || section.titleAr;
  const color = section.color || "var(--k-teal)";

  return (
    <div
      style={{
        background: "var(--k-bg-2)",
        border: "1px solid var(--k-divider)",
        borderRadius: "1rem",
        overflow: "hidden",
      }}
    >
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: "0.75rem",
          padding: "1rem 1.25rem",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
          textAlign: ar ? "right" : "left",
        }}
      >
        <span
          style={{
            fontSize: "1.2rem",
            flexShrink: 0,
            width: 36,
            height: 36,
            borderRadius: "0.5rem",
            background: `${color}18`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {section.icon}
        </span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)" }}>{title}</div>
          <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.1rem" }}>
            {group.resources.length} {ar ? "مورد" : "resources"}
          </div>
        </div>
        <span
          style={{
            fontSize: "0.7rem",
            color: "var(--k-fg-faint)",
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 0.2s",
          }}
        >
          ▼
        </span>
      </button>
      {open && (
        <div
          style={{
            padding: "0 1.25rem 1.25rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "0.85rem",
          }}
        >
          {group.resources.map(r => (
            <LibraryCard key={r.id} resource={r} sectionColor={color} ar={ar} />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────

function EmptyState({ ar, icon, text }: { ar: boolean; icon: string; text: string }) {
  return (
    <div
      style={{
        padding: "3rem 1.5rem",
        textAlign: "center",
        background: "var(--k-bg-2)",
        border: "1px dashed var(--k-divider)",
        borderRadius: "1rem",
        color: "var(--k-fg-faint)",
        fontSize: "0.9rem",
      }}
    >
      <div style={{ fontSize: "2.5rem", marginBottom: "0.75rem" }}>{icon}</div>
      <div>{text}</div>
    </div>
  );
}

// ── Admin-pushed resources card ───────────────────────────────────────────

const CATEGORY_META: Record<string, { ar: string; en: string; icon: string; color: string }> = {
  type_specific:    { ar: "خاص بنوع المبادرة",   en: "Type-specific",       icon: "🎯", color: "#9b59b6" },
  track_specific:   { ar: "خاص بالمسارات",        en: "Track-specific",      icon: "🛤️", color: "#3498db" },
  general_leadership:{ ar: "القيادة العامة",      en: "Leadership",          icon: "🌟", color: "#1abc9c" },
  contact_support:  { ar: "التواصل والدعم",        en: "Contact & Support",   icon: "📞", color: "#e67e22" },
  templates:        { ar: "النماذج",              en: "Templates",           icon: "📄", color: "#27ae60" },
  custom:           { ar: "موارد إضافية",          en: "Additional",          icon: "➕", color: "var(--k-teal)" },
};

function DbResourceCard({
  resource,
  ar,
}: {
  resource: ApiInitiativeResource;
  ar: boolean;
}) {
  const meta =
    CATEGORY_META[resource.category ?? "custom"] ?? CATEGORY_META.custom;
  const color = meta.color;

  return (
    <div
      style={{
        background: "var(--k-bg-2)",
        border: "1px solid var(--k-divider)",
        borderRadius: "0.85rem",
        padding: "1.1rem 1.25rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.6rem",
        borderInlineStart: `3px solid ${color}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem" }}>
        <span style={{ fontSize: "1.3rem", flexShrink: 0, marginTop: "0.05rem" }}>{meta.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--k-fg)", lineHeight: 1.3 }}>
            {ar ? (resource.title || resource.titleEn) : (resource.titleEn || resource.title)}
          </div>
          {resource.titleEn && resource.title !== resource.titleEn && (
            <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.15rem" }}>
              {ar ? resource.titleEn : resource.title}
            </div>
          )}
        </div>
        <span
          style={{
            flexShrink: 0,
            fontSize: "0.65rem",
            fontWeight: 700,
            padding: "0.15rem 0.5rem",
            background: `${color}18`,
            color,
            border: `1px solid ${color}40`,
            borderRadius: "999px",
            whiteSpace: "nowrap",
          }}
        >
          {ar ? meta.ar : meta.en}
        </span>
      </div>
      {resource.description && (
        <p style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", margin: 0, lineHeight: 1.55 }}>
          {resource.description}
        </p>
      )}
      {resource.url && (
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.3rem",
            alignSelf: "flex-start",
            marginTop: "0.1rem",
            padding: "0.3rem 0.85rem",
            background: `${color}15`,
            border: `1px solid ${color}50`,
            borderRadius: "0.45rem",
            color,
            fontSize: "0.78rem",
            fontWeight: 700,
            textDecoration: "none",
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
          }}
        >
          {ar ? "فتح الرابط ↗" : "Open ↗"}
        </a>
      )}
    </div>
  );
}

// ── Add-resource form (admin only) ────────────────────────────────────────

function AddResourceForm({
  dashboard,
  ar,
  onAdded,
  onCancel,
}: {
  dashboard: ApiInitiativeDashboard;
  ar: boolean;
  onAdded: (r: ApiInitiativeResource) => void;
  onCancel: () => void;
}) {
  const [addTitle, setAddTitle] = useState("");
  const [addTitleEn, setAddTitleEn] = useState("");
  const [addDesc, setAddDesc] = useState("");
  const [addCategory, setAddCategory] = useState("general_leadership");
  const [addRelatedTrack, setAddRelatedTrack] = useState("");
  const [addUrl, setAddUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const tracks = dashboard.tracks ?? [];
  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.5rem 0.75rem",
    background: "var(--k-bg)",
    border: "1px solid var(--k-border)",
    borderRadius: "0.5rem",
    color: "var(--k-fg)",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.84rem",
    boxSizing: "border-box",
  };
  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    border: "none",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  async function handleSave() {
    if (!addTitle.trim()) { setError(ar ? "العنوان مطلوب" : "Title is required"); return; }
    setSaving(true);
    setError("");
    try {
      const created = await createInitiativeResource(dashboard.id, {
        title: addTitle.trim(),
        titleEn: addTitleEn.trim(),
        description: addDesc.trim(),
        category: addCategory,
        relatedTrack: addRelatedTrack || null,
        url: addUrl.trim() || null,
      });
      onAdded(created);
    } catch (e) {
      setError(e instanceof Error ? e.message : ar ? "حدث خطأ" : "An error occurred");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      style={{
        background: "var(--k-bg-2)",
        border: "1px solid var(--k-teal-45)",
        borderRadius: "1rem",
        padding: "1.25rem 1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
      }}
    >
      <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-teal)" }}>
        {ar ? "إضافة مورد جديد" : "Add New Resource"}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
        <div>
          <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
            {ar ? "العنوان (عربي) *" : "Title (Arabic) *"}
          </label>
          <input
            value={addTitle}
            onChange={e => setAddTitle(e.target.value)}
            placeholder={ar ? "عنوان المورد" : "Resource title"}
            style={inputStyle}
          />
        </div>
        <div>
          <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
            {ar ? "العنوان (إنجليزي)" : "Title (English)"}
          </label>
          <input
            value={addTitleEn}
            onChange={e => setAddTitleEn(e.target.value)}
            placeholder="Resource title"
            style={inputStyle}
          />
        </div>
      </div>
      <div>
        <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
          {ar ? "الوصف" : "Description"}
        </label>
        <textarea
          value={addDesc}
          onChange={e => setAddDesc(e.target.value)}
          rows={2}
          placeholder={ar ? "وصف مختصر…" : "Brief description…"}
          style={{ ...inputStyle, resize: "vertical" }}
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
        <div>
          <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
            {ar ? "الفئة" : "Category"}
          </label>
          <select value={addCategory} onChange={e => setAddCategory(e.target.value)} style={inputStyle}>
            {Object.entries(CATEGORY_META).map(([k, v]) => (
              <option key={k} value={k}>{ar ? v.ar : v.en}</option>
            ))}
          </select>
        </div>
        {tracks.length > 0 && (
          <div>
            <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
              {ar ? "المسار المرتبط (اختياري)" : "Related Track (optional)"}
            </label>
            <select value={addRelatedTrack} onChange={e => setAddRelatedTrack(e.target.value)} style={inputStyle}>
              <option value="">{ar ? "— لا يوجد —" : "— None —"}</option>
              {tracks.map(tk => {
                const td = TRACK_PLACEHOLDER_DATA[tk];
                return (
                  <option key={tk} value={tk}>
                    {ar ? (td?.nameAr ?? tk) : (td?.nameEn ?? tk)}
                  </option>
                );
              })}
            </select>
          </div>
        )}
      </div>
      <div>
        <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
          {ar ? "رابط المورد (اختياري)" : "Resource URL (optional)"}
        </label>
        <input
          value={addUrl}
          onChange={e => setAddUrl(e.target.value)}
          placeholder="https://..."
          dir="ltr"
          style={inputStyle}
        />
      </div>
      {error && (
        <div style={{ padding: "0.5rem 0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.45rem", color: "var(--k-c-orange)", fontSize: "0.82rem" }}>
          {error}
        </div>
      )}
      <div style={{ display: "flex", gap: "0.65rem" }}>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{ ...btnBase, padding: "0.55rem 1.25rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.84rem", opacity: saving ? 0.7 : 1 }}
        >
          {saving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "حفظ" : "Save")}
        </button>
        <button
          onClick={onCancel}
          style={{ ...btnBase, padding: "0.55rem 1.25rem", background: "var(--k-bg-3)", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem" }}
        >
          {ar ? "إلغاء" : "Cancel"}
        </button>
      </div>
    </div>
  );
}

// ── Tab pill ──────────────────────────────────────────────────────────────

function Tab({
  id,
  active,
  label,
  count,
  onClick,
}: {
  id: string;
  active: boolean;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        cursor: "pointer",
        padding: "0.5rem 1.1rem",
        background: active ? "var(--k-teal-18)" : "transparent",
        border: active ? "1.5px solid var(--k-teal-45)" : "1.5px solid transparent",
        borderRadius: "999px",
        color: active ? "var(--k-teal)" : "var(--k-fg-60)",
        fontSize: "0.85rem",
        fontWeight: active ? 700 : 500,
        display: "flex",
        alignItems: "center",
        gap: "0.4rem",
        transition: "all 0.15s",
      }}
    >
      {label}
      {count !== undefined && (
        <span
          style={{
            background: active ? "var(--k-teal)" : "var(--k-bg-3)",
            color: active ? "#fff" : "var(--k-fg-muted)",
            borderRadius: "999px",
            fontSize: "0.68rem",
            fontWeight: 700,
            padding: "0.05rem 0.4rem",
            minWidth: "1.2rem",
            textAlign: "center",
          }}
        >
          {count}
        </span>
      )}
    </button>
  );
}

// ── Main export ───────────────────────────────────────────────────────────

export default function ResourcesSection({ dashboard, isAdmin = false }: ResourcesProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [activeTab, setActiveTab] = useState<"general" | "personalized" | "admin">("general");

  // Library (general + personalized)
  const [library, setLibrary] = useState<ApiDashboardLibrary | null>(null);
  const [libraryLoading, setLibraryLoading] = useState(true);
  const [libraryError, setLibraryError] = useState("");

  // Admin-pushed per-dashboard resources
  const [dbResources, setDbResources] = useState<ApiInitiativeResource[]>([]);
  const [dbLoading, setDbLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchDashboardLibrary(dashboard.id)
      .then(data => {
        if (!cancelled) { setLibrary(data); setLibraryLoading(false); }
      })
      .catch(() => {
        if (!cancelled) { setLibraryError(ar ? "تعذّر تحميل المكتبة" : "Failed to load library"); setLibraryLoading(false); }
      });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  useEffect(() => {
    let cancelled = false;
    fetchInitiativeResources(dashboard.id)
      .then(data => { if (!cancelled) setDbResources(data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setDbLoading(false); });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    border: "none",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

  const generalCount = library?.general.reduce((s, g) => s + g.resources.length, 0);
  const personalizedCount = library?.personalized.reduce((s, g) => s + g.resources.length, 0);
  const adminCount = dbResources.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
        <div>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "var(--k-teal)", textTransform: "uppercase", marginBottom: "0.3rem" }}>
            {ar ? "المكتبة" : "Library"}
          </div>
          <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
            {ar ? "مكتبة الموارد" : "Resource Library"}
          </h2>
          <p style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", margin: "0.3rem 0 0" }}>
            {ar
              ? "مراجع وأدلة ونماذج لدعم عمل فريقك طوال مراحل المبادرة"
              : "References, guides, and templates to support your team throughout all initiative phases"}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => { setShowAddForm(o => !o); setActiveTab("admin"); }}
            style={{
              ...btnBase,
              marginInlineStart: "auto",
              padding: "0.5rem 1.1rem",
              background: showAddForm ? "var(--k-bg-3)" : "var(--k-teal-18)",
              border: `1px solid ${showAddForm ? "var(--k-border)" : "var(--k-teal-45)"}`,
              color: showAddForm ? "var(--k-fg-muted)" : "var(--k-teal)",
              fontSize: "0.82rem",
            }}
          >
            {showAddForm ? (ar ? "إلغاء" : "Cancel") : (ar ? "+ إضافة مورد" : "+ Add Resource")}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <Tab
          id="general"
          active={activeTab === "general"}
          label={ar ? "التعلم العام" : "General Learnings"}
          count={generalCount}
          onClick={() => setActiveTab("general")}
        />
        <Tab
          id="personalized"
          active={activeTab === "personalized"}
          label={ar ? "التعلم المخصص" : "Personalized Learnings"}
          count={personalizedCount}
          onClick={() => setActiveTab("personalized")}
        />
        <Tab
          id="admin"
          active={activeTab === "admin"}
          label={ar ? "الموارد" : "Resources"}
          count={adminCount > 0 ? adminCount : undefined}
          onClick={() => setActiveTab("admin")}
        />
      </div>

      {/* ── Tab: General Learnings ── */}
      {activeTab === "general" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {libraryLoading ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>
              {ar ? "جاري التحميل…" : "Loading…"}
            </div>
          ) : libraryError ? (
            <div style={{ padding: "1rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)", fontSize: "0.85rem" }}>
              {libraryError}
            </div>
          ) : library && library.general.length > 0 ? (
            library.general.map(group => (
              <LibraryGroupSection key={group.section.id} group={group} ar={ar} />
            ))
          ) : (
            <EmptyState
              ar={ar}
              icon="📚"
              text={ar ? "لا توجد موارد عامة حتى الآن — سيضيفها المشرفون قريباً" : "No general resources yet — admins will add them soon"}
            />
          )}
        </div>
      )}

      {/* ── Tab: Personalized Learnings ── */}
      {activeTab === "personalized" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {libraryLoading ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>
              {ar ? "جاري التحميل…" : "Loading…"}
            </div>
          ) : libraryError ? (
            <div style={{ padding: "1rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.75rem", color: "var(--k-c-orange)", fontSize: "0.85rem" }}>
              {libraryError}
            </div>
          ) : library && library.personalized.length > 0 ? (
            library.personalized.map(group => (
              <LibraryGroupSection key={group.section.id} group={group} ar={ar} />
            ))
          ) : (
            <EmptyState
              ar={ar}
              icon="🎯"
              text={ar ? "لا توجد موارد مخصصة لنوع ومسارات مبادرتك بعد" : "No personalized resources for your initiative type and tracks yet"}
            />
          )}
        </div>
      )}

      {/* ── Tab: Admin-pushed Resources ── */}
      {activeTab === "admin" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {isAdmin && showAddForm && (
            <AddResourceForm
              dashboard={dashboard}
              ar={ar}
              onAdded={r => { setDbResources(prev => [...prev, r]); setShowAddForm(false); }}
              onCancel={() => setShowAddForm(false)}
            />
          )}
          {dbLoading ? (
            <div style={{ padding: "2rem", textAlign: "center", color: "var(--k-fg-faint)", fontSize: "0.9rem" }}>
              {ar ? "جاري التحميل…" : "Loading…"}
            </div>
          ) : dbResources.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "0.85rem" }}>
              {dbResources.map(r => (
                <DbResourceCard key={r.id} resource={r} ar={ar} />
              ))}
            </div>
          ) : (
            !showAddForm && (
              <EmptyState
                ar={ar}
                icon="➕"
                text={ar ? "لم يُضف المشرفون موارد خاصة بهذه اللوحة بعد" : "No admin-added resources for this dashboard yet"}
              />
            )
          )}
        </div>
      )}
    </div>
  );
}
