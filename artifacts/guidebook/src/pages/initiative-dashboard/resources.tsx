import React, { useState, useEffect } from "react";
import { useLanguage } from "@/lib/i18n";
import type { ApiInitiativeDashboard, ApiInitiativeResource } from "@/lib/api";
import { fetchInitiativeResources, createInitiativeResource } from "@/lib/api";
import { TRACK_PLACEHOLDER_DATA } from "./placeholder-data";

interface ResourcesProps {
  dashboard: ApiInitiativeDashboard;
  isAdmin?: boolean;
}

interface StaticResource {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  category: string;
  url?: string;
  icon: string;
  relatedType?: string;
  relatedTrack?: string;
}

const TYPE_RESOURCES: StaticResource[] = [
  {
    id: "tr-conf-1",
    titleAr: "دليل تنظيم المؤتمرات الأكاديمية",
    titleEn: "Academic Conference Organizer Guide",
    descAr: "خطوات شاملة لتنظيم مؤتمر علمي ناجح من التخطيط إلى التوثيق.",
    descEn: "Comprehensive steps for organizing a successful academic conference from planning to documentation.",
    category: "type_specific",
    relatedType: "conference",
    icon: "🎓",
  },
  {
    id: "tr-conf-2",
    titleAr: "نموذج جدول أعمال المؤتمر",
    titleEn: "Conference Agenda Template",
    descAr: "نموذج قابل للتعديل لجدول أعمال المؤتمرات العلمية والمهنية.",
    descEn: "Editable template for academic and professional conference agendas.",
    category: "type_specific",
    relatedType: "conference",
    icon: "📋",
  },
  {
    id: "tr-forum-1",
    titleAr: "دليل تنظيم الملتقيات الطلابية",
    titleEn: "Student Forum Planning Guide",
    descAr: "مرجع شامل لتنظيم ملتقيات الطلاب ومنتديات النقاش.",
    descEn: "Comprehensive reference for organizing student forums and discussion panels.",
    category: "type_specific",
    relatedType: "forum",
    icon: "🗣️",
  },
  {
    id: "tr-comp-1",
    titleAr: "دليل إدارة المسابقات والتحكيم",
    titleEn: "Competition & Judging Management Guide",
    descAr: "كيفية إعداد معايير التحكيم واختيار اللجان وضمان عدالة المسابقات.",
    descEn: "How to set judging criteria, select committees, and ensure fair competition.",
    category: "type_specific",
    relatedType: "competition",
    icon: "🏆",
  },
  {
    id: "tr-exh-1",
    titleAr: "دليل تنظيم المعارض والأجنحة",
    titleEn: "Exhibition & Booth Setup Guide",
    descAr: "خطوات تصميم المعارض والأجنحة وإدارة تجربة الزوار.",
    descEn: "Steps for designing exhibitions and booths and managing visitor experience.",
    category: "type_specific",
    relatedType: "exhibition",
    icon: "🖼️",
  },
  {
    id: "tr-camp-1",
    titleAr: "دليل إطلاق الحملات التوعوية",
    titleEn: "Awareness Campaign Launch Guide",
    descAr: "كيفية التخطيط وتنفيذ وقياس أثر الحملات التوعوية.",
    descEn: "How to plan, execute, and measure the impact of awareness campaigns.",
    category: "type_specific",
    relatedType: "campaign",
    icon: "📢",
  },
];

const TRACK_RESOURCES: StaticResource[] = [
  {
    id: "tkr-mkt-1",
    titleAr: "دليل التسويق الرقمي للفعاليات",
    titleEn: "Digital Marketing for Events Guide",
    descAr: "استراتيجيات إدارة منصات التواصل الاجتماعي والإعلانات الرقمية للفعاليات.",
    descEn: "Strategies for managing social media platforms and digital ads for events.",
    category: "track_specific",
    relatedTrack: "marketing",
    icon: "📣",
  },
  {
    id: "tkr-mkt-2",
    titleAr: "نموذج خطة التسويق",
    titleEn: "Marketing Plan Template",
    descAr: "نموذج احترافي لإعداد خطة تسويق شاملة للمبادرات والفعاليات.",
    descEn: "Professional template for creating a comprehensive marketing plan for initiatives.",
    category: "track_specific",
    relatedTrack: "marketing",
    icon: "📊",
  },
  {
    id: "tkr-ops-1",
    titleAr: "دليل إدارة العمليات والتنسيق",
    titleEn: "Operations & Coordination Management Guide",
    descAr: "أفضل الممارسات في تنسيق الفرق وضمان سير عمل سلس لجميع المسارات.",
    descEn: "Best practices for team coordination and ensuring smooth workflow across all tracks.",
    category: "track_specific",
    relatedTrack: "operations",
    icon: "⚙️",
  },
  {
    id: "tkr-fin-1",
    titleAr: "دليل إدارة ميزانية الفعالية",
    titleEn: "Event Budget Management Guide",
    descAr: "أسس التخطيط المالي وضبط الميزانية وتتبع المصروفات للفعاليات.",
    descEn: "Fundamentals of financial planning, budget control, and expense tracking for events.",
    category: "track_specific",
    relatedTrack: "finance",
    icon: "💰",
  },
  {
    id: "tkr-fin-2",
    titleAr: "نموذج تتبع الميزانية",
    titleEn: "Budget Tracking Template",
    descAr: "جدول تفصيلي لتتبع البنود المالية والمصروفات الفعلية مقارنة بالمقدرة.",
    descEn: "Detailed spreadsheet for tracking budget items and actual vs estimated expenses.",
    category: "track_specific",
    relatedTrack: "finance",
    icon: "📑",
  },
  {
    id: "tkr-log-1",
    titleAr: "دليل اللوجستيات والترتيبات العملية",
    titleEn: "Logistics & Practical Arrangements Guide",
    descAr: "تأمين المكان والمعدات والخدمات وإدارة الموردين للفعاليات.",
    descEn: "Securing venue, equipment, and services, and managing vendors for events.",
    category: "track_specific",
    relatedTrack: "logistics",
    icon: "🚚",
  },
  {
    id: "tkr-tech-1",
    titleAr: "دليل الدعم التقني للفعاليات",
    titleEn: "Technical Support for Events Guide",
    descAr: "إدارة الأنظمة التقنية والتسجيل الإلكتروني والبث المباشر للفعاليات.",
    descEn: "Managing technical systems, electronic registration, and live streaming for events.",
    category: "track_specific",
    relatedTrack: "tech",
    icon: "💻",
  },
  {
    id: "tkr-vol-1",
    titleAr: "دليل إدارة المتطوعين",
    titleEn: "Volunteer Management Guide",
    descAr: "استقطاب المتطوعين وتدريبهم وتنسيق مهامهم خلال الفعاليات.",
    descEn: "Recruiting, training, and coordinating volunteers during events.",
    category: "track_specific",
    relatedTrack: "volunteer_management",
    icon: "🤝",
  },
  {
    id: "tkr-media-1",
    titleAr: "دليل التغطية الإعلامية للفعاليات",
    titleEn: "Event Media Coverage Guide",
    descAr: "تنظيم التغطية الصحفية والمصورة ومراسلة وسائل الإعلام.",
    descEn: "Organizing press and photo coverage and liaising with media outlets.",
    category: "track_specific",
    relatedTrack: "media",
    icon: "📸",
  },
  {
    id: "tkr-spon-1",
    titleAr: "دليل استقطاب الرعاة",
    titleEn: "Sponsor Acquisition Guide",
    descAr: "كيفية إعداد ملف الرعاية وتقديمه للشركات والتفاوض على العقود.",
    descEn: "How to prepare and present sponsorship packages and negotiate contracts.",
    category: "track_specific",
    relatedTrack: "sponsorship",
    icon: "🤲",
  },
  {
    id: "tkr-pr-1",
    titleAr: "دليل العلاقات العامة للفعاليات",
    titleEn: "Public Relations for Events Guide",
    descAr: "بناء الصورة الإيجابية للمبادرة وإدارة التواصل مع الجمهور والشركاء.",
    descEn: "Building a positive image for the initiative and managing communication with audiences and partners.",
    category: "track_specific",
    relatedTrack: "public_relations",
    icon: "📡",
  },
  {
    id: "tkr-cnt-1",
    titleAr: "دليل إنتاج المحتوى الرقمي",
    titleEn: "Digital Content Production Guide",
    descAr: "إنتاج محتوى مقروء ومرئي ومسموع يخدم أهداف المبادرة.",
    descEn: "Producing readable, visual, and audio content that serves the initiative's goals.",
    category: "track_specific",
    relatedTrack: "content",
    icon: "✍️",
  },
];

const GENERAL_RESOURCES: StaticResource[] = [
  {
    id: "gen-1",
    titleAr: "دليل قيادة المبادرات الطلابية",
    titleEn: "Student Initiative Leadership Guide",
    descAr: "المرجع الشامل لقيادة المبادرات من صياغة الفكرة إلى التقييم النهائي.",
    descEn: "Comprehensive reference for leading initiatives from idea formation to final evaluation.",
    category: "general_leadership",
    icon: "🌟",
  },
  {
    id: "gen-2",
    titleAr: "أسس التخطيط الاستراتيجي",
    titleEn: "Strategic Planning Fundamentals",
    descAr: "مفاهيم ومنهجيات التخطيط الاستراتيجي المطبقة على الفعاليات والمبادرات.",
    descEn: "Concepts and methodologies of strategic planning applied to events and initiatives.",
    category: "general_leadership",
    icon: "🗺️",
  },
  {
    id: "gen-3",
    titleAr: "فن التواصل وإدارة الفرق",
    titleEn: "Communication & Team Management",
    descAr: "مهارات التواصل الفعال وحل النزاعات وتحفيز أعضاء الفريق.",
    descEn: "Effective communication skills, conflict resolution, and motivating team members.",
    category: "general_leadership",
    icon: "🤝",
  },
  {
    id: "gen-4",
    titleAr: "إدارة المخاطر في الفعاليات",
    titleEn: "Event Risk Management",
    descAr: "تحديد المخاطر المحتملة وإعداد خطط الطوارئ لضمان نجاح الفعالية.",
    descEn: "Identifying potential risks and preparing contingency plans to ensure event success.",
    category: "general_leadership",
    icon: "⚠️",
  },
  {
    id: "gen-5",
    titleAr: "التوثيق والتقارير الختامية",
    titleEn: "Documentation & Final Reports",
    descAr: "كيفية توثيق مراحل المبادرة وإعداد التقرير الختامي الاحترافي.",
    descEn: "How to document initiative phases and prepare a professional final report.",
    category: "general_leadership",
    icon: "📝",
  },
  {
    id: "gen-6",
    titleAr: "قياس الأثر وتقييم الأداء",
    titleEn: "Impact Measurement & Performance Evaluation",
    descAr: "أدوات ومؤشرات قياس نجاح المبادرة وتقييم أداء الفريق.",
    descEn: "Tools and indicators to measure initiative success and evaluate team performance.",
    category: "general_leadership",
    icon: "📈",
  },
];

const CONTACT_RESOURCES: StaticResource[] = [
  {
    id: "con-1",
    titleAr: "عمادة شؤون الطلاب",
    titleEn: "Student Affairs Deanship",
    descAr: "الجهة المشرفة على المبادرات الطلابية وتقديم الدعم والتوجيه الرسمي.",
    descEn: "The supervising body for student initiatives, providing support and official guidance.",
    category: "contact_support",
    icon: "🏛️",
  },
  {
    id: "con-2",
    titleAr: "مكتب الشراكات والرعاية",
    titleEn: "Partnerships & Sponsorship Office",
    descAr: "للتواصل بشأن الرعايات والشراكات مع الجهات الخارجية.",
    descEn: "For communication regarding sponsorships and partnerships with external entities.",
    category: "contact_support",
    icon: "🤝",
  },
  {
    id: "con-3",
    titleAr: "الدعم التقني والبنية التحتية",
    titleEn: "Technical & Infrastructure Support",
    descAr: "طلب الدعم التقني والمعدات والبنية التحتية اللازمة للفعاليات.",
    descEn: "Request technical support, equipment, and infrastructure needed for events.",
    category: "contact_support",
    icon: "🔧",
  },
  {
    id: "con-4",
    titleAr: "سياسات وإجراءات الفعاليات",
    titleEn: "Events Policies & Procedures",
    descAr: "الأنظمة واللوائح الجامعية المتعلقة بتنظيم الفعاليات والمبادرات.",
    descEn: "University regulations related to organizing events and initiatives.",
    category: "contact_support",
    icon: "📜",
  },
];

const TEMPLATE_RESOURCES: StaticResource[] = [
  {
    id: "tpl-1",
    titleAr: "نموذج خطة المبادرة الشاملة",
    titleEn: "Comprehensive Initiative Plan Template",
    descAr: "قالب متكامل يشمل جميع مراحل التخطيط للمبادرة.",
    descEn: "A complete template covering all planning phases of an initiative.",
    category: "templates",
    icon: "📄",
  },
  {
    id: "tpl-2",
    titleAr: "نموذج جدول مهام الفريق",
    titleEn: "Team Task Schedule Template",
    descAr: "جدول لتوزيع المهام وتتبع التقدم لجميع أعضاء الفريق.",
    descEn: "A schedule for distributing tasks and tracking progress for all team members.",
    category: "templates",
    icon: "📅",
  },
  {
    id: "tpl-3",
    titleAr: "نموذج تقرير الاجتماع",
    titleEn: "Meeting Report Template",
    descAr: "قالب احترافي لتوثيق محاضر الاجتماعات والقرارات المتخذة.",
    descEn: "Professional template for documenting meeting minutes and decisions made.",
    category: "templates",
    icon: "🗒️",
  },
  {
    id: "tpl-4",
    titleAr: "نموذج تقييم الفعالية",
    titleEn: "Event Evaluation Template",
    descAr: "استبيان تقييم شامل لقياس رضا المشاركين وتحليل نتائج الفعالية.",
    descEn: "Comprehensive evaluation survey to measure participant satisfaction and analyze event outcomes.",
    category: "templates",
    icon: "📊",
  },
  {
    id: "tpl-5",
    titleAr: "نموذج رسالة شراكة رسمية",
    titleEn: "Official Partnership Letter Template",
    descAr: "نموذج رسمي لمراسلة الشركاء والرعاة المحتملين.",
    descEn: "Official template for corresponding with potential partners and sponsors.",
    category: "templates",
    icon: "✉️",
  },
  {
    id: "tpl-6",
    titleAr: "نموذج التقرير الختامي",
    titleEn: "Final Report Template",
    descAr: "هيكل متكامل لإعداد التقرير الختامي وتوثيق إنجازات المبادرة.",
    descEn: "Complete structure for preparing the final report and documenting initiative achievements.",
    category: "templates",
    icon: "📖",
  },
];

const CATEGORY_META = {
  type_specific: {
    ar: "موارد خاصة بنوع المبادرة",
    en: "Initiative Type Resources",
    icon: "🎯",
    color: "#9b59b6",
  },
  track_specific: {
    ar: "موارد خاصة بمسارات المبادرة",
    en: "Track-Based Resources",
    icon: "🛤️",
    color: "#3498db",
  },
  general_leadership: {
    ar: "القيادة والتنفيذ العام",
    en: "Leadership & Execution",
    icon: "🌟",
    color: "#1abc9c",
  },
  contact_support: {
    ar: "التواصل والدعم المرجعي",
    en: "Contact & Support",
    icon: "📞",
    color: "#e67e22",
  },
  templates: {
    ar: "النماذج وملفات المثال",
    en: "Templates & Examples",
    icon: "📄",
    color: "#27ae60",
  },
  custom: {
    ar: "موارد إضافية",
    en: "Additional Resources",
    icon: "➕",
    color: "var(--k-teal)",
  },
};

function ResourceCard({
  icon,
  titleAr,
  titleEn,
  descAr,
  descEn,
  category,
  url,
  tagAr,
  tagEn,
  tagColor,
  ar,
}: {
  icon: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  category: string;
  url?: string | null;
  tagAr?: string;
  tagEn?: string;
  tagColor?: string;
  ar: boolean;
}) {
  const meta = CATEGORY_META[category as keyof typeof CATEGORY_META] ?? CATEGORY_META.custom;
  const color = tagColor ?? meta.color;

  return (
    <div style={{
      background: "var(--k-bg-2)",
      border: "1px solid var(--k-divider)",
      borderRadius: "0.85rem",
      padding: "1.1rem 1.25rem",
      display: "flex",
      flexDirection: "column",
      gap: "0.6rem",
      borderInlineStart: `3px solid ${color}`,
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem" }}>
        <span style={{ fontSize: "1.3rem", flexShrink: 0, marginTop: "0.05rem" }}>{icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--k-fg)", lineHeight: 1.3 }}>
            {ar ? titleAr : titleEn}
          </div>
          <div style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", marginTop: "0.15rem" }}>
            {ar ? titleEn : titleAr}
          </div>
        </div>
        {(tagAr || tagEn) && (
          <span style={{
            flexShrink: 0,
            fontSize: "0.65rem",
            fontWeight: 700,
            padding: "0.15rem 0.5rem",
            background: `${color}18`,
            color,
            border: `1px solid ${color}40`,
            borderRadius: "999px",
            whiteSpace: "nowrap",
          }}>
            {ar ? tagAr : tagEn}
          </span>
        )}
      </div>
      <p style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", margin: 0, lineHeight: 1.55 }}>
        {ar ? descAr : descEn}
      </p>
      {url && (
        <a
          href={url}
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

function CategorySection({
  category,
  children,
  ar,
}: {
  category: keyof typeof CATEGORY_META;
  children: React.ReactNode;
  ar: boolean;
}) {
  const [open, setOpen] = useState(true);
  const meta = CATEGORY_META[category];

  return (
    <div style={{ background: "var(--k-bg-2)", border: "1px solid var(--k-divider)", borderRadius: "1rem", overflow: "hidden" }}>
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
        <span style={{ fontSize: "1.2rem" }}>{meta.icon}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)" }}>
            {ar ? meta.ar : meta.en}
          </div>
        </div>
        <span style={{ fontSize: "0.7rem", color: "var(--k-fg-faint)", transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
          ▼
        </span>
      </button>
      {open && (
        <div style={{ padding: "0 1.25rem 1.25rem", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "0.85rem" }}>
          {children}
        </div>
      )}
    </div>
  );
}

export default function ResourcesSection({ dashboard, isAdmin = false }: ResourcesProps) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const [dbResources, setDbResources] = useState<ApiInitiativeResource[]>([]);
  const [loading, setLoading] = useState(true);

  const [showAddForm, setShowAddForm] = useState(false);
  const [addTitle, setAddTitle] = useState("");
  const [addTitleEn, setAddTitleEn] = useState("");
  const [addDesc, setAddDesc] = useState("");
  const [addCategory, setAddCategory] = useState("general_leadership");
  const [addRelatedTrack, setAddRelatedTrack] = useState("");
  const [addUrl, setAddUrl] = useState("");
  const [addSaving, setAddSaving] = useState(false);
  const [addError, setAddError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchInitiativeResources(dashboard.id)
      .then(data => { if (!cancelled) setDbResources(data); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [dashboard.id]);

  async function handleAddResource() {
    if (!addTitle.trim()) { setAddError(ar ? "العنوان مطلوب" : "Title is required"); return; }
    setAddSaving(true);
    setAddError("");
    try {
      const created = await createInitiativeResource(dashboard.id, {
        title: addTitle.trim(),
        titleEn: addTitleEn.trim(),
        description: addDesc.trim(),
        category: addCategory,
        relatedTrack: addRelatedTrack || null,
        url: addUrl.trim() || null,
      });
      setDbResources(prev => [...prev, created]);
      setAddTitle("");
      setAddTitleEn("");
      setAddDesc("");
      setAddCategory("general_leadership");
      setAddRelatedTrack("");
      setAddUrl("");
      setShowAddForm(false);
    } catch (e) {
      setAddError(e instanceof Error ? e.message : ar ? "حدث خطأ" : "An error occurred");
    } finally {
      setAddSaving(false);
    }
  }

  const tracks = dashboard.tracks ?? [];
  const dashType = dashboard.type;

  const typeResources = TYPE_RESOURCES.filter(r => !r.relatedType || r.relatedType === dashType);
  const trackResources = TRACK_RESOURCES.filter(r => !r.relatedTrack || tracks.includes(r.relatedTrack));

  const dbByCategory = dbResources.reduce<Record<string, ApiInitiativeResource[]>>((acc, r) => {
    const cat = r.category || "custom";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(r);
    return acc;
  }, {});

  const allCategories = ["type_specific", "track_specific", "general_leadership", "contact_support", "templates"] as const;

  const btnBase: React.CSSProperties = {
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    cursor: "pointer",
    border: "none",
    borderRadius: "0.65rem",
    fontWeight: 700,
    transition: "all 0.15s",
  };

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

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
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
            onClick={() => setShowAddForm(o => !o)}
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

      {isAdmin && showAddForm && (
        <div style={{
          background: "var(--k-bg-2)",
          border: "1px solid var(--k-teal-45)",
          borderRadius: "1rem",
          padding: "1.25rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
        }}>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--k-teal)" }}>
            {ar ? "إضافة مورد جديد" : "Add New Resource"}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
            <div>
              <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
                {ar ? "العنوان (عربي) *" : "Title (Arabic) *"}
              </label>
              <input value={addTitle} onChange={e => setAddTitle(e.target.value)} placeholder={ar ? "عنوان المورد" : "Resource title"} style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
                {ar ? "العنوان (إنجليزي)" : "Title (English)"}
              </label>
              <input value={addTitleEn} onChange={e => setAddTitleEn(e.target.value)} placeholder="Resource title" style={inputStyle} />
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
              placeholder={ar ? "وصف مختصر للمورد…" : "Brief description of the resource…"}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
            <div>
              <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
                {ar ? "الفئة" : "Category"}
              </label>
              <select value={addCategory} onChange={e => setAddCategory(e.target.value)} style={{ ...inputStyle }}>
                {allCategories.map(c => (
                  <option key={c} value={c}>{ar ? CATEGORY_META[c].ar : CATEGORY_META[c].en}</option>
                ))}
                <option value="custom">{ar ? "موارد إضافية" : "Additional Resources"}</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
                {ar ? "المسار المرتبط (اختياري)" : "Related Track (optional)"}
              </label>
              <select value={addRelatedTrack} onChange={e => setAddRelatedTrack(e.target.value)} style={{ ...inputStyle }}>
                <option value="">{ar ? "— لا يوجد —" : "— None —"}</option>
                {tracks.map(tk => {
                  const td = TRACK_PLACEHOLDER_DATA[tk];
                  return <option key={tk} value={tk}>{ar ? (td?.nameAr ?? tk) : (td?.nameEn ?? tk)}</option>;
                })}
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize: "0.72rem", color: "var(--k-fg-faint)", display: "block", marginBottom: "0.25rem" }}>
              {ar ? "رابط المورد (اختياري)" : "Resource URL (optional)"}
            </label>
            <input value={addUrl} onChange={e => setAddUrl(e.target.value)} placeholder="https://..." style={inputStyle} />
          </div>
          {addError && (
            <div style={{ fontSize: "0.8rem", color: "var(--k-c-orange)", padding: "0.4rem 0.75rem", background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)", borderRadius: "0.45rem" }}>
              {addError}
            </div>
          )}
          <div style={{ display: "flex", gap: "0.65rem" }}>
            <button
              onClick={handleAddResource}
              disabled={addSaving}
              style={{ ...btnBase, padding: "0.5rem 1.25rem", background: "var(--k-teal)", color: "#fff", fontSize: "0.84rem", opacity: addSaving ? 0.7 : 1, border: "none" }}
            >
              {addSaving ? (ar ? "جاري الحفظ…" : "Saving…") : (ar ? "حفظ المورد" : "Save Resource")}
            </button>
            <button
              onClick={() => { setShowAddForm(false); setAddError(""); }}
              style={{ ...btnBase, padding: "0.5rem 1rem", background: "transparent", border: "1px solid var(--k-border)", color: "var(--k-fg-muted)", fontSize: "0.84rem" }}
            >
              {ar ? "إلغاء" : "Cancel"}
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: "center", padding: "1.5rem", color: "var(--k-fg-faint)", fontSize: "0.84rem" }}>
          {ar ? "جاري تحميل الموارد…" : "Loading resources…"}
        </div>
      )}

      {!loading && (
        <>
          {typeResources.length > 0 && (
            <CategorySection category="type_specific" ar={ar}>
              {typeResources.map(r => (
                <ResourceCard
                  key={r.id}
                  icon={r.icon}
                  titleAr={r.titleAr}
                  titleEn={r.titleEn}
                  descAr={r.descAr}
                  descEn={r.descEn}
                  category={r.category}
                  url={r.url}
                  ar={ar}
                />
              ))}
              {(dbByCategory["type_specific"] ?? []).map(r => (
                <ResourceCard
                  key={`db-${r.id}`}
                  icon="📌"
                  titleAr={r.title}
                  titleEn={r.titleEn || r.title}
                  descAr={r.description}
                  descEn={r.description}
                  category={r.category}
                  url={r.url}
                  tagAr="مضاف من الإشراف"
                  tagEn="Admin Added"
                  tagColor="var(--k-teal)"
                  ar={ar}
                />
              ))}
            </CategorySection>
          )}

          {trackResources.length > 0 && (
            <CategorySection category="track_specific" ar={ar}>
              {trackResources.map(r => {
                const td = r.relatedTrack ? TRACK_PLACEHOLDER_DATA[r.relatedTrack] : undefined;
                return (
                  <ResourceCard
                    key={r.id}
                    icon={td?.icon ?? r.icon}
                    titleAr={r.titleAr}
                    titleEn={r.titleEn}
                    descAr={r.descAr}
                    descEn={r.descEn}
                    category={r.category}
                    url={r.url}
                    tagAr={td ? td.nameAr : undefined}
                    tagEn={td ? td.nameEn : undefined}
                    tagColor={td?.color}
                    ar={ar}
                  />
                );
              })}
              {(dbByCategory["track_specific"] ?? []).map(r => {
                const td = r.relatedTrack ? TRACK_PLACEHOLDER_DATA[r.relatedTrack] : undefined;
                return (
                  <ResourceCard
                    key={`db-${r.id}`}
                    icon={td?.icon ?? "📌"}
                    titleAr={r.title}
                    titleEn={r.titleEn || r.title}
                    descAr={r.description}
                    descEn={r.description}
                    category={r.category}
                    url={r.url}
                    tagAr={td ? td.nameAr : "مضاف من الإشراف"}
                    tagEn={td ? td.nameEn : "Admin Added"}
                    tagColor={td?.color ?? "var(--k-teal)"}
                    ar={ar}
                  />
                );
              })}
            </CategorySection>
          )}

          <CategorySection category="general_leadership" ar={ar}>
            {GENERAL_RESOURCES.map(r => (
              <ResourceCard
                key={r.id}
                icon={r.icon}
                titleAr={r.titleAr}
                titleEn={r.titleEn}
                descAr={r.descAr}
                descEn={r.descEn}
                category={r.category}
                url={r.url}
                ar={ar}
              />
            ))}
            {(dbByCategory["general_leadership"] ?? []).map(r => (
              <ResourceCard
                key={`db-${r.id}`}
                icon="📌"
                titleAr={r.title}
                titleEn={r.titleEn || r.title}
                descAr={r.description}
                descEn={r.description}
                category={r.category}
                url={r.url}
                tagAr="مضاف من الإشراف"
                tagEn="Admin Added"
                tagColor="var(--k-teal)"
                ar={ar}
              />
            ))}
          </CategorySection>

          <CategorySection category="contact_support" ar={ar}>
            {CONTACT_RESOURCES.map(r => (
              <ResourceCard
                key={r.id}
                icon={r.icon}
                titleAr={r.titleAr}
                titleEn={r.titleEn}
                descAr={r.descAr}
                descEn={r.descEn}
                category={r.category}
                url={r.url}
                ar={ar}
              />
            ))}
            {(dbByCategory["contact_support"] ?? []).map(r => (
              <ResourceCard
                key={`db-${r.id}`}
                icon="📌"
                titleAr={r.title}
                titleEn={r.titleEn || r.title}
                descAr={r.description}
                descEn={r.description}
                category={r.category}
                url={r.url}
                tagAr="مضاف من الإشراف"
                tagEn="Admin Added"
                tagColor="var(--k-teal)"
                ar={ar}
              />
            ))}
          </CategorySection>

          <CategorySection category="templates" ar={ar}>
            {TEMPLATE_RESOURCES.map(r => (
              <ResourceCard
                key={r.id}
                icon={r.icon}
                titleAr={r.titleAr}
                titleEn={r.titleEn}
                descAr={r.descAr}
                descEn={r.descEn}
                category={r.category}
                url={r.url}
                ar={ar}
              />
            ))}
            {(dbByCategory["templates"] ?? []).map(r => (
              <ResourceCard
                key={`db-${r.id}`}
                icon="📌"
                titleAr={r.title}
                titleEn={r.titleEn || r.title}
                descAr={r.description}
                descEn={r.description}
                category={r.category}
                url={r.url}
                tagAr="مضاف من الإشراف"
                tagEn="Admin Added"
                tagColor="var(--k-teal)"
                ar={ar}
              />
            ))}
          </CategorySection>

          {(dbByCategory["custom"] ?? []).length > 0 && (
            <CategorySection category="custom" ar={ar}>
              {(dbByCategory["custom"] ?? []).map(r => (
                <ResourceCard
                  key={`db-${r.id}`}
                  icon="📌"
                  titleAr={r.title}
                  titleEn={r.titleEn || r.title}
                  descAr={r.description}
                  descEn={r.description}
                  category={r.category}
                  url={r.url}
                  tagAr="مضاف من الإشراف"
                  tagEn="Admin Added"
                  tagColor="var(--k-teal)"
                  ar={ar}
                />
              ))}
            </CategorySection>
          )}
        </>
      )}
    </div>
  );
}
