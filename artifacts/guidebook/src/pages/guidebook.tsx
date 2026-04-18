import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { getUserSession } from "@/pages/sign-in-up";

// ─── PAL 7-colour rotating palette ────────────────────────────────────────────

const PAL = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
] as const;

// ─── Chapter / section index data ─────────────────────────────────────────────

type Subsection = {
  id: string;
  title: string;
};

type Section = {
  id: string;
  title: string;
  desc: string;
  href?: string;
  subsections?: Subsection[];
};

type Chapter = {
  num: number;
  title: string;
  subtitle: string;
  sections: Section[];
};

const CHAPTERS: Chapter[] = [
  {
    num: 1,
    title: "المقدمة",
    subtitle: "نظرة عامة على الدليل وأهدافه",
    sections: [
      {
        id: "1.1",
        title: "صفحة المقدمة",
        desc: "مدخل إلى دليل القائد وما يمكن توقعه من هذا الكتيب الشامل.",
      },
    ],
  },
  {
    num: 2,
    title: "أسس انسجام العمادة",
    subtitle: "الركائز التي تقوم عليها وحدة العمادة وتماسكها",
    sections: [
      {
        id: "2.1",
        title: "إعداد الميزانية",
        desc: "التخطيط المالي للحدث وتوزيع الموارد بما يضمن تحقيق الأهداف ضمن الإمكانات المتاحة.",
        href: "/guidebook/chapter-2/budget-setup",
        subsections: [
          { id: "2.1.1", title: "التخطيط للميزانية" },
          { id: "2.1.2", title: "البنود الأساسية وغير الأساسية" },
          { id: "2.1.3", title: "أفضل وأسوأ السيناريوهات" },
          { id: "2.1.4", title: "عرض الاحتياجات بشكل مقنع" },
        ],
      },
      {
        id: "2.2",
        title: "إطار الأدوار والمسؤوليات",
        desc: "تحديد الأدوار بوضوح وتوزيع المسؤوليات لضمان المساءلة وتجنّب تداخل المهام.",
        subsections: [
          { id: "2.2.1", title: "تحديد الأدوار" },
          { id: "2.2.2", title: "تحديد المسؤوليات" },
          { id: "2.2.3", title: "مصفوفة توزيع المسؤوليات (RAM)" },
          { id: "2.2.4", title: "مؤشرات الأداء الرئيسية (KPIs)" },
          { id: "2.2.5", title: "الجدول التنفيذي" },
        ],
      },
      {
        id: "2.3",
        title: "آلية التواصل ومصفوفة التصعيد",
        desc: "إرساء قنوات تواصل فعّالة وبروتوكولات تصعيد واضحة تحافظ على انسيابية العمل.",
        subsections: [
          { id: "2.3.1", title: "تدفق التواصل" },
          { id: "2.3.2", title: "مستويات التصعيد" },
          { id: "2.3.3", title: "بنية المصفوفة" },
          { id: "2.3.4", title: "الإبلاغ عن المشكلات وحلها" },
        ],
      },
    ],
  },
  {
    num: 3,
    title: "هيكل الفريق",
    subtitle: "بناء فريق متكامل الأدوار ومتناسق العمل",
    sections: [
      {
        id: "3.1",
        title: "من الرؤية إلى الوظائف: تقييم احتياجاتك",
        desc: "ترجمة رؤية الحدث إلى وظائف وأدوار محددة تنبثق من متطلبات المشروع الحقيقية.",
        subsections: [
          { id: "3.1.1", title: "فهم رؤية الحدث" },
          { id: "3.1.2", title: "تحديد الوظائف المطلوبة" },
          { id: "3.1.3", title: "تقييم احتياجات الفريق" },
        ],
      },
      {
        id: "3.2",
        title: "الفرق متعددة الوظائف مقابل الفرق الوظيفية",
        desc: "مقارنة نماذج تشكيل الفرق واختيار الأنسب بحسب طبيعة الحدث وأهدافه.",
        subsections: [
          { id: "3.2.1", title: "الفرق متعددة الوظائف" },
          { id: "3.2.2", title: "الفرق الوظيفية" },
          { id: "3.2.3", title: "الملكية الشاملة من البداية إلى النهاية" },
        ],
      },
      {
        id: "3.3",
        title: "القائد المتحفز",
        desc: "السمات والممارسات التي تميّز القائد المؤثر في فريقه وتجعله نموذجًا يُحتذى.",
        subsections: [
          { id: "3.3.1", title: "العقلية القيادية وتحديد الاتجاه" },
          { id: "3.3.2", title: "بين الكفاءة والتحفيز" },
          { id: "3.3.3", title: "الملكية والمساءلة" },
          { id: "3.3.4", title: "صناديق ملكية الوظائف" },
          { id: "3.3.5", title: "تحديد الأولويات وإدارة التدفق" },
          { id: "3.3.6", title: "حماية الجودة والهوية" },
          { id: "3.3.7", title: "إزالة العوائق" },
          { id: "3.3.8", title: "تحفيز الفريق وإشراكه" },
        ],
      },
    ],
  },
  {
    num: 4,
    title: "مقدمة في إدارة المشاريع",
    subtitle: "المبادئ والأدوات الأساسية لإدارة المشاريع بكفاءة",
    sections: [
      {
        id: "4.1",
        title: "دورة حياة المشروع",
        desc: "المراحل المتسلسلة التي يمر بها أي مشروع من البداية حتى الإغلاق وآليات الانتقال بينها.",
        subsections: [
          { id: "4.1.1", title: "مراحل المشروع" },
          { id: "4.1.2", title: "بوابات المشروع" },
          { id: "4.1.3", title: "نقاط اتخاذ القرار" },
        ],
      },
      {
        id: "4.2",
        title: "سير العمل مع DSA",
        desc: "توافق سير العمل مع متطلبات وتوقعات DSA لضمان تحقيق معايير الجودة المطلوبة.",
        subsections: [
          { id: "4.2.1", title: "مواءمة سير العمل مع احتياجات DSA" },
          { id: "4.2.2", title: "متطلبات فعالية القادة" },
          { id: "4.2.3", title: "احتياجات وتوقعات DSA" },
        ],
      },
      {
        id: "4.3",
        title: "تفصيل سير العمل",
        desc: "الغوص في تفاصيل العمليات وتسلسل المهام باستخدام الأساليب والأدوات المناسبة.",
        subsections: [
          { id: "4.3.1", title: "الأساليب والبرامج" },
          { id: "4.3.2", title: "رسم العمليات" },
          { id: "4.3.3", title: "تسلسل المهام" },
        ],
      },
      {
        id: "4.4",
        title: "تطوير القيادة",
        desc: "نماذج وممارسات التعلم المستمر التي تُنمّي كفاءة القائد وتُعزّز قدرته على قيادة التغيير.",
        subsections: [
          { id: "4.4.1", title: "التعلم المستمر" },
          { id: "4.4.2", title: "تعليم الآخرين" },
          { id: "4.4.3", title: "نموذج ADKAR" },
        ],
      },
    ],
  },
  {
    num: 5,
    title: "مسؤوليات الفريق",
    subtitle: "المهام الجوهرية الموزّعة على لجان الفريق طوال رحلة المشروع",
    sections: [
      {
        id: "5.1",
        title: "القادة ومديرو المشروع",
        desc: "الإشراف الشامل على المشروع وضمان التنسيق بين اللجان والتوثيق الدقيق للمخرجات.",
        subsections: [
          { id: "5.1.1", title: "الإشراف العام على المشروع" },
          { id: "5.1.2", title: "إدارة الجدول الزمني والمعالم" },
          { id: "5.1.3", title: "التنسيق بين اللجان" },
          { id: "5.1.4", title: "التوثيق والتقارير" },
        ],
      },
      {
        id: "5.2",
        title: "لجنة العمليات",
        desc: "تنفيذ يوم الحدث وإدارة سيره الميداني بما يضمن تجربة سلسة لجميع المشاركين.",
        subsections: [
          { id: "5.2.1", title: "تنفيذ يوم الحدث" },
          { id: "5.2.2", title: "إدارة سير الحدث" },
        ],
      },
      {
        id: "5.3",
        title: "لجنة اللوجستيات",
        desc: "إدارة الموارد المادية والنقل والإقامة وجميع المستلزمات اللازمة لنجاح الحدث.",
        subsections: [
          { id: "5.3.1", title: "إدارة الموارد" },
          { id: "5.3.2", title: "النقل والإقامة" },
          { id: "5.3.3", title: "إدارة المستلزمات والمعدات" },
        ],
      },
      {
        id: "5.4",
        title: "لجنة التسويق",
        desc: "الترويج للحدث وبناء هويته البصرية وتنفيذ الحملات التسويقية الميدانية والرقمية.",
        subsections: [
          { id: "5.4.1", title: "الترويج للفعالية" },
          { id: "5.4.2", title: "الهوية البصرية والعلامة التجارية" },
          { id: "5.4.3", title: "التصميم والعمل الإبداعي" },
          { id: "5.4.4", title: "التسويق الميداني" },
        ],
      },
      {
        id: "5.5",
        title: "لجنة العلاقات العامة",
        desc: "إدارة صورة الحدث وعلاقاته الإعلامية وضمان تغطية إعلامية واسعة وإيجابية.",
        subsections: [
          { id: "5.5.1", title: "صورة الحدث وسمعته" },
          { id: "5.5.2", title: "العلاقات الإعلامية والتغطية الصحفية" },
          { id: "5.5.3", title: "البيانات الصحفية والمواد الإعلامية" },
          { id: "5.5.4", title: "شؤون المتحدثين" },
        ],
      },
      {
        id: "5.6",
        title: "لجنة التقنية",
        desc: "توفير البنية التقنية للحدث من صوت وإضاءة وبث مباشر ودعم تقنية المعلومات.",
        subsections: [
          { id: "5.6.1", title: "الصوت والإضاءة" },
          { id: "5.6.2", title: "البث المباشر والتسجيل" },
          { id: "5.6.3", title: "دعم تقنية المعلومات والاتصال" },
          { id: "5.6.4", title: "إدارة العروض التقديمية" },
        ],
      },
      {
        id: "5.7",
        title: "لجنة الجالا",
        desc: "تخطيط وتنظيم وتنفيذ حفل الختام بأعلى معايير الاحترافية والضيافة.",
        subsections: [
          { id: "5.7.1", title: "تخطيط الفعالية" },
          { id: "5.7.2", title: "تنظيم الفعالية" },
          { id: "5.7.3", title: "تنفيذ الفعالية" },
        ],
      },
      {
        id: "5.8",
        title: "لجنة المالية والرعايات",
        desc: "إدارة الميزانية وتأمين الرعايات والشراكات وضمان الاستدامة المالية للحدث.",
        subsections: [
          { id: "5.8.1", title: "الميزانية والتقارير المالية" },
          { id: "5.8.2", title: "الرعايات والشراكات" },
          { id: "5.8.3", title: "التذاكر والإيرادات" },
        ],
      },
    ],
  },
];

// ─── Section card ──────────────────────────────────────────────────────────────

function SectionCard({ section, palIdx }: { section: Section; palIdx: number }) {
  const pal = PAL[palIdx % PAL.length];
  const cardStyle: React.CSSProperties = {
    background: "var(--k-bg-card)",
    border: `1px solid var(--k-border)`,
    borderRadius: "0.85rem",
    padding: "1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.6rem",
    transition: "transform 0.18s ease, filter 0.18s ease, border-color 0.18s ease",
    cursor: section.href ? "pointer" : "default",
    textDecoration: "none",
    color: "inherit",
  };
  const hoverIn = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget as HTMLElement;
    el.style.transform = "translateY(-4px)";
    el.style.filter = "brightness(1.08)";
    el.style.borderColor = pal.b;
  };
  const hoverOut = (e: React.MouseEvent<HTMLElement>) => {
    const el = e.currentTarget as HTMLElement;
    el.style.transform = "translateY(0)";
    el.style.filter = "none";
    el.style.borderColor = "var(--k-border)";
  };

  const inner = (
    <>
      {/* Numbered badge */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0.2rem 0.65rem",
            background: pal.bg,
            border: `1px solid ${pal.b}`,
            borderRadius: "2rem",
            fontSize: "0.75rem",
            fontWeight: 700,
            color: pal.c,
            letterSpacing: "0.03em",
            flexShrink: 0,
          }}
        >
          {section.id}
        </span>
      </div>

      {/* Title */}
      <h3
        style={{
          fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
          fontSize: "0.97rem",
          fontWeight: 700,
          color: "var(--k-fg)",
          margin: 0,
          lineHeight: 1.4,
        }}
      >
        {section.title}
      </h3>

      {/* Description */}
      <p
        style={{
          fontSize: "0.84rem",
          color: "var(--k-fg-muted)",
          lineHeight: 1.7,
          margin: 0,
          flex: 1,
        }}
      >
        {section.desc}
      </p>

      {/* Subsections list */}
      {section.subsections && section.subsections.length > 0 && (
        <ul
          style={{
            margin: "0.25rem 0 0",
            padding: 0,
            listStyle: "none",
            display: "flex",
            flexDirection: "column",
            gap: "0.3rem",
          }}
        >
          {section.subsections.map((sub) => (
            <li
              key={sub.id}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: "0.45rem",
                fontSize: "0.78rem",
                color: "var(--k-fg-muted)",
                lineHeight: 1.5,
              }}
            >
              <span
                style={{
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  color: pal.c,
                  opacity: 0.75,
                  flexShrink: 0,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {sub.id}
              </span>
              <span>{sub.title}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Footer */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: "0.35rem",
          gap: "0.5rem",
        }}
      >
        <span style={{ fontSize: "0.78rem", color: pal.c, fontWeight: 600, opacity: 0.8 }}>
          موضوع أكثر
        </span>
        <span
          style={{
            background: pal.bg,
            border: `1px solid ${pal.b}`,
            borderRadius: "999px",
            padding: "0.28rem 0.85rem",
            fontSize: "0.8rem",
            fontWeight: 600,
            color: pal.c,
            opacity: section.href ? 1 : 0.5,
          }}
        >
          اقرأ أكثر
        </span>
      </div>
    </>
  );

  if (section.href) {
    return (
      <Link href={section.href} style={cardStyle} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
        {inner}
      </Link>
    );
  }

  return (
    <div style={cardStyle} onMouseEnter={hoverIn} onMouseLeave={hoverOut}>
      {inner}
    </div>
  );
}

// ─── Accordion chapter row ─────────────────────────────────────────────────────

function ChapterAccordion({
  chapter,
  isOpen,
  onToggle,
  sectionOffset,
}: {
  chapter: Chapter;
  isOpen: boolean;
  onToggle: () => void;
  sectionOffset: number;
}) {
  return (
    <div>
      {/* Chapter header row */}
      <button
        onClick={onToggle}
        style={{
          width: "100%",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "1.1rem 0",
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
          textAlign: "right",
          direction: "rtl",
        }}
      >
        {/* Chapter number badge — links to the chapter sub-page */}
        <Link
          href={`/guidebook/chapter-${chapter.num}`}
          onClick={(e) => e.stopPropagation()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: isOpen ? "var(--k-teal-18)" : "var(--k-teal-07)",
            border: `1.5px solid ${isOpen ? "var(--k-teal-45)" : "var(--k-border)"}`,
            fontSize: "0.88rem",
            fontWeight: 700,
            color: isOpen ? "var(--k-teal)" : "var(--k-fg-muted)",
            flexShrink: 0,
            transition: "all 0.2s ease",
            textDecoration: "none",
          }}
        >
          {chapter.num}
        </Link>

        {/* Title block */}
        <div style={{ flex: 1, textAlign: "right" }}>
          <div
            style={{
              fontSize: "1.05rem",
              fontWeight: 700,
              color: isOpen ? "var(--k-fg)" : "var(--k-fg-82)",
              fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
              lineHeight: 1.3,
              transition: "color 0.18s ease",
            }}
          >
            {chapter.title}
          </div>
          <div
            style={{
              fontSize: "0.82rem",
              color: "var(--k-fg-muted)",
              marginTop: "0.2rem",
              lineHeight: 1.4,
            }}
          >
            {chapter.subtitle}
          </div>
        </div>

        {/* Chevron */}
        <motion.span
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          style={{
            display: "inline-flex",
            flexShrink: 0,
            color: isOpen ? "var(--k-teal)" : "var(--k-fg-muted)",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              d="M7 5l4 4-4 4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.span>
      </button>

      {/* Horizontal rule */}
      <div style={{ height: 1, background: "var(--k-divider)" }} />

      {/* Animated content panel */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: "hidden" }}
          >
            <motion.div
              initial={{ y: -10 }}
              animate={{ y: 0 }}
              exit={{ y: -10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "0.85rem",
                  padding: "1.25rem 0 1.75rem",
                }}
              >
                {chapter.sections.map((section, i) => (
                  <SectionCard
                    key={section.id}
                    section={section}
                    palIdx={sectionOffset + i}
                  />
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main page component ───────────────────────────────────────────────────────

export default function GuidebookPage() {
  const [location, navigate] = useLocation();
  const [openChapters, setOpenChapters] = useState<Set<number>>(new Set());

  const session = getUserSession();

  // ── Auth guard — redirect if not logged in ──────────────────────────────────
  useEffect(() => {
    if (!session) {
      navigate("/sign-in?returnTo=/guidebook");
    }
  }, []);

  // Handle /guidebook/chapter-N sub-routes
  useEffect(() => {
    if (!session) return;
    const match = location.match(/\/guidebook\/chapter-(\d+)/);
    if (!match) return;
    const num = parseInt(match[1], 10);
    const chapter = CHAPTERS.find((c) => c.num === num);
    if (!chapter) return;
    // If the first section has a dedicated page, go there directly
    const firstHref = chapter.sections.find((s) => s.href)?.href;
    if (firstHref) {
      navigate(firstHref);
    } else {
      // Otherwise just open this chapter in the accordion
      setOpenChapters(new Set([num]));
    }
  }, [location]);

  // ── Early return after all hooks ────────────────────────────────────────────
  if (!session) return null;

  const firstName = session.name.trim().split(" ")[0];

  function toggleChapter(num: number) {
    setOpenChapters((prev) => {
      const next = new Set(prev);
      if (next.has(num)) next.delete(num); else next.add(num);
      return next;
    });
  }

  const allOpen = openChapters.size === CHAPTERS.length;

  function toggleAll() {
    if (allOpen) {
      setOpenChapters(new Set());
    } else {
      setOpenChapters(new Set(CHAPTERS.map((c) => c.num)));
    }
  }

  let runningOffset = 0;

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        background: "var(--k-bg)",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        color: "var(--k-fg)",
      }}
    >
      <Navbar />

      {/* ── Hero ── */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          paddingTop: "clamp(3.5rem, 9vh, 6.5rem)",
          paddingBottom: "clamp(3rem, 7vh, 5.5rem)",
          textAlign: "center",
        }}
      >
        {/* Ambient dot-grid + gradient background */}
        <svg
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            opacity: 0.65,
          }}
          viewBox="0 0 1200 560"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <radialGradient id="gb-rg-t" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--k-c-teal)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--k-c-teal)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="gb-rg-b" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--k-c-blue)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--k-c-blue)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="gb-rg-p" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--k-c-purple)" stopOpacity="0.13" />
              <stop offset="100%" stopColor="var(--k-c-purple)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="600" cy="260" rx="560" ry="230" fill="url(#gb-rg-t)" />
          <ellipse cx="150" cy="150" rx="220" ry="160" fill="url(#gb-rg-b)" />
          <ellipse cx="1050" cy="380" rx="200" ry="150" fill="url(#gb-rg-p)" />
          {Array.from({ length: 9 }).map((_, row) =>
            Array.from({ length: 20 }).map((_, col) => {
              const colors = [
                "var(--k-c-teal)",
                "var(--k-c-blue)",
                "var(--k-c-purple)",
                "var(--k-c-amber)",
              ];
              return (
                <circle
                  key={`${row}-${col}`}
                  cx={col * 65 + 20}
                  cy={row * 65 + 20}
                  r="1.2"
                  fill={colors[(row + col) % colors.length]}
                  opacity={0.12}
                />
              );
            })
          )}
          <circle
            cx="600"
            cy="280"
            r="190"
            stroke="var(--k-c-teal)"
            strokeWidth="0.7"
            fill="none"
            opacity="0.14"
            strokeDasharray="4 10"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 600 280"
              to="360 600 280"
              dur="70s"
              repeatCount="indefinite"
            />
          </circle>
          <circle
            cx="600"
            cy="280"
            r="290"
            stroke="var(--k-c-blue)"
            strokeWidth="0.5"
            fill="none"
            opacity="0.09"
            strokeDasharray="6 14"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="360 600 280"
              to="0 600 280"
              dur="100s"
              repeatCount="indefinite"
            />
          </circle>
        </svg>

        <div
          style={{
            position: "relative",
            zIndex: 2,
            maxWidth: 700,
            margin: "0 auto",
            padding: "0 1.5rem",
          }}
        >
          {/* Teal badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "var(--k-teal-10)",
              border: "1px solid rgba(26,171,181,0.25)",
              borderRadius: "2rem",
              padding: "0.35rem 1rem",
              marginBottom: "1.75rem",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "var(--k-teal)",
                display: "block",
              }}
            />
            <span
              style={{
                fontSize: "0.8rem",
                color: "var(--k-teal)",
                fontWeight: 600,
                letterSpacing: "0.04em",
              }}
            >
              منصة القائد في الحدث الأكاديمي
            </span>
          </div>

          {/* Main title */}
          <h1
            style={{
              fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
              fontSize: "clamp(2.4rem, 5.5vw, 3.6rem)",
              fontWeight: 700,
              color: "var(--k-fg)",
              lineHeight: 1.15,
              margin: "0 0 1.25rem",
            }}
          >
            أهلاً {firstName}
          </h1>

          {/* Description */}
          <p
            style={{
              fontSize: "clamp(0.98rem, 1.8vw, 1.1rem)",
              color: "var(--k-fg-muted)",
              lineHeight: 1.9,
              margin: "0 0 2.5rem",
              maxWidth: 580,
              marginInline: "auto",
            }}
          >
            مرجعك الشامل لقيادة المبادرة الأكاديمية — من التخطيط والتنسيق، إلى إدارة الفريق والتقييم. تصفّح الفصول أدناه للاطلاع على كل مرحلة بالتفصيل.
          </p>
        </div>
      </div>

      {/* ── Chapter accordion list ── */}
      <div
        style={{
          maxWidth: 900,
          margin: "0 auto",
          padding: "0 1.5rem 5rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "0.75rem",
          }}
        >
          <p
            style={{
              fontSize: "0.8rem",
              color: "var(--k-fg-faint)",
              letterSpacing: "0.1em",
              fontWeight: 500,
              margin: 0,
              textTransform: "uppercase",
            }}
          >
            فهرس الفصول
          </p>
          <button
            onClick={toggleAll}
            style={{
              background: allOpen ? "var(--k-teal-18)" : "transparent",
              border: "1px solid var(--k-teal-45)",
              borderRadius: "999px",
              padding: "0.3rem 1rem",
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "var(--k-teal)",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              cursor: "pointer",
              transition: "background 0.15s ease, filter 0.15s ease",
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.filter = "brightness(1.15)"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.filter = "none"; }}
          >
            {allOpen ? "طي الكل" : "فتح الكل"}
          </button>
        </div>

        <div
          style={{
            border: "1px solid var(--k-border)",
            borderRadius: "1.1rem",
            overflow: "hidden",
            background: "var(--k-bg-card)",
          }}
        >
          {CHAPTERS.map((chapter, chIdx) => {
            const offset = runningOffset;
            runningOffset += chapter.sections.length;
            const isLast = chIdx === CHAPTERS.length - 1;
            return (
              <div key={chapter.num}>
                <div style={{ padding: "0 1.5rem" }}>
                  <ChapterAccordion
                    chapter={chapter}
                    isOpen={openChapters.has(chapter.num)}
                    onToggle={() => toggleChapter(chapter.num)}
                    sectionOffset={offset}
                  />
                </div>
                {!isLast && (
                  <div
                    style={{
                      height: 1,
                      background: "var(--k-divider)",
                      margin: "0 1.5rem",
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
