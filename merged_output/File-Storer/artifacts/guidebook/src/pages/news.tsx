import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { fetchNews } from "@/lib/api";
import type { NewsArticle } from "@workspace/api-zod";

const CATEGORY_COLORS: Record<string, { bg: string; color: string }> = {
  أكاديمي: { bg: "var(--k-c-blue-bg)", color: "var(--k-c-blue)" },
  مبادرات: { bg: "var(--k-c-teal-bg)", color: "var(--k-c-teal)" },
  خدمات: { bg: "var(--k-c-indigo-bg)", color: "var(--k-c-indigo)" },
  فعاليات: { bg: "var(--k-c-purple-bg)", color: "var(--k-c-purple)" },
  مالي: { bg: "var(--k-c-amber-bg)", color: "var(--k-c-amber)" },
  "رعاية الطلاب": { bg: "var(--k-c-pink-bg)", color: "var(--k-c-pink)" },
};

function formatDate(dateStr: string): string {
  try {
    return new Intl.DateTimeFormat("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(dateStr));
  } catch {
    return dateStr;
  }
}

function CategoryBadge({ category }: { category: string }) {
  const colors = CATEGORY_COLORS[category] ?? {
    bg: "var(--k-c-blue-bg)",
    color: "var(--k-c-blue)",
  };
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0.2rem 0.75rem",
        borderRadius: "999px",
        fontSize: "0.72rem",
        fontWeight: 600,
        background: colors.bg,
        color: colors.color,
        letterSpacing: "0.01em",
      }}
    >
      {category}
    </span>
  );
}

function ArticleCard({ article }: { article: NewsArticle }) {
  return (
    <div
      className="glass-card"
      style={{
        borderRadius: "1.25rem",
        padding: "1.5rem 1.75rem",
        direction: "rtl",
        display: "flex",
        flexDirection: "column",
        gap: "0.6rem",
        transition: "box-shadow 200ms ease, transform 200ms ease",
        cursor: "default",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          flexWrap: "wrap",
        }}
      >
        <CategoryBadge category={article.category} />
        <span
          style={{
            fontSize: "0.78rem",
            color: "var(--k-fg-muted)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatDate(article.date)}
        </span>
      </div>

      <h2
        style={{
          fontFamily: "'KFUPM Display', sans-serif",
          fontWeight: 700,
          fontSize: "1.05rem",
          color: "var(--k-fg)",
          lineHeight: 1.5,
          margin: 0,
        }}
      >
        {article.title}
      </h2>

      <p
        style={{
          fontSize: "0.88rem",
          color: "var(--k-fg-muted)",
          lineHeight: 1.8,
          margin: 0,
        }}
      >
        {article.summary}
      </p>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div
      className="glass-card"
      style={{
        borderRadius: "1.25rem",
        padding: "1.5rem 1.75rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
      }}
    >
      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
        <div
          style={{
            width: 64,
            height: 22,
            borderRadius: 999,
            background: "var(--k-surface-2)",
            opacity: 0.5,
          }}
        />
        <div
          style={{
            width: 90,
            height: 16,
            borderRadius: 8,
            background: "var(--k-surface-2)",
            opacity: 0.35,
            marginRight: "auto",
          }}
        />
      </div>
      <div
        style={{
          height: 20,
          width: "70%",
          borderRadius: 8,
          background: "var(--k-surface-2)",
          opacity: 0.45,
        }}
      />
      <div
        style={{
          height: 14,
          width: "100%",
          borderRadius: 8,
          background: "var(--k-surface-2)",
          opacity: 0.3,
        }}
      />
      <div
        style={{
          height: 14,
          width: "85%",
          borderRadius: 8,
          background: "var(--k-surface-2)",
          opacity: 0.25,
        }}
      />
    </div>
  );
}

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchNews()
      .then((data) => {
        setArticles(data);
        setLoading(false);
      })
      .catch((err: Error) => {
        setError(err.message ?? "حدث خطأ أثناء تحميل الأخبار");
        setLoading(false);
      });
  }, []);

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--k-bg)",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
      }}
    >
      <Navbar />

      <main
        style={{
          flex: 1,
          maxWidth: 720,
          width: "100%",
          margin: "0 auto",
          padding: "2.5rem 1.25rem 4rem",
        }}
      >
        <div
          style={{
            direction: "rtl",
            marginBottom: "2rem",
          }}
        >
          <h1
            style={{
              fontFamily: "'KFUPM Display', sans-serif",
              fontWeight: 700,
              fontSize: "2rem",
              color: "var(--k-fg)",
              margin: 0,
              letterSpacing: "-0.02em",
            }}
          >
            الأخبار والمستجدات
          </h1>
          <p
            style={{
              fontSize: "0.9rem",
              color: "var(--k-fg-muted)",
              marginTop: "0.4rem",
              lineHeight: 1.6,
            }}
          >
            آخر الإعلانات والفعاليات الطلابية
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {loading &&
            Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}

          {!loading && error && (
            <div
              className="glass-card"
              style={{
                borderRadius: "1.25rem",
                padding: "2rem",
                textAlign: "center",
                direction: "rtl",
                color: "var(--k-fg-muted)",
                fontSize: "0.9rem",
              }}
            >
              {error}
            </div>
          )}

          {!loading &&
            !error &&
            articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}

          {!loading && !error && articles.length === 0 && (
            <div
              className="glass-card"
              style={{
                borderRadius: "1.25rem",
                padding: "2rem",
                textAlign: "center",
                direction: "rtl",
                color: "var(--k-fg-muted)",
                fontSize: "0.9rem",
              }}
            >
              لا توجد أخبار حالياً
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
