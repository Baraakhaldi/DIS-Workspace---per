import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";

// ─── 7-colour rotating palette (matches CSS variables in index.css) ────────────

const PAL = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
] as const;

// ─── Slides data ───────────────────────────────────────────────────────────────

type Slide = {
  num: number;
  title: string;
  paragraphs: string[];
  questions?: string[];
  visual?: string;
  interactive?: { id: string; label: string; type: "checkbox" }[];
};

const SLIDES: Slide[] = [
  {
    num: 1,
    title: "مقدمة إلى المبادرات الطلابية",
    paragraphs: [
      "المبادرة الطلابية هي فكرة أو نشاط يقوده الطلاب بهدف تحقيق أثر إيجابي داخل الجامعة أو خارجها.",
      "هذا الدليل يعطيك نظرة أولية على أهم الأمور التي تحتاج معرفتها قبل تعبئة نموذج التقديم.",
      "الهدف منه هو مساعدتك على فهم الفكرة بشكل أوضح قبل الدخول في الإجراءات الرسمية.",
    ],
    visual: "initiative-pillars",
  },
  {
    num: 2,
    title: "ما هي المبادرة الجيدة؟",
    paragraphs: [
      "المبادرة الجيدة تكون واضحة الهدف، قابلة للتنفيذ، ولها فائدة محددة للطلاب أو المجتمع الجامعي.",
      "يفضل أن تكون الفكرة مرتبطة بحاجة حقيقية وليست مجرد اقتراح عام.",
      "كلما كانت الفكرة أبسط وأوضح، كان تقييمها أسهل وأدق.",
    ],
    visual: "good-initiative-criteria",
  },
  {
    num: 3,
    title: "قبل أن تبدأ",
    paragraphs: [
      "الإجابة عن هذه الأسئلة تساعدك على بناء فكرة أقوى من البداية. فكّر فيها قبل كتابة أي تفاصيل.",
    ],
    questions: [
      "ما المشكلة أو الحاجة التي تحاول المبادرة حلها؟",
      "من هم المستفيدون من هذه المبادرة؟",
      "ما النتيجة المتوقعة بعد تنفيذها؟",
    ],
  },
  {
    num: 4,
    title: "تحديد الاحتياج",
    paragraphs: [
      "قبل كتابة أي تفاصيل، حاول تحديد احتياج المبادرة بشكل مختصر وواضح.",
    ],
    questions: [
      "هل الاحتياج مرتبط بحاجة حقيقية يعاني منها زملاؤك، أم مجرد فكرة عامة؟",
    ],
    visual: "need-types",
  },
  {
    num: 5,
    title: "فهم الأدوار",
    paragraphs: [
      "أي مبادرة تحتاج أشخاصًا يعرفون مسؤولياتهم بوضوح.",
      "وضوح الأدوار من البداية يقلل الفوضى ويزيد فرصة نجاح المبادرة.",
    ],
    visual: "roles",
  },
  {
    num: 6,
    title: "بناء الفريق",
    paragraphs: [
      "الفريق الجيد لا يعتمد فقط على كثرة الأعضاء، بل على وضوح المهام وتكامل المهارات.",
    ],
    questions: [
      "هل أعضاء فريقك يعرفون ما المطلوب منهم بالضبط؟",
      "هل المهارات موزعة بشكل يخدم المبادرة؟",
    ],
    visual: "team-types",
  },
  {
    num: 7,
    title: "التفكير في الموارد",
    paragraphs: [
      "كل مبادرة تحتاج موارد. ليس من الضروري أن تبدأ بموارد كبيرة، لكن يجب معرفة ما هو المتاح وما هو المطلوب.",
    ],
    visual: "resources",
  },
  {
    num: 8,
    title: "الميزانية بشكل مبسط",
    paragraphs: [
      "الميزانية هي تقدير مبدئي للتكاليف المتوقعة لتنفيذ المبادرة.",
    ],
    questions: [
      "هل تعرف ما هو ضروري من التكاليف وما يمكن الاستغناء عنه؟",
    ],
    visual: "budget-table",
  },
  {
    num: 9,
    title: "التواصل والمتابعة",
    paragraphs: [
      "نجاح المبادرة يعتمد على التواصل الواضح داخل الفريق ومع الجهة المشرفة.",
      "وجود مسار واضح للتواصل يجعل تنفيذ المبادرة أكثر تنظيمًا.",
    ],
    visual: "communication-flow",
  },
  {
    num: 10,
    title: "قبل إرسال الطلب",
    paragraphs: [
      "تأكد أن الأساسيات جاهزة قبل المضي قدمًا. هذا لا يعني الكمال، بل يعني الوضوح.",
    ],
    interactive: [
      { id: "c1", label: "فكرتي واضحة وهدفها محدد", type: "checkbox" },
      { id: "c2", label: "حددت الاحتياج الأساسي للمبادرة", type: "checkbox" },
      { id: "c3", label: "فريقي يعرف دوره وما المطلوب منه", type: "checkbox" },
      { id: "c4", label: "عندي تقدير أولي للموارد أو الميزانية", type: "checkbox" },
    ],
  },
  {
    num: 11,
    title: "ماذا بعد التقديم؟",
    paragraphs: [
      "بعد إرسال النموذج، سيتم مراجعة الفكرة والتأكد من وضوحها وقابليتها للتنفيذ.",
      "لذلك من الأفضل أن تكون البداية مرتبة من الآن.",
    ],
    visual: "timeline",
  },
  {
    num: 12,
    title: "رسالة أخيرة",
    paragraphs: [
      "ابدأ بفكرة بسيطة، واضحة، ومبنية على حاجة حقيقية.",
      "لا تجعل التعقيد يمنعك من التقديم، بل ركز على وضوح الفكرة وتناسقها.",
      "كل مبادرة ناجحة تبدأ بخطوة أولى مفهومة ومنظمة.",
    ],
  },
];

// ─── Intro cards ───────────────────────────────────────────────────────────────

const INTRO_CARDS = [
  {
    palIdx: 0,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 8v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: "الفكرة والهدف",
    desc: "وضوح فكرتك ومعرفة الهدف منها هو نقطة البداية الصحيحة.",
  },
  {
    palIdx: 1,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <rect x="4" y="4" width="20" height="20" rx="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 14h10M14 9v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: "الاحتياج",
    desc: "تحديد الحاجة الحقيقية التي تُعالجها مبادرتك قبل أي خطوة أخرى.",
  },
  {
    palIdx: 2,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="10" cy="11" r="4" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="19" cy="11" r="4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4 23c0-3.314 2.686-6 6-6h8c3.314 0 6 2.686 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: "الفريق والأدوار",
    desc: "بناء فريق يعرف مسؤولياته يجعل التنفيذ أكثر تنظيمًا وفاعلية.",
  },
  {
    palIdx: 3,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M7 21V11l7-7 7 7v10H7z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="11" y="15" width="6" height="6" rx="0.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    title: "الموارد والميزانية",
    desc: "التخطيط المبدئي للموارد يساعدك على تجنب الفجوات والمفاجآت.",
  },
];

// ─── Visual sub-components ─────────────────────────────────────────────────────

type PalEntry = typeof PAL[number];

function VisualInitiativePillars({ accent }: { accent: PalEntry }) {
  const items = [
    { label: "فكرة واضحة",  sub: "هدف محدد وقابل للقياس",     pal: PAL[0] },
    { label: "حاجة حقيقية", sub: "ترتبط بواقع الطلاب",         pal: PAL[1] },
    { label: "أثر ملموس",   sub: "نتيجة يستفيد منها الجميع",   pal: PAL[2] },
  ];
  return (
    <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.4rem", flexWrap: "wrap" }}>
      {items.map((item, i) => (
        <div key={i} style={{
          flex: "1 1 130px",
          background: item.pal.bg,
          border: `1px solid ${item.pal.b}`,
          borderRadius: "0.75rem",
          padding: "0.9rem 1rem",
          textAlign: "center",
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: "50%",
            background: item.pal.c, color: "#fff",
            fontSize: "0.78rem", fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 0.5rem",
          }}>{i + 1}</div>
          <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--k-fg)", marginBottom: "0.25rem" }}>{item.label}</div>
          <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)" }}>{item.sub}</div>
        </div>
      ))}
    </div>
  );
}

function VisualGoodInitiativeCriteria({ accent }: { accent: PalEntry }) {
  const criteria = [
    { icon: "✦", text: "هدف واضح ومحدد",               pal: PAL[0] },
    { icon: "✦", text: "قابلة للتنفيذ بموارد واقعية",  pal: PAL[4] },
    { icon: "✦", text: "لها فائدة حقيقية للمستفيدين",  pal: PAL[1] },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      {criteria.map((c, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: "0.75rem",
          padding: "0.7rem 1rem",
          background: c.pal.bg,
          border: `1px solid ${c.pal.b}`,
          borderRadius: "0.6rem",
        }}>
          <span style={{ color: c.pal.c, fontSize: "1rem", flexShrink: 0 }}>{c.icon}</span>
          <span style={{ fontSize: "0.95rem", color: "var(--k-fg-82)" }}>{c.text}</span>
        </div>
      ))}
    </div>
  );
}

function VisualNeedTypes({ accent }: { accent: PalEntry }) {
  const types = [
    { label: "نشاط",          pal: PAL[0] },
    { label: "خدمة",           pal: PAL[1] },
    { label: "حملة توعوية",    pal: PAL[3] },
    { label: "تنظيم داخلي",   pal: PAL[4] },
  ];
  return (
    <div style={{ marginTop: "1.4rem" }}>
      <p style={{ fontSize: "0.82rem", color: "var(--k-fg-60)", marginBottom: "0.65rem" }}>أمثلة على أنواع الاحتياجات:</p>
      <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
        {types.map((t, i) => (
          <span key={i} style={{
            padding: "0.4rem 0.95rem",
            background: t.pal.bg,
            border: `1px solid ${t.pal.b}`,
            borderRadius: "2rem",
            fontSize: "0.88rem",
            color: t.pal.c,
            fontWeight: 600,
          }}>{t.label}</span>
        ))}
      </div>
    </div>
  );
}

function VisualRoles({ accent }: { accent: PalEntry }) {
  const roles = [
    { role: "يقود",   desc: "يضع التوجه العام ويتخذ القرارات", icon: "▲", pal: PAL[0] },
    { role: "ينسق",   desc: "يربط بين الأعضاء ويتابع التقدم",  icon: "⇄", pal: PAL[2] },
    { role: "ينفذ",   desc: "يطبّق المهام والأنشطة الميدانية", icon: "◆", pal: PAL[3] },
    { role: "يتابع",  desc: "يرصد النتائج ويرفع الملاحظات",    icon: "◎", pal: PAL[4] },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem", marginTop: "1.4rem" }}>
      {roles.map((r, i) => (
        <div key={i} style={{
          padding: "0.85rem 1rem",
          background: r.pal.bg,
          border: `1px solid ${r.pal.b}`,
          borderRadius: "0.7rem",
          borderRight: `3px solid ${r.pal.c}`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.3rem" }}>
            <span style={{ color: r.pal.c, fontSize: "0.9rem" }}>{r.icon}</span>
            <span style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--k-fg)" }}>{r.role}</span>
          </div>
          <p style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", margin: 0, lineHeight: 1.5 }}>{r.desc}</p>
        </div>
      ))}
    </div>
  );
}

function VisualTeamTypes({ accent }: { accent: PalEntry }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "1.4rem" }}>
      <div style={{
        padding: "1rem",
        background: PAL[0].bg,
        border: `1.5px solid ${PAL[0].b}`,
        borderRadius: "0.75rem",
        textAlign: "center",
      }}>
        <div style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>⬡</div>
        <div style={{ fontWeight: 700, fontSize: "0.95rem", color: PAL[0].c, marginBottom: "0.3rem" }}>فريق وظيفي</div>
        <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)" }}>كل عضو مختص بوظيفة محددة</div>
      </div>
      <div style={{
        padding: "1rem",
        background: PAL[2].bg,
        border: `1.5px solid ${PAL[2].b}`,
        borderRadius: "0.75rem",
        textAlign: "center",
      }}>
        <div style={{ fontSize: "1.5rem", marginBottom: "0.4rem" }}>⬢</div>
        <div style={{ fontWeight: 700, fontSize: "0.95rem", color: PAL[2].c, marginBottom: "0.3rem" }}>متعدد التخصصات</div>
        <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)" }}>مهارات متنوعة تخدم طبيعة المبادرة</div>
      </div>
    </div>
  );
}

function VisualResources({ accent }: { accent: PalEntry }) {
  const resources = [
    { label: "الوقت",      icon: "⏱", desc: "ساعات الفريق المخصصة",        pal: PAL[0] },
    { label: "الأشخاص",   icon: "👥", desc: "أعضاء الفريق والمتطوعون",     pal: PAL[1] },
    { label: "الأدوات",   icon: "🛠", desc: "تجهيزات وتقنيات التنفيذ",    pal: PAL[3] },
    { label: "الميزانية", icon: "﷼", desc: "التكاليف المالية المتوقعة",    pal: PAL[4] },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem", marginTop: "1.4rem" }}>
      {resources.map((r, i) => (
        <div key={i} style={{
          padding: "0.85rem 1rem",
          background: r.pal.bg,
          border: `1px solid ${r.pal.b}`,
          borderRadius: "0.7rem",
          display: "flex",
          alignItems: "flex-start",
          gap: "0.65rem",
        }}>
          <span style={{ fontSize: "1.2rem", lineHeight: 1, marginTop: "0.05rem" }}>{r.icon}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: r.pal.c }}>{r.label}</div>
            <div style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", marginTop: "0.15rem" }}>{r.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function VisualBudgetTable({ accent }: { accent: PalEntry }) {
  const essential = ["طباعة وتوزيع مواد", "أدوات التنفيذ الأساسية", "تكاليف التنقل والتجهيز"];
  const optional  = ["التصميم الاحترافي", "المواد الإضافية",         "الهدايا والتحفيز"];
  const essentialPal = PAL[1];
  const optionalPal  = PAL[6];
  return (
    <div style={{ marginTop: "1.4rem", borderRadius: "0.75rem", overflow: "hidden", border: `1px solid ${accent.b}` }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
        <div style={{ background: essentialPal.bg, padding: "0.65rem 1rem", textAlign: "center", borderBottom: `1px solid ${essentialPal.b}` }}>
          <span style={{ color: essentialPal.c, fontWeight: 700, fontSize: "0.88rem" }}>أساسي ✓</span>
        </div>
        <div style={{ background: optionalPal.bg, padding: "0.65rem 1rem", textAlign: "center", borderBottom: `1px solid ${optionalPal.b}` }}>
          <span style={{ color: optionalPal.c, fontWeight: 700, fontSize: "0.88rem" }}>غير أساسي</span>
        </div>
        {essential.map((item, i) => (
          <>
            <div key={`e-${i}`} style={{
              padding: "0.55rem 1rem",
              background: i % 2 === 0 ? essentialPal.bg : "transparent",
              borderTop: `1px solid ${essentialPal.b}`,
              fontSize: "0.85rem", color: "var(--k-fg-82)",
            }}>{item}</div>
            <div key={`o-${i}`} style={{
              padding: "0.55rem 1rem",
              background: i % 2 === 0 ? optionalPal.bg : "transparent",
              borderTop: `1px solid ${optionalPal.b}`,
              fontSize: "0.85rem", color: "var(--k-fg-60)",
            }}>{optional[i]}</div>
          </>
        ))}
      </div>
      <div style={{
        padding: "0.55rem 1rem",
        background: accent.bg,
        borderTop: `1px solid ${accent.b}`,
        fontSize: "0.8rem",
        color: accent.c,
        textAlign: "center",
        fontWeight: 600,
      }}>
        ابدأ بالأساسيات — يمكن إضافة الباقي لاحقًا
      </div>
    </div>
  );
}

function VisualCommunicationFlow({ accent }: { accent: PalEntry }) {
  const steps = [
    { text: "تواصل داخل الفريق",       pal: PAL[0] },
    { text: "رفع الملاحظات للمشرف",    pal: PAL[3] },
    { text: "متابعة التغذية الراجعة",  pal: PAL[1] },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", alignItems: "center", gap: "0", flexWrap: "wrap" }}>
      {steps.map((step, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", flex: "1 1 auto" }}>
          <div style={{
            flex: 1,
            padding: "0.7rem 0.85rem",
            background: step.pal.bg,
            border: `1px solid ${step.pal.b}`,
            borderRadius: "0.6rem",
            textAlign: "center",
            fontSize: "0.85rem",
            color: "var(--k-fg-82)",
            fontWeight: 500,
            minWidth: 90,
          }}>
            <div style={{
              width: 22, height: 22, borderRadius: "50%",
              background: step.pal.c, color: "#fff",
              fontSize: "0.72rem", fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 0.35rem",
            }}>{i + 1}</div>
            {step.text}
          </div>
          {i < steps.length - 1 && (
            <div style={{ padding: "0 0.3rem", color: "var(--k-fg-25)", fontSize: "1rem", flexShrink: 0 }}>‹</div>
          )}
        </div>
      ))}
    </div>
  );
}

function VisualTimeline({ accent }: { accent: PalEntry }) {
  const stages = [
    { label: "تقديم النموذج",        sub: "إرسال الفكرة بشكل رسمي",         pal: PAL[0] },
    { label: "المراجعة",             sub: "تقييم الوضوح والقابلية",           pal: PAL[3] },
    { label: "التواصل والاعتماد",    sub: "توضيحات إن لزم ثم الموافقة",      pal: PAL[1] },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0" }}>
      {stages.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "stretch", gap: "0.75rem" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 20 }}>
            <div style={{
              width: 16, height: 16, borderRadius: "50%",
              background: s.pal.c, flexShrink: 0,
              border: "2px solid var(--k-bg)",
              boxShadow: `0 0 0 2px ${s.pal.b}`,
              marginTop: "0.7rem",
            }} />
            {i < stages.length - 1 && (
              <div style={{ flex: 1, width: 1.5, background: "var(--k-border)", margin: "4px 0" }} />
            )}
          </div>
          <div style={{ flex: 1, paddingBottom: "0.75rem" }}>
            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: s.pal.c, paddingTop: "0.55rem" }}>{s.label}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", marginTop: "0.15rem" }}>{s.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SlideVisual({ type, accent }: { type: string; accent: PalEntry }) {
  if (type === "initiative-pillars")      return <VisualInitiativePillars accent={accent} />;
  if (type === "good-initiative-criteria") return <VisualGoodInitiativeCriteria accent={accent} />;
  if (type === "need-types")              return <VisualNeedTypes accent={accent} />;
  if (type === "roles")                   return <VisualRoles accent={accent} />;
  if (type === "team-types")              return <VisualTeamTypes accent={accent} />;
  if (type === "resources")              return <VisualResources accent={accent} />;
  if (type === "budget-table")           return <VisualBudgetTable accent={accent} />;
  if (type === "communication-flow")     return <VisualCommunicationFlow accent={accent} />;
  if (type === "timeline")               return <VisualTimeline accent={accent} />;
  return null;
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function ApplyPage() {
  const [location, navigate] = useLocation();
  const view: "intro" | "slides" = location.includes("intro-slides") ? "slides" : "intro";
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [animating, setAnimating] = useState(false);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const slideRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (view !== "slides") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        if (slideIdx < SLIDES.length - 1) goTo(slideIdx + 1, "next");
      } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        if (slideIdx > 0) goTo(slideIdx - 1, "prev");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, slideIdx, animating]);

  const currentSlide = SLIDES[slideIdx];
  const isLast = slideIdx === SLIDES.length - 1;

  function goTo(idx: number, dir: "next" | "prev") {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setSlideIdx(idx);
      setAnimating(false);
    }, 220);
  }

  function handleCheck(id: string, val: boolean) {
    setAnswers((prev) => ({ ...prev, [id]: val }));
  }

  return (
    <div dir="rtl" style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", color: "var(--k-fg)" }}>
      {/* ── Shared Navbar ── */}
      <Navbar />
      {/* ── Slide counter strip (slides view only) ── */}
      {view === "slides" && (
        <div style={{
          position: "sticky", top: 64, zIndex: 40,
          background: "var(--k-nav-bg)", backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--k-nav-border)",
          padding: "0.45rem 2rem",
          display: "flex", alignItems: "center", justifyContent: "flex-start",
          direction: "rtl",
        }}>
          <span style={{ fontSize: "0.82rem", color: "var(--k-fg-60)", fontWeight: 500 }}>
            السلايد {slideIdx + 1} من {SLIDES.length}
          </span>
        </div>
      )}
      {/* ════════════════ INTRO VIEW ════════════════ */}
      {view === "intro" && (
        <div>
          {/* Hero */}
          <div style={{ position: "relative", overflow: "hidden", paddingTop: "clamp(3rem, 8vh, 6rem)", paddingBottom: "clamp(3rem, 8vh, 5rem)", textAlign: "center" }}>
            <svg aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.7 }} viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
              <defs>
                <radialGradient id="rg-b" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-blue)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--k-c-blue)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rg-p" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-purple)" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="var(--k-c-purple)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rg-g" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-teal)" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="var(--k-c-teal)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="rg-a" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-amber)" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="var(--k-c-amber)" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="600" cy="280" rx="520" ry="250" fill="url(#rg-b)" />
              <ellipse cx="200" cy="180" rx="220" ry="160" fill="url(#rg-p)" />
              <ellipse cx="1000" cy="400" rx="220" ry="160" fill="url(#rg-g)" />
              <ellipse cx="900" cy="100" rx="160" ry="100" fill="url(#rg-a)" />
              {Array.from({ length: 10 }).map((_, row) =>
                Array.from({ length: 20 }).map((_, col) => {
                  const colors = ["var(--k-c-blue)", "var(--k-c-purple)", "var(--k-c-teal)", "var(--k-c-amber)", "var(--k-c-orange)", "var(--k-c-pink)"];
                  return (
                    <circle key={`${row}-${col}`} cx={col * 65 + 30} cy={row * 65 + 30} r="1.2" fill={colors[(row + col) % colors.length]} opacity={0.13} />
                  );
                })
              )}
              <circle cx="600" cy="300" r="180" stroke="var(--k-c-blue)" strokeWidth="0.7" fill="none" opacity="0.15" strokeDasharray="4 10">
                <animateTransform attributeName="transform" type="rotate" from="0 600 300" to="360 600 300" dur="60s" repeatCount="indefinite" />
              </circle>
              <circle cx="600" cy="300" r="280" stroke="var(--k-c-purple)" strokeWidth="0.5" fill="none" opacity="0.1" strokeDasharray="6 14">
                <animateTransform attributeName="transform" type="rotate" from="360 600 300" to="0 600 300" dur="90s" repeatCount="indefinite" />
              </circle>
            </svg>
            <div style={{ position: "relative", zIndex: 2, maxWidth: 680, margin: "0 auto", padding: "0 1.5rem" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: "0.5rem",
                background: "var(--k-teal-10)", border: "1px solid rgba(26,171,181,0.25)",
                borderRadius: "2rem", padding: "0.35rem 1rem", marginBottom: "1.75rem",
              }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--k-teal)", display: "block" }} />
                <span style={{ fontSize: "0.8rem", color: "var(--k-teal)", fontWeight: 600, letterSpacing: "0.04em" }}>
                  قسم المبادرات الطلابية — KFUPM
                </span>
              </div>
              <h1 style={{
                fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
                fontSize: "clamp(2.2rem, 5vw, 3.4rem)", fontWeight: 700, color: "var(--k-fg)",
                lineHeight: 1.2, margin: "0 0 1.25rem",
              }}>قبل أن تبدأ في التقديم</h1>
              <p style={{ fontSize: "clamp(1rem, 1.8vw, 1.15rem)", color: "var(--k-fg-muted)", lineHeight: 1.85, margin: "0 0 2.25rem", maxWidth: 560, marginInline: "auto" }}>
                هذا الدليل يساعدك على فهم الأساسيات قبل تعبئة نموذج المبادرات — من وضوح الفكرة، وتحديد الاحتياج، وبناء الفريق، إلى التفكير في الموارد وما يحدث بعد التقديم.
              </p>
              <div style={{ display: "inline-flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
                <button
                  onClick={() => navigate("/apply/intro-slides")}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "0.6rem",
                    background: "var(--k-btn-primary-bg)", color: "var(--k-btn-primary-fg)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "1.02rem", fontWeight: 600,
                    padding: "0.85rem 2.2rem", borderRadius: "999px",
                    border: "1px solid var(--k-teal-45)", cursor: "pointer",
                    boxShadow: "0 4px 24px rgba(17,95,102,0.4)",
                    transition: "all 0.18s ease",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.filter = "brightness(1.15)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.filter = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  ابدأ الإطلاع والتقديم
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  onClick={() => navigate("/regulations")}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "0.55rem",
                    background: "transparent", color: "var(--k-teal)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "1.02rem", fontWeight: 600,
                    padding: "0.85rem 2.2rem", borderRadius: "999px",
                    border: "1px solid var(--k-teal-45)", cursor: "pointer",
                    transition: "all 0.18s ease",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                    <path d="M3 2h6l3 3v8a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
                    <path d="M9 2v3h3M5 8h5M5 10.5h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  </svg>
                  اللوائح والضوابط
                </button>
              </div>
            </div>
          </div>

          <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 1.5rem", borderTop: "1px solid var(--k-border)" }} />

          {/* Cards */}
          <div style={{ maxWidth: 900, margin: "0 auto", padding: "3rem 1.5rem 4rem" }}>
            <p style={{ textAlign: "center", fontSize: "0.88rem", color: "var(--k-fg-faint)", letterSpacing: "0.1em", fontWeight: 500, marginBottom: "2rem", textTransform: "uppercase" }}>
              ما ستطّلع عليه في هذا الدليل
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "1.1rem" }}>
              {INTRO_CARDS.map((card, i) => {
                const cp = PAL[card.palIdx];
                return (
                  <div
                    key={i}
                    style={{ background: cp.bg, border: `1px solid ${cp.b}`, borderRadius: "1rem", padding: "1.5rem 1.25rem", transition: "all 0.2s ease", color: cp.c }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.filter = "brightness(1.08)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.filter = "none"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; }}
                  >
                    <div style={{ marginBottom: "0.9rem", color: cp.c }}>{card.icon}</div>
                    <h3 style={{ fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif", fontSize: "1rem", fontWeight: 700, color: cp.c, margin: "0 0 0.4rem" }}>{card.title}</h3>
                    <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", lineHeight: 1.7, margin: 0 }}>{card.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
      {/* ════════════════ SLIDES VIEW ════════════════ */}
      {view === "slides" && (
        <div style={{ minHeight: "calc(100vh - 60px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1.5rem 3rem" }}>
          {(() => {
            const accent = PAL[slideIdx % PAL.length];
            return (
              <>
          {/* Progress bar */}
          <div style={{ width: "100%", maxWidth: 680, height: 3, background: "var(--k-border)", borderRadius: 2, marginBottom: "2.5rem", overflow: "hidden" }}>
            <div style={{ height: "100%", background: "linear-gradient(to left, #115F66, rgba(17,95,102,0.5))", borderRadius: 2, width: `${((slideIdx + 1) / SLIDES.length) * 100}%`, transition: "width 0.35s ease" }} />
          </div>

          {/* Slide card */}
          <div
            ref={slideRef}
            style={{
              width: "100%", maxWidth: 680,
              background: "var(--k-bg-card)",
              borderRadius: "1.25rem",
              border: "1px solid var(--k-border)",
              boxShadow: "0 8px 48px rgba(0,0,0,0.18)",
              padding: "clamp(1.75rem, 4vw, 2.75rem)",
              opacity: animating ? 0 : 1,
              transform: animating ? `translateX(${direction === "next" ? "20px" : "-20px"})` : "translateX(0)",
              transition: "opacity 0.2s ease, transform 0.2s ease",
            }}
          >
            {/* Slide number badge */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.5rem" }}>
              <span style={{
                width: 32, height: 32, borderRadius: "50%",
                background: "rgba(17,95,102,0.10)", border: "1.5px solid rgba(17,95,102,0.30)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.8rem", fontWeight: 700, color: "#115F66", flexShrink: 0,
              }}>
                {String(currentSlide.num).padStart(2, "0")}
              </span>
              <div style={{ height: 1.5, flex: 1, background: "rgba(17,95,102,0.12)", borderRadius: 1 }} />
            </div>

            {/* Title */}
            <h2 style={{
              fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
              fontSize: "clamp(1.4rem, 3vw, 2rem)", fontWeight: 700, color: "var(--k-fg)",
              lineHeight: 1.3, margin: "0 0 1.25rem",
            }}>
              {currentSlide.title}
            </h2>

            {/* Body paragraphs */}
            {currentSlide.paragraphs.map((p, i) => (
              <p key={i} style={{ fontSize: "clamp(0.95rem, 1.6vw, 1.05rem)", color: "var(--k-fg-82)", lineHeight: 1.85, margin: "0 0 0.85rem" }}>
                {p}
              </p>
            ))}

            {/* Reflection questions */}
            {currentSlide.questions && (
              <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <p style={{ fontSize: "0.8rem", color: "var(--k-fg-faint)", margin: "0 0 0.3rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" }}>تساؤلات للتفكير</p>
                {currentSlide.questions.map((q, qi) => {
                  const qp = PAL[(slideIdx + qi) % PAL.length];
                  return (
                    <div key={qi} style={{
                      display: "flex", alignItems: "flex-start", gap: "0.65rem",
                      padding: "0.8rem 1rem",
                      background: qp.bg,
                      border: `1px solid ${qp.b}`,
                      borderRadius: "0.65rem",
                    }}>
                      <span style={{
                        width: 22, height: 22, borderRadius: "50%",
                        background: qp.c,
                        color: "#fff", fontSize: "0.75rem", fontWeight: 700,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0, marginTop: "0.05rem",
                      }}>{qi + 1}</span>
                      <span style={{ fontSize: "0.93rem", color: "var(--k-fg-muted)", lineHeight: 1.65 }}>{q}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Slide-specific visual */}
            {currentSlide.visual && <SlideVisual type={currentSlide.visual} accent={accent} />}

            {/* Checkbox interactive (slide 10 only) */}
            {currentSlide.interactive && (
              <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {currentSlide.interactive.map((field) => (
                  <label
                    key={field.id}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.75rem",
                      cursor: "pointer", padding: "0.75rem 1rem",
                      borderRadius: "0.6rem",
                      border: `1.5px solid ${answers[field.id] ? "rgba(26,171,181,0.45)" : "rgba(17,95,102,0.2)"}`,
                      background: answers[field.id] ? "rgba(26,171,181,0.08)" : "rgba(17,95,102,0.04)",
                      transition: "all 0.18s ease", userSelect: "none",
                    }}
                    onClick={() => handleCheck(field.id, !answers[field.id])}
                  >
                    <div style={{
                      width: 20, height: 20, borderRadius: 5,
                      border: `2px solid ${answers[field.id] ? "var(--k-teal)" : "var(--k-fg-25)"}`,
                      background: answers[field.id] ? "var(--k-teal)" : "transparent",
                      flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.15s ease",
                    }}>
                      {answers[field.id] && (
                        <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                          <path d="M1 4.5L4 7.5L10 1" stroke="var(--k-bg)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize: "0.97rem", color: answers[field.id] ? "var(--k-fg)" : "var(--k-fg-muted)", fontWeight: answers[field.id] ? 600 : 400 }}>
                      {field.label}
                    </span>
                  </label>
                ))}
              </div>
            )}

            {/* Last slide CTA */}
            {isLast && (
              <div style={{
                marginTop: "2rem", padding: "1.5rem",
                background: "rgba(17,95,102,0.07)",
                borderRadius: "1rem", border: "1px solid rgba(17,95,102,0.20)", textAlign: "center",
              }}>
                <p style={{ fontSize: "0.95rem", color: "var(--k-fg-muted)", margin: "0 0 1.1rem", lineHeight: 1.7, fontWeight: 500 }}>
                  أنت الآن جاهز للخطوة التالية
                </p>
                <a
                  href="/submit"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "0.5rem",
                    background: "var(--k-btn-primary-bg)", color: "var(--k-btn-primary-fg)",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontWeight: 700, fontSize: "1.02rem",
                    padding: "0.8rem 2rem", borderRadius: "999px",
                    border: "1px solid var(--k-teal-45)",
                    textDecoration: "none", transition: "all 0.18s ease",
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.filter = "brightness(1.15)"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.filter = "none"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)"; }}
                >
                  قدّم مبادرتك الآن
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "2rem", width: "100%", maxWidth: 680, justifyContent: "space-between" }}>
            <button
              onClick={() => slideIdx > 0 && goTo(slideIdx - 1, "prev")}
              disabled={slideIdx === 0}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                background: "transparent",
                border: "1.5px solid", borderColor: slideIdx === 0 ? "var(--k-border-weak)" : "rgba(17,95,102,0.40)",
                color: slideIdx === 0 ? "var(--k-fg-25)" : "#115F66",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.9rem", fontWeight: 600,
                padding: "0.6rem 1.2rem", borderRadius: "0.6rem",
                cursor: slideIdx === 0 ? "default" : "pointer", transition: "all 0.15s ease",
              }}
              onMouseEnter={e => { if (slideIdx > 0) { (e.currentTarget as HTMLButtonElement).style.borderColor = "#115F66"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(17,95,102,0.06)"; } }}
              onMouseLeave={e => { if (slideIdx > 0) { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(17,95,102,0.40)"; (e.currentTarget as HTMLButtonElement).style.background = "transparent"; } }}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              السابق
            </button>

            <div style={{ display: "flex", gap: "0.4rem" }}>
              {SLIDES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i, i > slideIdx ? "next" : "prev")}
                  title={`سلايد ${i + 1}`}
                  style={{
                    width: i === slideIdx ? 22 : 7, height: 7, borderRadius: 4,
                    background: i === slideIdx ? "#115F66" : "var(--k-border)",
                    border: "none", cursor: "pointer", padding: 0, transition: "all 0.25s ease",
                  }}
                />
              ))}
            </div>

            <button
              onClick={() => !isLast && goTo(slideIdx + 1, "next")}
              disabled={isLast}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                background: isLast ? "var(--k-border-weak)" : "#115F66",
                border: "none",
                color: isLast ? "var(--k-fg-25)" : "#fff",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.9rem", fontWeight: 600,
                padding: "0.6rem 1.2rem", borderRadius: "0.6rem",
                cursor: isLast ? "default" : "pointer", transition: "all 0.15s ease",
              }}
              onMouseEnter={e => { if (!isLast) (e.currentTarget as HTMLButtonElement).style.filter = "brightness(1.12)"; }}
              onMouseLeave={e => { if (!isLast) (e.currentTarget as HTMLButtonElement).style.filter = "none"; }}
            >
              التالي
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <p style={{ marginTop: "1.2rem", fontSize: "0.78rem", color: "var(--k-fg-25)", textAlign: "center" }}>
            يمكنك استخدام أسهم لوحة المفاتيح للتنقل ←→
          </p>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
