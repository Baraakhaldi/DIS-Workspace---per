import React from "react";
import { Block, ColumnDef, getFontStyle, ImageWidth, CardSize } from "@/types/blocks";

const MULTI_PALETTE = [
  { color: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", border: "var(--k-c-indigo-border)" },
  { color: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   border: "var(--k-c-teal-border)"   },
  { color: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  border: "var(--k-c-amber-border)"  },
  { color: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", border: "var(--k-c-purple-border)" },
  { color: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", border: "var(--k-c-orange-border)" },
  { color: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   border: "var(--k-c-blue-border)"   },
  { color: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   border: "var(--k-c-pink-border)"   },
];

const IMAGE_WIDTH_MAP: Record<ImageWidth, string> = {
  full: "100%",
  lg: "75%",
  md: "50%",
  sm: "33%",
};

const CARD_HEIGHT_MAP: Record<CardSize, string> = {
  sm: "120px",
  md: "200px",
  lg: "300px",
  xl: "400px",
};

interface BlockRendererProps {
  blocks: Block[];
  onNavigate?: (subPageId: string) => void;
}

function renderSingleBlock(block: Block, onNavigate?: (subPageId: string) => void, blockIndex = 0): React.ReactNode {
  const fontStyle = getFontStyle(block.font);
  const color = block.color || undefined;
  const align = block.align || "left";
  const weight = block.bold ? 700 : undefined;
  const fontItalic = block.italic ? "italic" : undefined;

  const baseStyle: React.CSSProperties = {
    fontFamily: fontStyle !== "inherit" ? fontStyle : undefined,
    color,
    textAlign: align,
    fontWeight: weight,
    fontStyle: fontItalic,
  };

  const sizeMap: Record<string, string> = {
    xs: "0.75rem",
    sm: "0.875rem",
    base: "1rem",
    lg: "1.125rem",
    xl: "1.25rem",
    "2xl": "1.5rem",
    "3xl": "1.875rem",
  };

  if (block.size && sizeMap[block.size]) {
    baseStyle.fontSize = sizeMap[block.size];
  }

  switch (block.type) {
    case "paragraph":
      return (
        <p
          key={block.id}
          className="text-muted-foreground leading-relaxed mb-4"
          style={baseStyle}
        >
          {block.content}
        </p>
      );

    case "heading":
      return (
        <h2
          key={block.id}
          className="text-2xl font-bold mb-3 text-foreground"
          style={{ ...baseStyle, fontSize: baseStyle.fontSize || "1.5rem" }}
        >
          {block.content}
        </h2>
      );

    case "subheading":
      return (
        <h3
          key={block.id}
          className="text-lg font-semibold mb-2 text-foreground"
          style={{ ...baseStyle, fontSize: baseStyle.fontSize || "1.125rem" }}
        >
          {block.content}
        </h3>
      );

    case "list":
      return (
        <ul key={block.id} className="space-y-2 mb-4 pl-0 list-none" style={baseStyle}>
          {(block.items || []).map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-muted-foreground">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );

    case "ordered-list":
      return (
        <ol key={block.id} className="space-y-3 mb-4 list-none pl-0" style={baseStyle}>
          {(block.items || []).map((item, i) => {
            const p = MULTI_PALETTE[i % MULTI_PALETTE.length];
            return (
              <li key={i} className="flex items-start gap-3 text-muted-foreground">
                <span
                  className="font-mono text-xs font-bold flex-shrink-0 rounded-md px-1.5 py-0.5 mt-0.5"
                  style={{
                    color: p.color,
                    background: p.bg,
                    border: `1px solid ${p.border}`,
                    minWidth: "2rem",
                    textAlign: "center",
                    letterSpacing: "0.04em",
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            );
          })}
        </ol>
      );

    case "quote":
      return (
        <blockquote
          key={block.id}
          className="border-l-4 border-primary pl-6 my-6 italic text-lg text-muted-foreground"
          style={baseStyle}
        >
          {block.content}
        </blockquote>
      );

    case "divider":
      return (
        <hr
          key={block.id}
          className="my-6 border-border"
        />
      );

    case "highlight-box": {
      const hp = MULTI_PALETTE[blockIndex % MULTI_PALETTE.length];
      const OLD_BOX_DEFAULTS = ["hsl(var(--card))", "hsl(var(--primary))", "#E8F4F5", ""];
      const useCustomBg = block.boxColor && !OLD_BOX_DEFAULTS.includes(block.boxColor);
      return (
        <div
          key={block.id}
          className="p-5 rounded-lg mb-4"
          style={{
            backgroundColor: useCustomBg ? block.boxColor : hp.bg,
            borderLeft: `4px solid ${hp.color}`,
            border: `1px solid ${hp.border}`,
            borderLeftWidth: "4px",
            borderLeftColor: hp.color,
          }}
        >
          <p style={{ ...baseStyle, margin: 0 }}>{block.content}</p>
        </div>
      );
    }

    case "badge": {
      const bp = MULTI_PALETTE[blockIndex % MULTI_PALETTE.length];
      const OLD_BADGE_DEFAULTS = ["hsl(var(--primary))", "#115F66", "#1AABB5", "#E8F4F5", ""];
      const useCustomBadgeBg = block.boxColor && !OLD_BADGE_DEFAULTS.includes(block.boxColor);
      const useCustomBadgeColor = block.color && !["#115F66", "#fff", "#ffffff", ""].includes(block.color);
      return (
        <span
          key={block.id}
          className="inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-widest uppercase mb-4"
          style={{
            ...baseStyle,
            backgroundColor: useCustomBadgeBg ? block.boxColor : bp.bg,
            color: useCustomBadgeColor ? block.color : bp.color,
            border: `1px solid ${bp.border}`,
          }}
        >
          {block.content}
        </span>
      );
    }

    case "columns": {
      const cols = (block.columns as ColumnDef[] | undefined) ?? [];
      const count = block.columnCount ?? 2;
      const colBlockIdx = blockIndex;
      return (
        <div
          key={block.id}
          className="grid gap-4 mb-4"
          style={{ gridTemplateColumns: `repeat(${count}, 1fr)` }}
        >
          {cols.map((col, colI) => (
            <div key={col.id} className="flex flex-col gap-1">
              {col.blocks.map((b, bI) => (
                <React.Fragment key={b.id}>
                  {renderSingleBlock(b, onNavigate, colBlockIdx + colI * 10 + bI)}
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      );
    }

    case "button": {
      const variant = block.buttonVariant ?? "filled";
      const btnColor = block.boxColor || "#115F66";
      const textColor = block.color || "#fff";
      const label = block.label || "Button";
      const isCard = block.cardMode === "card";

      const handleClick = () => {
        if (block.linkType === "subpage" && block.subPageId && onNavigate) {
          onNavigate(block.subPageId);
        } else if (block.href) {
          window.open(block.href, "_blank", "noopener,noreferrer");
        }
      };

      /* ─── CARD mode ─── */
      if (isCard) {
        const cardHeight = CARD_HEIGHT_MAP[block.cardSize ?? "md"];
        const hasImage = Boolean(block.src);
        const radius = block.rounded !== false ? "12px" : "0";

        return (
          <div key={block.id} className="mb-0 w-full" style={{ textAlign: align }}>
            <button
              onClick={handleClick}
              className="w-full group overflow-hidden text-left transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl active:scale-[0.99]"
              style={{
                borderRadius: radius,
                backgroundColor: btnColor,
                minHeight: cardHeight,
                maxHeight: "min(60vh, 480px)",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                cursor: "pointer",
                border: "none",
                padding: 0,
              }}
            >
              {/* Cover image */}
              {hasImage && (
                <div style={{ flex: "1 1 0", overflow: "hidden", position: "relative" }}>
                  <img
                    src={block.src}
                    alt={label}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: (block.objectFit as React.CSSProperties["objectFit"]) ?? "cover",
                      display: "block",
                      transition: "transform 0.4s ease",
                    }}
                    className="group-hover:scale-105"
                  />
                  <div
                    className="absolute inset-0"
                    style={{ background: "linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 60%)" }}
                  />
                </div>
              )}
              {/* Text section */}
              <div
                style={{
                  padding: "14px 18px",
                  flexShrink: 0,
                  fontFamily: fontStyle !== "inherit" ? fontStyle : "'IBM Plex Sans', sans-serif",
                  color: textColor,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: baseStyle.fontSize || "1rem", lineHeight: 1.3 }}>
                  {label}
                </div>
                {block.content && (
                  <div
                    style={{
                      fontSize: "0.8rem",
                      marginTop: "4px",
                      opacity: 0.7,
                      lineHeight: 1.5,
                    }}
                  >
                    {block.content}
                  </div>
                )}
              </div>
            </button>
          </div>
        );
      }

      /* ─── BUTTON mode (default) ─── */
      const btnStyle: React.CSSProperties =
        variant === "filled"
          ? { backgroundColor: btnColor, color: textColor, border: "none" }
          : variant === "outline"
          ? { backgroundColor: "transparent", color: btnColor, border: `2px solid ${btnColor}` }
          : { backgroundColor: "transparent", color: btnColor, border: "none", textDecoration: "underline" };

      return (
        <div
          key={block.id}
          className="mb-4"
          style={{ textAlign: align }}
        >
          <button
            onClick={handleClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold transition-opacity hover:opacity-80 active:opacity-60"
            style={{
              ...btnStyle,
              fontFamily: fontStyle !== "inherit" ? fontStyle : undefined,
              fontSize: baseStyle.fontSize || "0.9rem",
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        </div>
      );
    }

    case "image": {
      const imgWidth = IMAGE_WIDTH_MAP[block.imageWidth ?? "full"];
      const imgAlign = block.align ?? "center";
      const justifyMap: Record<string, string> = { left: "flex-start", center: "center", right: "flex-end" };

      return (
        <div
          key={block.id}
          className="mb-4"
          style={{ display: "flex", flexDirection: "column", alignItems: justifyMap[imgAlign] }}
        >
          {block.src ? (
            <img
              src={block.src}
              alt={block.content || ""}
              style={{
                width: imgWidth,
                maxWidth: "100%",
                objectFit: block.objectFit ?? "cover",
                borderRadius: block.rounded ? "12px" : "0",
                display: "block",
              }}
            />
          ) : (
            <div
              className="flex items-center justify-center text-muted-foreground/40 text-sm border border-dashed border-border"
              style={{ width: imgWidth, maxWidth: "100%", minHeight: "120px", borderRadius: block.rounded ? "12px" : "0" }}
            >
              No image
            </div>
          )}
          {block.content && (
            <p
              className="mt-2 text-sm text-muted-foreground italic"
              style={{ ...baseStyle, textAlign: imgAlign as React.CSSProperties["textAlign"], width: imgWidth, maxWidth: "100%" }}
            >
              {block.content}
            </p>
          )}
        </div>
      );
    }

    case "table": {
      const headers = block.tableHeaders ?? [];
      const rows = block.tableRows ?? [];
      const colCount = Math.max(headers.length, ...rows.map((r) => r.length), 1);
      const fontStyle = getFontStyle(block.font);
      const striped = block.tableStriped !== false;
      const bordered = block.tableBordered !== false;

      const cellBase: React.CSSProperties = {
        padding: "10px 14px",
        fontSize: "0.875rem",
        textAlign: "left",
        fontFamily: fontStyle !== "inherit" ? fontStyle : undefined,
        color: block.color || undefined,
        borderBottom: bordered ? "1px solid hsl(var(--border))" : undefined,
        borderRight: bordered ? "1px solid hsl(var(--border))" : undefined,
      };

      return (
        <div key={block.id} className="mb-4 w-full overflow-x-auto rounded-xl border border-border">
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            {headers.length > 0 && (
              <thead>
                <tr style={{ backgroundColor: "hsl(var(--primary))" }}>
                  {Array.from({ length: colCount }, (_, ci) => (
                    <th
                      key={ci}
                      style={{
                        ...cellBase,
                        color: "hsl(var(--primary-foreground))",
                        fontWeight: 700,
                        fontFamily: fontStyle !== "inherit" ? fontStyle : "'KFUPM Display', sans-serif",
                        borderRight: bordered && ci < colCount - 1 ? "1px solid rgba(255,255,255,0.2)" : undefined,
                        borderBottom: undefined,
                      }}
                    >
                      {headers[ci] ?? ""}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((row, ri) => (
                <tr
                  key={ri}
                  style={{
                    backgroundColor:
                      striped && ri % 2 === 1
                        ? "hsl(var(--muted))"
                        : "transparent",
                  }}
                >
                  {Array.from({ length: colCount }, (_, ci) => (
                    <td
                      key={ci}
                      style={{
                        ...cellBase,
                        borderRight: bordered && ci < colCount - 1 ? "1px solid hsl(var(--border))" : undefined,
                        borderBottom: bordered && ri < rows.length - 1 ? "1px solid hsl(var(--border))" : undefined,
                      }}
                    >
                      {row[ci] ?? ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "spacer":
      return (
        <div
          key={block.id}
          style={{ height: `${block.spacerHeight ?? 40}px` }}
          aria-hidden="true"
        />
      );

    default:
      return null;
  }
}

export function BlockRenderer({ blocks, onNavigate }: BlockRendererProps) {
  if (!blocks || blocks.length === 0) {
    return (
      <p className="text-muted-foreground italic">No content yet.</p>
    );
  }

  return (
    <div className="flex flex-col h-full max-w-3xl">
      <div className="prose prose-lg prose-dark max-w-none space-y-5">
        {blocks.map((block, index) => (
          <React.Fragment key={block.id}>
            {renderSingleBlock(block, onNavigate, index)}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
