import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { useLanguage } from "@/lib/i18n";

// ─── 7-colour rotating palette ────────────────────────────────────────────────

const PAL = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
] as const;

type PalEntry = typeof PAL[number];

// ─── Slide type ────────────────────────────────────────────────────────────────

type ClassifyItem = { id: string; label: string };

type Slide = {
  num: number;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  note?: string;
  visual?: string;
  classify?: ClassifyItem[];
};

// ─── Slides data (19 slides — bilingual) ──────────────────────────────────────

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
  {
    num: 1,
    title: ar ? "المقدمة — أول مهمة كقائد للمبادرة" : "Introduction — Your First Task as Initiative Leader",
    paragraphs: ar ? [
      "يُعدّ تجهيز الميزانية أول وأحد أهم المراحل في دورة المبادرات والفعاليات الطلابية، فهو الأساس الذي يُبنى عليه نجاح التنفيذ وجودة المخرجات.",
      "ميزانية واضحة ومخطط لها بعناية تساعد على:",
    ] : [
      "Budget preparation is the first and most important phase in the student initiative and event lifecycle — it is the foundation upon which execution success and output quality are built.",
      "A clear, carefully planned budget helps you:",
    ],
    visual: "budget-benefits-detailed",
  },
  {
    num: 2,
    title: ar ? "استلام القالب — خريطة الطريق" : "Receiving the Template — Your Roadmap",
    paragraphs: ar ? [
      "يركّز هذا القسم على توضيح منهجية إعداد الميزانية للمبادرات التابعة للعمادة، ابتداءً من حصر الاحتياجات الفعلية للمبادرة، مروراً بتقدير التكاليف المباشرة وغير المباشرة، ووصولاً إلى إعداد نماذج مالية يمكن مشاركتها في اجتماع مع عمادة شؤون الطلاب لاعتماد الميزانية أو دعمها جزئياً أو كلياً.",
      "الخط الزمني للبدء من القالب وصولاً إلى اجتماع الميزانية:",
    ] : [
      "This section explains the methodology for preparing budgets for Deanship-affiliated initiatives — from identifying actual needs, estimating direct and indirect costs, to preparing financial models to share in a budget meeting with Student Affairs for full or partial approval.",
      "Timeline from template to budget meeting:",
    ],
    visual: "budget-timeline",
  },
  {
    num: 3,
    title: ar ? "تحديد المستلزمات — البداية الحقيقية" : "Identifying Requirements — The Real Starting Point",
    paragraphs: ar ? [
      "تبدأ أول عملية في تجهيز ميزانية المبادرة في تحديد المستلزمات. هذه الخطوة هي الأساس الذي تُبنى عليه جميع القرارات المالية اللاحقة، وهي التي تُمكّنك من فهم ما تحتاجه فعلياً، وما يمكن الاستغناء عنه عند الحاجة.",
    ] : [
      "The first step in initiative budget preparation is identifying requirements. This step is the foundation for all subsequent financial decisions — it helps you understand what you genuinely need and what can be cut when necessary.",
    ],
    visual: "needs-intro",
  },
  {
    num: 4,
    title: ar ? "فهم قالب الميزانية الخاص بالعمادة" : "Understanding the Deanship Budget Template",
    paragraphs: ar ? [
      "توفر العمادة قالباً موحداً (ملف إكسل) يحتوي على مجموعة من البنود التي تُعتبر من وجهة نظر العمادة بنوداً ضرورية لتنفيذ الفعاليات، مثل: بروشورات ونشرات تعريفية، أدوات مكتبية (أقلام، أوراق، ملفات…)، بوسترات ولوحات، وبعض المواد التنظيمية الأساسية.",
      "يُعامل هذا القالب على أنه الحد الأدنى المقبول لدعم الفعالية، وبالتالي:",
    ] : [
      "The Deanship provides a standardized template (Excel file) containing items considered necessary for events — such as printed brochures, office supplies (pens, paper, folders…), posters, and basic organizational materials.",
      "This template is treated as the minimum acceptable standard for event support, therefore:",
    ],
    visual: "template-min-rules",
  },
  {
    num: 5,
    title: ar ? "دورك كمدير المشروع | مسؤول عن المبادرة | قائد الفعالية" : "Your Role as Project Manager | Initiative Lead | Event Coordinator",
    paragraphs: ar ? [
      "مهمتك عند تعبئة قالب الميزانية لا تقتصر على الأرقام — بل تشمل تقديم تبريرات منطقية مقنعة. اتبع هذه الخطوات:",
    ] : [
      "Your task when filling the budget template goes beyond numbers — it includes providing logical, convincing justifications. Follow these steps:",
    ],
    visual: "role-stepper-full",
  },
  {
    num: 6,
    title: ar ? "الملف الداخلي لمسؤول الفعالية" : "The Internal File for the Event Coordinator",
    paragraphs: ar ? [
      "إلى جانب القالب الرسمي، تحتاج إلى إعداد ملف إكسل داخلي خاص بك (يُراجع لاحقاً من قبل العمادة)، هدفه أن يعطيك صورة كاملة عن احتياجات الفعالية، سواء كانت معتمدة في قالب العمادة أو غير موجودة فيه.",
      "في هذا الملف، تقوم بـ:",
    ] : [
      "In addition to the official template, you need to prepare your own internal Excel file (reviewed later by the Deanship) to give you a complete picture of event needs — whether or not they are in the Deanship template.",
      "In this file, you will:",
    ],
    visual: "internal-file-tasks",
  },
  {
    num: 7,
    title: ar ? "ربط كل بند بمبلغ تقديري" : "Linking Each Item to an Estimated Cost",
    paragraphs: ar ? [
      "ضمن الملف الداخلي، يجب ربط كل بند بثلاثة عناصر مالية واضحة:",
    ] : [
      "In your internal file, each item must be linked to three clear financial elements:",
    ],
    visual: "cost-breakdown",
  },
  {
    num: 8,
    title: ar ? "كيف تميّز بين الضروري والكمالي؟" : "How to Distinguish Between Essential and Non-Essential?",
    paragraphs: ar ? [
      "عند إضافة أي بند في ملفك الداخلي، استخدم الأسئلة التالية لتحديد نوعه:",
    ] : [
      "When adding any item in your internal file, use the following questions to determine its type:",
    ],
    visual: "classify-questions",
  },
  {
    num: 9,
    title: ar ? "الخلاصة — أنت الآن على بُعد خطوات" : "Summary — You Are Now Just Steps Away",
    paragraphs: ar ? [
      "وبهذا، أصبحت الآن على بُعد خطوات بسيطة من صناعة ملف ميزانية استثنائي يميّز مبادرتك عن غيرها.",
      "كل ما تحتاجه هو أن توسّع دائرة تفكيرك لتشمل رحلة المبادرة كاملة من أول فكرة تخطر في بالك، مروراً بمرحلة التخطيط والتنفيذ، وحتى لحظة إغلاق المبادرة وتقييم أثرها.",
    ] : [
      "You are now just a few simple steps away from creating an exceptional budget file that sets your initiative apart.",
      "All you need is to expand your thinking to encompass the full initiative journey — from the first idea, through planning and execution, to the moment the initiative closes and its impact is evaluated.",
    ],
    visual: "classification-grid",
  },
  {
    num: 10,
    title: ar ? "تصنيف المستلزمات — تطبيق عملي" : "Classifying Requirements — Practical Exercise",
    paragraphs: ar ? [
      "صنّف كل بند من البنود التالية كـ ضروري أو كمالي. اضغط على الزر المناسب لكل بند.",
    ] : [
      "Classify each of the following items as essential or non-essential. Press the appropriate button for each item.",
    ],
    classify: ar ? [
      { id: "i1", label: "مطبوعات ورقية — بروشورات ونشرات تعريفية" },
      { id: "i2", label: "أدوات مكتبية — أقلام، أوراق، ملفات" },
      { id: "i3", label: "بوسترات ولوحات إرشادية" },
      { id: "i4", label: "هدايا تذكارية إضافية للضيوف" },
      { id: "i5", label: "مواد تنظيمية أساسية" },
      { id: "i6", label: "زينة إضافية وديكور متقدم" },
      { id: "i7", label: "تغطية تصوير احترافية موسعة" },
      { id: "i8", label: "ضيافة مطوّرة" },
    ] : [
      { id: "i1", label: "Printed materials — brochures and informational flyers" },
      { id: "i2", label: "Office supplies — pens, paper, folders" },
      { id: "i3", label: "Posters and signage boards" },
      { id: "i4", label: "Additional commemorative gifts for guests" },
      { id: "i5", label: "Basic organizational materials" },
      { id: "i6", label: "Extra decorations and advanced décor" },
      { id: "i7", label: "Extended professional photography coverage" },
      { id: "i8", label: "Enhanced hospitality" },
    ],
  },
  {
    num: 11,
    title: ar ? "التفكير في كامل دورة الفعالية" : "Thinking Through the Full Event Lifecycle",
    paragraphs: ar ? [
      "تحديد المستلزمات لا يعني التفكير في يوم الفعالية فقط، بل في جميع مراحلها.",
      "في كل مرحلة من هذه المراحل: فكّر — ما الذي أحتاجه مادياً هنا؟ | صنّف — ضروري أم كمالي؟ | دوّن — اكتبه في ملفك الداخلي.",
    ] : [
      "Identifying requirements means thinking beyond just the event day — it means thinking through all phases.",
      "For each phase: Think — What do I physically need here? | Classify — Essential or non-essential? | Record — Write it in your internal file.",
    ],
    visual: "event-lifecycle",
    note: ar
      ? "تنبيه هام: هذه النقطة هي جوهر التخطيط المالي السليم؛ فالتفكير الشامل يجنبك الارتباك ويضمن استمرارية العمل دون توقفات مفاجئة بسبب نقص الموارد أو سوء التقدير. سيتم التفصيل في آلية إنشاء دورة حياة المبادرة في الفصل القادم."
      : "Important note: This point is the core of sound financial planning. Comprehensive thinking avoids confusion and ensures continuity without sudden stops due to resource shortages or poor estimation. The initiative lifecycle mechanism will be detailed in the next chapter.",
  },
  {
    num: 12,
    title: ar ? "بناء ميزانيتك — Best & Worst Case" : "Building Your Budget — Best & Worst Case",
    paragraphs: ar ? [
      "من المهم دائماً أن تضع في البال جميع الحالات الممكنة — الجيدة منها والسيئة — في الحسبان حتى تضمن أن تكون قد حسبت جميع الاحتمالات الممكنة والتي قد تؤثر على المبادرة أو الإدارة المالية.",
      "حتى لو لم تُفصّلها بالكامل، يكفي أن تبدأ بالتفكير بهذه العقلية عند تحديد المستلزمات، لتكون جاهزاً لأي مصيبة قد تقع عليك خلال قيادة المبادرة.",
    ] : [
      "It is always important to consider all possible scenarios — good and bad — to ensure you have accounted for all possibilities that may affect the initiative or its financial management.",
      "Even if you don't detail them fully, it is enough to start thinking with this mindset when identifying requirements, so you are ready for any setback during the initiative.",
    ],
    visual: "scenarios",
    note: ar
      ? "ملاحظة مهمة: سيكون هناك قسم كامل يتكلم عن دورة حياة المبادرة."
      : "Important note: There will be a dedicated section discussing the initiative lifecycle.",
  },
  {
    num: 13,
    title: ar ? "الملف الشخصي والجهات الداعمة" : "The Initiative Profile and Supporting Entities",
    paragraphs: ar ? [
      "الملف الشخصي للمبادرة مبني على وجود جهة داعمة (راعٍ أو أكثر) تتولى تمويل جزء من الاحتياجات الكمالية.",
      "لذلك، وحتى تظهر الفعالية بالشكل المطلوب وبالجودة المستهدفة، يجب على مسؤول الفعالية دراسة آلية دعم الفعالية من جهة المبادرة والجهات الراعية والتأكد من توفر المبالغ المالية الكافية لتغطية هذه الكماليات، دون الإخلال بالحد الأدنى من المتطلبات الضرورية لتنفيذ الفعالية.",
    ] : [
      "The initiative profile relies on the existence of a supporting entity (one or more sponsors) to fund part of the non-essential needs.",
      "To ensure the event meets the desired standard and quality, the event coordinator must study the support mechanism from both the initiative and sponsors, and confirm sufficient funds exist to cover non-essentials without compromising essential requirements.",
    ],
    note: ar
      ? "ملاحظة: سيتم نقاش آلية الدعم وطلب الرعايات في كتيب الرعايات."
      : "Note: The support mechanism and sponsorship requests will be discussed in the Sponsorships Guide.",
    visual: "sponsor-note",
  },
  {
    num: 14,
    title: ar ? "التجهيز لاجتماع الميزانية مع العمادة" : "Preparing for the Budget Meeting with the Deanship",
    paragraphs: ar ? [
      "اجتماع الميزانية مع العمادة هو محطة حاسمة تتجاوز مجرد عرض الأرقام؛ إنه فرصة ذهبية لإبراز قدرتك على إدارة الموارد بفعالية، وإقناع العمادة بأن مبادرتك تستحق الدعم الكامل.",
      "لتحقيق أقصى استفادة من هذا الاجتماع، يجب أن تكون مستعداً على الصعيدين المالي والشخصي، مع التركيز على تقديم احتياجاتك بأسلوب مقنع ومدروس.",
    ] : [
      "The budget meeting with the Deanship is a pivotal moment beyond just presenting numbers — it is a golden opportunity to showcase your ability to manage resources effectively and convince the Deanship that your initiative deserves full support.",
      "To maximize the benefit of this meeting, you must be prepared financially and personally, focusing on presenting your needs in a convincing and well-considered manner.",
    ],
    visual: "meeting-overview",
  },
  {
    num: 15,
    title: ar ? "١. الإعداد المالي الشامل — مراجعة الميزانية وتجهيز الحجج" : "1. Comprehensive Financial Preparation — Budget Review & Arguments",
    paragraphs: ar ? [
      "قبل الاجتماع، يجب أن تكون مُلمّاً بكل تفاصيل ميزانيتك الخاصة التي أعددتها بسيناريوهاتها المختلفة:",
    ] : [
      "Before the meeting, you must be fully versed in every detail of your budget and its various scenarios:",
    ],
    visual: "financial-prep",
  },
  {
    num: 16,
    title: ar ? "٢. إعداد العرض التقديمي الفعّال — تسويق المبادرة وقائدها" : "2. Preparing an Effective Presentation — Marketing the Initiative and Its Leader",
    paragraphs: ar ? [
      "عرضك التقديمي يجب أن يكون موجزاً، واضحاً، ومقنعاً، يجمع بين عرض الأرقام وتسويق قيمة مبادرتك وقدراتك القيادية:",
    ] : [
      "Your presentation must be concise, clear, and persuasive — combining the presentation of numbers with marketing the value of your initiative and your leadership capabilities:",
    ],
    visual: "presentation-tips",
  },
  {
    num: 17,
    title: ar ? "٣. تقديم الاحتياجات بأسلوب مقنع" : "3. Presenting Needs in a Convincing Manner",
    paragraphs: ar ? [
      "على الرغم من أنك تقوم داخلياً بتصنيف المستلزمات إلى ضروريات وكماليات لإدارة ميزانيتك بذكاء، إلا أنه عند عرضها على العمادة، من المهم أن تقدم كل بند تطلبه بطريقة تبرز أهميته وقيمته للمبادرة:",
    ] : [
      "Although internally you classify items as essential and non-essential to manage your budget intelligently, when presenting to the Deanship it is important to present each requested item in a way that highlights its importance and value to the initiative:",
    ],
    visual: "persuasive-tips",
    note: ar
      ? "الهدف: تقليل احتمالية قيام العمادة بتقليص أو حذف البنود بشكل كبير، والحفاظ على أكبر قدر ممكن من العناصر التي تراها ضرورية لنجاح الفعالية وجودتها. وفي الوقت نفسه، تبقى لديك أنت كقائد فعالية خطة بديلة داخلية، تستطيع من خلالها التكيّف إذا تم تقليص الميزانية فعلاً."
      : "Goal: Reduce the likelihood of the Deanship significantly cutting or removing items, preserving as many elements as possible that you deem necessary for event success and quality. At the same time, you as the event leader retain an internal backup plan to adapt if the budget is actually reduced.",
  },
  {
    num: 18,
    title: ar ? "٤. الثقة والإدراك الكامل للموقف" : "4. Confidence and Full Situational Awareness",
    paragraphs: ar ? [
      "التجهيز لاجتماع الميزانية هو عملية استراتيجية تتطلب فهماً عميقاً لاحتياجات مبادرتك، والقدرة على تبرير كل بند، والمرونة في التعامل مع التعديلات المحتملة، بالإضافة إلى مهارة في تسويق قيمة مبادرتك وقدراتك القيادية.",
    ] : [
      "Preparing for the budget meeting is a strategic process that requires a deep understanding of your initiative's needs, the ability to justify each item, flexibility in handling potential adjustments, and skill in marketing your initiative's value and your leadership capabilities.",
    ],
    visual: "confidence-tips",
  },
  {
    num: 19,
    title: ar ? "ملخص القسم" : "Section Summary",
    paragraphs: ar ? [
      "الآن أنت تعرف كيف تُعدّ ميزانية فعاليتك بشكل صحيح. تذكّر النموذج الذهني الثلاثي:",
    ] : [
      "Now you know how to prepare your event budget correctly. Remember the three-part mental model:",
    ],
    visual: "summary-steps",
  },
];
}

// ─── Intro cards ───────────────────────────────────────────────────────────────

function getIntroCards(lang: string) {
  const ar = lang === "ar";
  return [
  {
    palIdx: 0,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <rect x="4" y="6" width="20" height="16" rx="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 12h10M9 16h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    title: ar ? "قالب العمادة" : "Deanship Template",
    desc: ar ? "فهم القالب الرسمي وكيفية تعبئته بدقة." : "Understanding the official template and how to fill it accurately.",
  },
  {
    palIdx: 1,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M7 14h14M14 7l7 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: ar ? "خريطة العملية" : "Process Roadmap",
    desc: ar ? "تسلسل خطوات بناء الميزانية من البداية للموافقة." : "Step-by-step budget building from start to approval.",
  },
  {
    palIdx: 2,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="9" cy="9" r="3" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="19" cy="9" r="3" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="9" cy="19" r="3" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="19" cy="19" r="3" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    title: ar ? "التصنيف" : "Classification",
    desc: ar ? "التمييز بين ما هو ضروري وما هو كمالي في بنود الميزانية." : "Distinguishing essential from non-essential budget items.",
  },
  {
    palIdx: 3,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M14 4v20M4 14h20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="14" cy="14" r="9" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    title: ar ? "تقدير التكلفة" : "Cost Estimation",
    desc: ar ? "ربط كل بند بكمية وسعر وحدة واضحَين." : "Linking each item to a clear quantity and unit price.",
  },
  {
    palIdx: 4,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M7 14h4l3-7 4 14 3-7h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: ar ? "الحالات المتوقعة" : "Expected Scenarios",
    desc: ar ? "التخطيط لأفضل وأسوأ السيناريوهات المالية." : "Planning for the best and worst financial scenarios.",
  },
  {
    palIdx: 5,
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <rect x="5" y="8" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9 8V6a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="14" cy="15" r="2" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
    title: ar ? "اجتماع العمادة" : "Deanship Meeting",
    desc: ar ? "كيف تعرض ميزانيتك بأسلوب مقنع ومدروس." : "How to present your budget in a convincing and well-considered manner.",
  },
];
}

// ─── Visual sub-components ─────────────────────────────────────────────────────

function VisualBudgetBenefitsDetailed({ accent }: { accent: PalEntry }) {
  const benefits = [
    {
      label: "اتخاذ قرارات واقعية",
      desc: "إدراكك الدقيق لاحتياجات المبادرة يساعدك على إدارة الأمور المالية بشكل أكثر سلاسة وواقعية.",
      pal: PAL[0],
    },
    {
      label: "ترشيد الإنفاق",
      desc: "معرفة آلية ترتيب الأولويات في الإدارة المالية تُمكّنك من توجيه الصرف نحو البنود الأكثر أهمية.",
      pal: PAL[1],
    },
    {
      label: "ضمان الاستفادة المثلى من الموارد المتاحة",
      desc: "تجنّب الإسراف في استخدام الموارد المتاحة يتيح لك مساحة أكبر لوضع خطط أوسع وأفضل للمبادرة.",
      pal: PAL[2],
    },
    {
      label: "تعزيز موثوقية المبادرة أمام المسؤولين والشركات",
      desc: "وضوح سير الميزانية وشفافية خطتك المالية يعززان ثقة العمادة والجهات الراعية في مبادرتك.",
      pal: PAL[3],
    },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginTop: "1.4rem" }}>
      {benefits.map((b, i) => (
        <div key={i} style={{
          padding: "1rem",
          background: b.pal.bg,
          border: `1px solid ${b.pal.b}`,
          borderRadius: "0.85rem",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", marginBottom: "0.5rem" }}>
            <div style={{
              width: 26, height: 26, borderRadius: "50%",
              background: b.pal.c, color: "#fff",
              fontSize: "0.78rem", fontWeight: 700, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>{i + 1}</div>
            <span style={{ fontSize: "0.88rem", color: b.pal.c, fontWeight: 700, lineHeight: 1.3 }}>{b.label}</span>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", lineHeight: 1.6, margin: 0 }}>{b.desc}</p>
        </div>
      ))}
    </div>
  );
}

function VisualBudgetTimeline({ accent }: { accent: PalEntry }) {
  return (
    <div style={{ marginTop: "1.4rem" }}>
      {/* ── Flowchart SVG ── */}
      <svg
        viewBox="0 0 700 248"
        style={{ width: "100%", height: "auto", display: "block", direction: "ltr", overflow: "visible" }}
        fontFamily="'IBM Plex Sans Arabic', sans-serif"
      >
        <defs>
          {/* Default dark arrow */}
          <marker id="arr-d" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--k-fg-muted)" />
          </marker>
          {/* Teal arrow for start/end */}
          <marker id="arr-t" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#1aabb5" />
          </marker>
          {/* Pink/orange arrow for feedback */}
          <marker id="arr-f" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#e46c5d" />
          </marker>
        </defs>

        {/* ══ MAIN ROW ARROWS (right → left in SVG = left ← right in Arabic) ══ */}

        {/* البداية → تحديد المستلزمات */}
        <line x1="576" y1="82" x2="546" y2="82" stroke="var(--k-fg-muted)" strokeWidth="1.5" markerEnd="url(#arr-d)" />
        <text x="561" y="73" textAnchor="middle" fill="var(--k-fg-faint)" fontSize="8.5">استلام قالب الميزانية</text>

        {/* تحديد → تجهيز */}
        <line x1="396" y1="82" x2="358" y2="82" stroke="var(--k-fg-muted)" strokeWidth="1.5" markerEnd="url(#arr-d)" />
        <text x="377" y="73" textAnchor="middle" fill="var(--k-fg-faint)" fontSize="8.5">تم تعبئة جميع البنود</text>

        {/* تجهيز → القبول */}
        <line x1="212" y1="82" x2="175" y2="82" stroke="var(--k-fg-muted)" strokeWidth="1.5" markerEnd="url(#arr-d)" />
        <text x="193" y="73" textAnchor="middle" fill="var(--k-fg-faint)" fontSize="8.5">عرض التقديمي</text>

        {/* القبول → مقبولة */}
        <line x1="76" y1="82" x2="50" y2="82" stroke="#1aabb5" strokeWidth="1.5" markerEnd="url(#arr-t)" />

        {/* ══ MAIN ROW BOXES ══ */}

        {/* البداية — far right, teal highlight */}
        <rect x="576" y="58" width="94" height="48" rx="7"
              fill="rgba(26,171,181,0.12)" stroke="#1aabb5" strokeWidth="1.8" />
        <text x="623" y="87" textAnchor="middle" fill="#1aabb5" fontSize="13" fontWeight="700">البداية</text>

        {/* تحديد المستلزمات */}
        <rect x="396" y="58" width="150" height="48" rx="7"
              fill="var(--k-bg-card)" stroke="var(--k-border)" strokeWidth="1.5" />
        <text x="471" y="79" textAnchor="middle" fill="var(--k-fg)" fontSize="11" fontWeight="600">تحديد</text>
        <text x="471" y="96" textAnchor="middle" fill="var(--k-fg)" fontSize="11" fontWeight="600">المستلزمات</text>

        {/* تجهيز للاجتماع */}
        <rect x="212" y="58" width="146" height="48" rx="7"
              fill="var(--k-bg-card)" stroke="var(--k-border)" strokeWidth="1.5" />
        <text x="285" y="79" textAnchor="middle" fill="var(--k-fg)" fontSize="11" fontWeight="600">تجهيز</text>
        <text x="285" y="96" textAnchor="middle" fill="var(--k-fg)" fontSize="11" fontWeight="600">للاجتماع</text>

        {/* القبول */}
        <rect x="76" y="58" width="100" height="48" rx="7"
              fill="var(--k-bg-card)" stroke="var(--k-border)" strokeWidth="1.5" />
        <text x="126" y="87" textAnchor="middle" fill="var(--k-fg)" fontSize="12" fontWeight="600">القبول</text>

        {/* مقبولة — leftmost text */}
        <text x="26" y="87" textAnchor="middle" fill="#1aabb5" fontSize="12" fontWeight="700">مقبولة</text>

        {/* ══ BOTTOM BOX — بناء الميزانية الخاصة ══ */}
        <rect x="340" y="162" width="156" height="52" rx="7"
              fill="var(--k-bg-card)" stroke="var(--k-border)" strokeWidth="1.5" />
        <text x="418" y="183" textAnchor="middle" fill="var(--k-fg)" fontSize="11" fontWeight="600">بناء الميزانية</text>
        <text x="418" y="200" textAnchor="middle" fill="var(--k-fg)" fontSize="11" fontWeight="600">الخاصة</text>

        {/* تحديد → (down) → بناء */}
        <line x1="471" y1="106" x2="448" y2="160" stroke="var(--k-fg-muted)" strokeWidth="1.5" markerEnd="url(#arr-d)" />
        <text x="492" y="140" textAnchor="middle" fill="var(--k-fg-faint)" fontSize="8.5">فهم آلية البنود</text>

        {/* بناء → (up-left) → تجهيز */}
        <line x1="340" y1="186" x2="290" y2="108" stroke="var(--k-fg-muted)" strokeWidth="1.5" markerEnd="url(#arr-d)" />
        <text x="292" y="160" textAnchor="middle" fill="var(--k-fg-faint)" fontSize="8.5">تعزيز الميزانية</text>
        <text x="292" y="172" textAnchor="middle" fill="var(--k-fg-faint)" fontSize="8.5">بشكل أكبر</text>

        {/* ══ FEEDBACK LOOP: القبول → up → right → down → تحديد المستلزمات ══ */}
        <path
          d="M 126 58 L 126 28 L 471 28 L 471 58"
          stroke="#e46c5d" strokeWidth="1.5" fill="none"
          strokeDasharray="5 3"
          markerEnd="url(#arr-f)"
        />
        <text x="298" y="21" textAnchor="middle" fill="#e46c5d" fontSize="9" fontWeight="600">تحتاج تعديل</text>
      </svg>

      {/* QR placeholder */}
      <div style={{
        marginTop: "1rem",
        padding: "0.8rem 1rem",
        background: PAL[0].bg,
        border: `1px dashed ${PAL[0].b}`,
        borderRadius: "0.75rem",
        display: "flex", alignItems: "center", gap: "0.85rem",
      }}>
        <div style={{
          width: 40, height: 40, flexShrink: 0,
          background: "var(--k-border)", borderRadius: "0.4rem",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="7" height="7" rx="1" stroke="var(--k-fg-muted)" strokeWidth="1.4" />
            <rect x="14" y="3" width="7" height="7" rx="1" stroke="var(--k-fg-muted)" strokeWidth="1.4" />
            <rect x="3" y="14" width="7" height="7" rx="1" stroke="var(--k-fg-muted)" strokeWidth="1.4" />
            <rect x="14" y="14" width="7" height="7" rx="1" stroke="var(--k-fg-muted)" strokeWidth="1.4" />
          </svg>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: "0.86rem", color: PAL[0].c }}>رمز QR — قالب الميزانية</div>
          <div style={{ fontSize: "0.77rem", color: "var(--k-fg-muted)", marginTop: "0.15rem" }}>سيُضاف الرابط الفعلي لاحقاً من مسؤول المحتوى</div>
        </div>
      </div>
    </div>
  );
}

function VisualNeedsIntro({ accent }: { accent: PalEntry }) {
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
      <div style={{ padding: "1.1rem 1.25rem", background: PAL[1].bg, border: `1px solid ${PAL[1].b}`, borderRadius: "0.85rem" }}>
        <p style={{ margin: 0, fontSize: "0.92rem", color: PAL[1].c, fontWeight: 700 }}>ما هدف هذه الخطوة؟</p>
        <p style={{ margin: "0.4rem 0 0", fontSize: "0.85rem", color: "var(--k-fg-muted)", lineHeight: 1.65 }}>
          فهم ما تحتاجه فعلياً، وما يمكن الاستغناء عنه عند الحاجة — قبل أن تضع أي رقم.
        </p>
      </div>
      <div style={{ display: "flex", gap: "0.65rem" }}>
        <div style={{ flex: 1, padding: "0.9rem 1rem", background: PAL[3].bg, border: `1px solid ${PAL[3].b}`, borderRadius: "0.75rem", textAlign: "center" }}>
          <div style={{ fontSize: "1.5rem", marginBottom: "0.3rem" }}>📋</div>
          <div style={{ fontSize: "0.82rem", color: PAL[3].c, fontWeight: 700 }}>قالب العمادة</div>
          <div style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)", marginTop: "0.25rem", lineHeight: 1.5 }}>بنود الحد الأدنى الرسمية</div>
        </div>
        <div style={{ flex: 1, padding: "0.9rem 1rem", background: PAL[0].bg, border: `1px solid ${PAL[0].b}`, borderRadius: "0.75rem", textAlign: "center" }}>
          <div style={{ fontSize: "1.5rem", marginBottom: "0.3rem" }}>📁</div>
          <div style={{ fontSize: "0.82rem", color: PAL[0].c, fontWeight: 700 }}>ملفك الداخلي</div>
          <div style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)", marginTop: "0.25rem", lineHeight: 1.5 }}>الصورة الكاملة للاحتياجات</div>
        </div>
      </div>
    </div>
  );
}

function VisualTemplateMinRules({ accent }: { accent: PalEntry }) {
  const items = ["بروشورات ونشرات تعريفية", "أدوات مكتبية (أقلام، أوراق، ملفات…)", "بوسترات ولوحات", "بعض المواد التنظيمية الأساسية"];
  const rules = [
    "كل ما هو موجود فيه يُعتبر ضرورياً في الأصل.",
    "دورك كمسؤول فعالية هو تحديد الكمية المناسبة لكل بند حسب حجم فعاليتك وطبيعتها، وليس مجرد تعبئة أرقام عشوائية.",
  ];
  return (
    <div style={{ marginTop: "1.4rem" }}>
      <p style={{ fontSize: "0.8rem", color: "var(--k-fg-faint)", fontWeight: 600, letterSpacing: "0.07em", margin: "0 0 0.5rem" }}>أمثلة على بنود القالب</p>
      <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        {items.map((t, i) => (
          <span key={i} style={{
            padding: "0.35rem 0.85rem",
            background: PAL[i % PAL.length].bg,
            border: `1px solid ${PAL[i % PAL.length].b}`,
            borderRadius: "2rem",
            fontSize: "0.83rem",
            color: PAL[i % PAL.length].c,
            fontWeight: 600,
          }}>{t}</span>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
        {rules.map((rule, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "flex-start", gap: "0.6rem",
            padding: "0.8rem 1rem",
            background: PAL[i + 1].bg,
            border: `1px solid ${PAL[i + 1].b}`,
            borderRadius: "0.65rem",
          }}>
            <span style={{
              width: 20, height: 20, borderRadius: "50%",
              background: PAL[i + 1].c, color: "#fff",
              fontSize: "0.72rem", fontWeight: 700, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center", marginTop: "0.05rem",
            }}>✓</span>
            <span style={{ fontSize: "0.86rem", color: "var(--k-fg-muted)", lineHeight: 1.65 }}>{rule}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function VisualRoleStepperFull({ accent }: { accent: PalEntry }) {
  const steps: { label: string; desc: string; sub?: string[]; pal: PalEntry }[] = [
    {
      label: "١. مراجعة بنود القالب",
      desc: "تراجع بنود القالب بنداً بنداً.",
      pal: PAL[0],
    },
    {
      label: "٢. السؤال عن الحاجة",
      desc: "تسأل نفسك:",
      sub: [
        "هل أنا بحاجة لهذا البند فعلاً في هذه الفعالية؟",
        "إذا كانت الإجابة نعم، فكم أحتاج منه؟",
        "إذا كانت الإجابة بلا، أتركها فارغة.",
      ],
      pal: PAL[1],
    },
    {
      label: "٣. تعبئة الكميات",
      desc: "تعبّئ الكميات الحقيقية التي تعكس احتياجك.",
      pal: PAL[2],
    },
    {
      label: "٤. تقديم الملف للعمادة",
      desc: "تقدم الملف للعمادة مع تبرير الاحتياج في عرض تعريفي للفعالية حتى يتم مراجعة الطلب.",
      pal: PAL[3],
    },
    {
      label: "٥. الحصول على الموافقة أو التعديل",
      desc: "الحصول على الموافقة أو التعديل.",
      pal: PAL[4],
    },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: 0 }}>
      {steps.map((step, i) => (
        <div key={i} style={{ display: "flex", alignItems: "stretch", gap: "0.85rem" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 22 }}>
            <div style={{
              width: 22, height: 22, borderRadius: "50%",
              background: step.pal.c, color: "#fff",
              fontSize: "0.7rem", fontWeight: 700, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              marginTop: "0.75rem",
            }}>{i + 1}</div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, width: 1.5, background: "var(--k-border)", margin: "4px 0" }} />
            )}
          </div>
          <div style={{ flex: 1, paddingBottom: "0.9rem" }}>
            <div style={{ fontWeight: 700, fontSize: "0.88rem", color: step.pal.c, paddingTop: "0.72rem" }}>{step.label}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", marginTop: "0.15rem", lineHeight: 1.6 }}>{step.desc}</div>
            {step.sub && (
              <div style={{ marginTop: "0.4rem", display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                {step.sub.map((s, si) => (
                  <div key={si} style={{ display: "flex", alignItems: "flex-start", gap: "0.4rem" }}>
                    <span style={{ color: step.pal.c, fontWeight: 700, fontSize: "0.78rem", marginTop: "0.1rem", flexShrink: 0 }}>○</span>
                    <span style={{ fontSize: "0.81rem", color: "var(--k-fg-muted)", lineHeight: 1.55 }}>{s}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function VisualInternalFileTasks({ accent }: { accent: PalEntry }) {
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {/* Task 1 */}
      <div style={{ background: PAL[0].bg, border: `1px solid ${PAL[0].b}`, borderRadius: "0.85rem", padding: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
          <span style={{ width: 22, height: 22, borderRadius: "50%", background: PAL[0].c, color: "#fff", fontSize: "0.75rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>١</span>
          <span style={{ fontWeight: 700, fontSize: "0.9rem", color: PAL[0].c }}>حصر جميع المستلزمات التي تعتقد أنك تحتاجها</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem", paddingRight: "1.8rem" }}>
          <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", lineHeight: 1.55 }}>○ بنود موجودة في القالب (مثل البروشورات، الأدوات المكتبية)</div>
          <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", lineHeight: 1.55 }}>○ بنود إضافية غير موجودة في القالب (مثل زينة إضافية، هدايا خاصة، تغطية إعلامية أوسع، ضيافة مطوّرة… إلخ)</div>
        </div>
      </div>
      {/* Task 2 */}
      <div style={{ background: PAL[1].bg, border: `1px solid ${PAL[1].b}`, borderRadius: "0.85rem", padding: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
          <span style={{ width: 22, height: 22, borderRadius: "50%", background: PAL[1].c, color: "#fff", fontSize: "0.75rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>٢</span>
          <span style={{ fontWeight: 700, fontSize: "0.9rem", color: PAL[1].c }}>تصنيف كل بند إلى</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem", paddingRight: "1.8rem" }}>
          <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", lineHeight: 1.55 }}>
            <span style={{ fontWeight: 700 }}>ضروري (Essential)</span>: لا يمكن الاستغناء عنه دون التأثير على جوهر الفعالية أو أهدافها.
          </div>
          <div style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", lineHeight: 1.55 }}>
            <span style={{ fontWeight: 700 }}>كمالي (Non-Essential)</span>: يمكن الاستغناء عنه أو تقليصه مع بقاء الفعالية ممكنة وتحقق أهدافها الأساسية.
          </div>
        </div>
      </div>
    </div>
  );
}

function VisualCostBreakdown({ accent }: { accent: PalEntry }) {
  const items = [
    { label: "تكلفة الوحدة", icon: "💰", desc: "السعر لكل وحدة واحدة من البند", pal: PAL[2] },
    { label: "عدد الوحدات", icon: "🔢", desc: "الكمية المطلوبة من هذا البند",  pal: PAL[3] },
    { label: "التكلفة الإجمالية لكل بند", icon: "📊", desc: "تكلفة الوحدة × عدد الوحدات",  pal: PAL[4] },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", gap: "0.7rem", flexDirection: "column" }}>
      {items.map((item, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: "1rem",
          padding: "0.9rem 1.1rem",
          background: item.pal.bg,
          border: `1px solid ${item.pal.b}`,
          borderRadius: "0.75rem",
        }}>
          <span style={{ fontSize: "1.4rem", flexShrink: 0 }}>{item.icon}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.92rem", color: item.pal.c }}>{item.label}</div>
            <div style={{ fontSize: "0.81rem", color: "var(--k-fg-muted)", marginTop: "0.15rem", lineHeight: 1.5 }}>{item.desc}</div>
          </div>
          {i === 0 && <span style={{ color: "var(--k-fg-muted)", fontSize: "1.2rem", marginRight: "auto" }}>×</span>}
          {i === 1 && <span style={{ color: "var(--k-fg-muted)", fontSize: "1.2rem", marginRight: "auto" }}>=</span>}
        </div>
      ))}
    </div>
  );
}

function VisualClassifyQuestions({ accent }: { accent: PalEntry }) {
  const questions = [
    {
      q: "هل هذا البند يؤثر مباشرة على تحقيق أهداف الفعالية؟",
      sub: "إذا حُذف هذا البند، هل ستفشل الفعالية في تحقيق هدفها الأساسي؟",
      pal: PAL[0],
    },
    {
      q: "هل هذا البند متعلق بالسلامة والتنظيم والانسيابية؟",
      sub: "مثل: لوحات إرشادية أساسية، طفايات حريق، ترتيبات أساسية للمقاعد (هذه تميل لأن تكون ضرورية).",
      pal: PAL[1],
    },
    {
      q: "هل هذا البند يُحسّن التجربة فقط دون أن يكون أساساً لقيام الفعالية؟",
      sub: "مثل: هدايا إضافية، زينة متقدمة، تغطية تصوير احترافية موسعة (هذه تميل لأن تكون كماليات).",
      pal: PAL[2],
    },
    {
      q: "هل توجد بدائل أقل تكلفة أو أبسط؟",
      sub: "إن أمكن تقديم نفس الفكرة بطريقة أقل تكلفة وبنفس الفائدة تقريباً، فغالباً شكله الحالي كمالي يمكن تبسيطه.",
      pal: PAL[3],
    },
    {
      q: "ماذا يحدث لو أزلت هذا البند بالكامل؟",
      sub: 'لو كان الأثر مجرد تقليل من "فخامة التجربة" وليس "تحقيق الهدف" → كمالي. لو أثّر على وضوح الرسالة، أو سلامة الحضور، أو القدرة على التنظيم → ضروري.',
      pal: PAL[4],
    },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
      {questions.map((item, i) => (
        <div key={i} style={{
          background: item.pal.bg,
          border: `1px solid ${item.pal.b}`,
          borderRadius: "0.75rem",
          padding: "0.85rem 1rem",
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "0.55rem" }}>
            <span style={{
              width: 22, height: 22, borderRadius: "50%",
              background: item.pal.c, color: "#fff",
              fontSize: "0.75rem", fontWeight: 700, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              marginTop: "0.05rem",
            }}>{i + 1}</span>
            <div>
              <div style={{ fontSize: "0.88rem", fontWeight: 700, color: item.pal.c, lineHeight: 1.4 }}>{item.q}</div>
              <div style={{ fontSize: "0.79rem", color: "var(--k-fg-muted)", marginTop: "0.3rem", lineHeight: 1.6 }}>{item.sub}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function VisualClassificationGrid({ accent }: { accent: PalEntry }) {
  const essential    = ["مطبوعات وإعلانات", "أدوات مكتبية أساسية", "لافتات وملصقات التوجيه"];
  const nonEssential = ["هدايا احتفالية",   "ديكورات إضافية",      "طباعة ملونة فاخرة"];
  const ep = PAL[1];
  const np = PAL[6];
  return (
    <div style={{ marginTop: "1.4rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.7rem" }}>
        <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: `1px solid ${ep.b}` }}>
          <div style={{ background: ep.bg, padding: "0.65rem 1rem", textAlign: "center", borderBottom: `1px solid ${ep.b}` }}>
            <span style={{ color: ep.c, fontWeight: 700, fontSize: "0.88rem" }}>ضروري ✓</span>
          </div>
          {essential.map((item, i) => (
            <div key={i} style={{ padding: "0.55rem 1rem", background: i % 2 === 0 ? ep.bg : "transparent", borderTop: `1px solid ${ep.b}`, fontSize: "0.83rem", color: "var(--k-fg-82)" }}>{item}</div>
          ))}
        </div>
        <div style={{ borderRadius: "0.75rem", overflow: "hidden", border: `1px solid ${np.b}` }}>
          <div style={{ background: np.bg, padding: "0.65rem 1rem", textAlign: "center", borderBottom: `1px solid ${np.b}` }}>
            <span style={{ color: np.c, fontWeight: 700, fontSize: "0.88rem" }}>كمالي</span>
          </div>
          {nonEssential.map((item, i) => (
            <div key={i} style={{ padding: "0.55rem 1rem", background: i % 2 === 0 ? np.bg : "transparent", borderTop: `1px solid ${np.b}`, fontSize: "0.83rem", color: "var(--k-fg-60)" }}>{item}</div>
          ))}
        </div>
      </div>
      <p style={{ fontSize: "0.8rem", color: "var(--k-fg-faint)", marginTop: "0.75rem", textAlign: "center" }}>
        * أضف تكلفة الوحدة التقديرية لكل بند في ملفك الداخلي
      </p>
    </div>
  );
}

function VisualEventLifecycle({ accent }: { accent: PalEntry }) {
  const phases = [
    { num: "١", label: "مرحلة التخطيط",         pal: PAL[0] },
    { num: "٢", label: "مرحلة التسويق والترويج", pal: PAL[1] },
    { num: "٣", label: "يوم / أيام الفعالية",    pal: PAL[2] },
    { num: "٤", label: "ما بعد الفعالية",         pal: PAL[3] },
  ];
  const actions = [
    { icon: "🧠", label: "فكّر",  desc: "ما الذي أحتاجه مادياً هنا؟",  pal: PAL[5] },
    { icon: "📋", label: "صنّف", desc: "ضروري أم كمالي؟",              pal: PAL[1] },
    { icon: "✏️", label: "دوّن", desc: "اكتبه في ملفك الداخلي",        pal: PAL[4] },
  ];
  return (
    <div style={{ marginTop: "1.4rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.55rem", marginBottom: "1rem" }}>
        {phases.map((ph, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: "0.6rem",
            padding: "0.75rem 0.9rem",
            background: ph.pal.bg,
            border: `1px solid ${ph.pal.b}`,
            borderRadius: "0.7rem",
          }}>
            <span style={{ width: 26, height: 26, borderRadius: "50%", background: ph.pal.c, color: "#fff", fontSize: "0.85rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{ph.num}</span>
            <span style={{ fontSize: "0.84rem", color: ph.pal.c, fontWeight: 700, lineHeight: 1.3 }}>{ph.label}</span>
          </div>
        ))}
      </div>
      <p style={{ fontSize: "0.8rem", color: "var(--k-fg-faint)", fontWeight: 600, margin: "0 0 0.5rem", letterSpacing: "0.05em" }}>في كل مرحلة</p>
      <div style={{ display: "flex", gap: "0.55rem" }}>
        {actions.map((a, i) => (
          <div key={i} style={{ flex: 1, padding: "0.75rem 0.7rem", background: a.pal.bg, border: `1px solid ${a.pal.b}`, borderRadius: "0.7rem", textAlign: "center" }}>
            <div style={{ fontSize: "1.2rem", marginBottom: "0.25rem" }}>{a.icon}</div>
            <div style={{ fontSize: "0.84rem", fontWeight: 700, color: a.pal.c }}>{a.label}</div>
            <div style={{ fontSize: "0.76rem", color: "var(--k-fg-muted)", marginTop: "0.2rem", lineHeight: 1.5 }}>{a.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VisualScenarios({ accent }: { accent: PalEntry }) {
  const worst = [
    "ماذا لو كانت الميزانية أقل من توقعك؟",
    "ما البنود التي ستبقي عليها مهما حصل؟ (ضروريات عالية الأولوية)",
    "ما البنود التي يمكن تقليصها أو إلغاؤها؟ (كماليات أو ضروريات ذات أولوية أقل)",
  ];
  const best = [
    "ماذا لو حصلت على ميزانية أفضل؟",
    "ما البنود الكمالية ذات القيمة العالية التي ستضيفها لتحسين تجربة الحضور؟",
    "ما التحسينات التي يمكن إدخالها دون إسراف؟",
    "ما هي البنود الكمالية التي يُعطى لها الأفضلية للعمل عليها؟",
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
      <div style={{ borderRadius: "0.85rem", overflow: "hidden", border: `1px solid ${PAL[4].b}` }}>
        <div style={{ background: PAL[4].bg, padding: "0.65rem 1rem", borderBottom: `1px solid ${PAL[4].b}` }}>
          <span style={{ color: PAL[4].c, fontWeight: 700, fontSize: "0.88rem" }}>الحالة الدنيا — Worst Case</span>
        </div>
        <div style={{ padding: "0.75rem 1rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          {worst.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "0.4rem" }}>
              <span style={{ color: PAL[4].c, fontWeight: 700, fontSize: "0.8rem", flexShrink: 0, marginTop: "0.1rem" }}>○</span>
              <span style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", lineHeight: 1.55 }}>{item}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ borderRadius: "0.85rem", overflow: "hidden", border: `1px solid ${PAL[1].b}` }}>
        <div style={{ background: PAL[1].bg, padding: "0.65rem 1rem", borderBottom: `1px solid ${PAL[1].b}` }}>
          <span style={{ color: PAL[1].c, fontWeight: 700, fontSize: "0.88rem" }}>الحالة القصوى — Best Case</span>
        </div>
        <div style={{ padding: "0.75rem 1rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
          {best.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "0.4rem" }}>
              <span style={{ color: PAL[1].c, fontWeight: 700, fontSize: "0.8rem", flexShrink: 0, marginTop: "0.1rem" }}>○</span>
              <span style={{ fontSize: "0.8rem", color: "var(--k-fg-muted)", lineHeight: 1.55 }}>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function VisualSponsorNote({ accent }: { accent: PalEntry }) {
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
      <div style={{ display: "flex", gap: "0.55rem" }}>
        <div style={{ flex: 1, padding: "1rem", background: PAL[3].bg, border: `1px solid ${PAL[3].b}`, borderRadius: "0.8rem", textAlign: "center" }}>
          <div style={{ fontSize: "1.4rem", marginBottom: "0.3rem" }}>🏢</div>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: PAL[3].c }}>جهة المبادرة</div>
          <div style={{ fontSize: "0.75rem", color: "var(--k-fg-muted)", marginTop: "0.2rem", lineHeight: 1.5 }}>تغطي الحد الأدنى الضروري</div>
        </div>
        <div style={{ flex: 1, padding: "1rem", background: PAL[0].bg, border: `1px solid ${PAL[0].b}`, borderRadius: "0.8rem", textAlign: "center" }}>
          <div style={{ fontSize: "1.4rem", marginBottom: "0.3rem" }}>🤝</div>
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: PAL[0].c }}>الجهة الراعية</div>
          <div style={{ fontSize: "0.75rem", color: "var(--k-fg-muted)", marginTop: "0.2rem", lineHeight: 1.5 }}>تُساهم في الكماليات</div>
        </div>
      </div>
    </div>
  );
}

function VisualMeetingOverview({ accent }: { accent: PalEntry }) {
  const sections = [
    { num: "١", label: "الإعداد المالي الشامل",             desc: "مراجعة الميزانية وتجهيز الحجج",          pal: PAL[0] },
    { num: "٢", label: "إعداد العرض التقديمي الفعّال",      desc: "تسويق المبادرة وقائدها",                pal: PAL[1] },
    { num: "٣", label: "تقديم الاحتياجات بأسلوب مقنع",     desc: "How to Present Your Needs Persuasively", pal: PAL[2] },
    { num: "٤", label: "الثقة والإدراك الكامل للموقف",      desc: "كيف تحافظ على مرونتك وثقتك",           pal: PAL[3] },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      {sections.map((s, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: "0.85rem",
          padding: "0.85rem 1rem",
          background: s.pal.bg,
          border: `1px solid ${s.pal.b}`,
          borderRadius: "0.75rem",
        }}>
          <span style={{ width: 28, height: 28, borderRadius: "50%", background: s.pal.c, color: "#fff", fontSize: "0.85rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{s.num}</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: s.pal.c }}>{s.label}</div>
            <div style={{ fontSize: "0.78rem", color: "var(--k-fg-muted)", marginTop: "0.1rem" }}>{s.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function VisualFinancialPrep({ accent }: { accent: PalEntry }) {
  const points = [
    {
      label: "فهم دقيق للأرقام",
      desc: "كن مستعداً لشرح سبب كل تكلفة، وكيف تم تقديرها (تكلفة الوحدة × الكمية). يجب أن تكون قادراً على تبرير كل رقم بثقة.",
      pal: PAL[0],
    },
    {
      label: "توقع الأسئلة والاعتراضات",
      desc: 'ضع نفسك مكان ممثل العمادة. ما هي الأسئلة التي قد يطرحونها حول بنود معينة؟ (مثال: "لماذا هذا العدد؟" أو "هل هذا البند ضروري حقاً؟"). جهّز ردوداً مدعومة بالبيانات إن وجدت، أو بالإقناع.',
      pal: PAL[1],
    },
    {
      label: "المرونة وخطط البدائل",
      desc: "حدد مسبقاً البنود التي يمكنك التنازل عنها أو تقليصها في حال تقليص الميزانية. كن مستعداً لتقديم بدائل أقل تكلفة مع توضيح تأثيرها على جودة الفعالية، مما يظهر مرونتك وقدرتك على التكيف.",
      pal: PAL[2],
    },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
      {points.map((p, i) => (
        <div key={i} style={{ background: p.pal.bg, border: `1px solid ${p.pal.b}`, borderRadius: "0.85rem", padding: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
            <span style={{ width: 20, height: 20, borderRadius: "50%", background: p.pal.c, color: "#fff", fontSize: "0.72rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>●</span>
            <span style={{ fontWeight: 700, fontSize: "0.9rem", color: p.pal.c }}>{p.label}</span>
          </div>
          <p style={{ margin: 0, fontSize: "0.82rem", color: "var(--k-fg-muted)", lineHeight: 1.65, paddingRight: "1.6rem" }}>{p.desc}</p>
        </div>
      ))}
    </div>
  );
}

function VisualPresentationTips({ accent }: { accent: PalEntry }) {
  const tips = [
    {
      label: "الملخص التنفيذي الجذاب",
      desc: "ابدأ بلمحة سريعة عن الفعالية، أهدافها الرئيسية، والفئة المستهدفة.",
      pal: PAL[0],
    },
    {
      label: "ربط البنود بالأهداف والقيمة المضافة",
      desc: "لا تعرض البند كتكلفة مجردة، بل كاستثمار يخدم هدفاً واضحاً للمبادرة ويحقق قيمة مضافة للطلاب أو للجامعة.",
      pal: PAL[1],
    },
    {
      label: "استخدام الأمثلة والصور الحية",
      desc: "عزّز حججك بأمثلة واقعية وصور حية توضح أهمية البنود التي تطلبها، بدل الاكتفاء بذكر الأرقام فقط.",
      pal: PAL[2],
    },
    {
      label: "بناء علاقة إيجابية",
      desc: "كن مهذباً، استمع جيداً لملاحظاتهم وأسئلتهم، وتفاعل بإيجابية. الهدف هو بناء شراكة لإنجاح الفعالية، وليس مجرد الحصول على موافقة.",
      pal: PAL[3],
    },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
      {tips.map((t, i) => (
        <div key={i} style={{ background: t.pal.bg, border: `1px solid ${t.pal.b}`, borderRadius: "0.8rem", padding: "0.9rem 1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.35rem" }}>
            <span style={{ width: 20, height: 20, borderRadius: "50%", background: t.pal.c, color: "#fff", fontSize: "0.72rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>●</span>
            <span style={{ fontWeight: 700, fontSize: "0.88rem", color: t.pal.c }}>{t.label}</span>
          </div>
          <p style={{ margin: 0, fontSize: "0.81rem", color: "var(--k-fg-muted)", lineHeight: 1.65, paddingRight: "1.5rem" }}>{t.desc}</p>
        </div>
      ))}
    </div>
  );
}

function VisualPersuasiveTips({ accent }: { accent: PalEntry }) {
  const tips = [
    {
      label: "التركيز على القيمة",
      desc: "لا تطلب بنداً لمجرد أنه \"جميل\" أو \"مرغوب\"، بل اربطه دائماً بكيفية مساهمته في تحقيق أهداف الفعالية، أو تحسين تجربة الحضور، أو تعزيز صورة العمادة.",
      pal: PAL[0],
    },
    {
      label: "تجنب التصنيف المباشر",
      desc: "ليس من الضروري أن تشارك العمادة تصنيفك الداخلي للضروريات والكماليات. بدلاً من ذلك، ركز على إظهار أن كل ما تطلبه هو جزء مدروس من خطة متكاملة تهدف إلى إنجاح المبادرة بأفضل شكل ممكن.",
      pal: PAL[1],
    },
    {
      label: "الهدف النهائي",
      desc: "تقليل احتمالية قيام العمادة بتقليص أو حذف البنود بشكل كبير، والحفاظ على أكبر قدر ممكن من العناصر التي تراها ضرورية لنجاح الفعالية وجودتها.",
      pal: PAL[2],
    },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
      {tips.map((t, i) => (
        <div key={i} style={{ background: t.pal.bg, border: `1px solid ${t.pal.b}`, borderRadius: "0.8rem", padding: "0.9rem 1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.35rem" }}>
            <span style={{ width: 20, height: 20, borderRadius: "50%", background: t.pal.c, color: "#fff", fontSize: "0.72rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>●</span>
            <span style={{ fontWeight: 700, fontSize: "0.88rem", color: t.pal.c }}>{t.label}</span>
          </div>
          <p style={{ margin: 0, fontSize: "0.81rem", color: "var(--k-fg-muted)", lineHeight: 1.65, paddingRight: "1.5rem" }}>{t.desc}</p>
        </div>
      ))}
    </div>
  );
}

function VisualConfidenceTips({ accent }: { accent: PalEntry }) {
  const tips = [
    {
      label: "كن واثقاً ومرناً",
      desc: "ثقتك في أرقامك وتخطيطك تنعكس إيجاباً عليك لدى ممثلي العمادة. في الوقت نفسه، كن مستعداً للتعديل والتفاوض، فمن النادر أن يتم اعتماد الميزانية كما هي تماماً.",
      pal: PAL[0],
    },
    {
      label: "المتابعة الفعّالة",
      desc: "بعد الاجتماع، كن مستعداً لتقديم أي معلومات إضافية أو إجراء التعديلات المطلوبة بسرعة وفعالية.",
      pal: PAL[1],
    },
  ];
  return (
    <div style={{ marginTop: "1.4rem", display: "flex", flexDirection: "column", gap: "0.7rem" }}>
      {tips.map((t, i) => (
        <div key={i} style={{ background: t.pal.bg, border: `1px solid ${t.pal.b}`, borderRadius: "0.85rem", padding: "1.1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
            <span style={{ width: 22, height: 22, borderRadius: "50%", background: t.pal.c, color: "#fff", fontSize: "0.75rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>●</span>
            <span style={{ fontWeight: 700, fontSize: "0.92rem", color: t.pal.c }}>{t.label}</span>
          </div>
          <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--k-fg-muted)", lineHeight: 1.65, paddingRight: "1.7rem" }}>{t.desc}</p>
        </div>
      ))}
    </div>
  );
}

function VisualSummarySteps({ accent }: { accent: PalEntry }) {
  const steps = [
    { num: "١", label: "تحديد",         desc: "حدد المستلزمات المطلوبة لفعاليتك في كل مرحلة من دورة حياتها",     pal: PAL[0] },
    { num: "٢", label: "تصنيف",         desc: "صنّفها إلى ضروري وكمالي بموضوعية باستخدام الأسئلة الخمسة",         pal: PAL[1] },
    { num: "٣", label: "تقدير التكلفة", desc: "اربط كل بند بكمية وسعر وحدة واضحَين للحصول على إجمالي دقيق",      pal: PAL[2] },
  ];
  return (
    <div style={{ display: "flex", gap: "0.8rem", marginTop: "1.4rem", flexWrap: "wrap" }}>
      {steps.map((step, i) => (
        <div key={i} style={{
          flex: "1 1 140px",
          background: step.pal.bg,
          border: `1.5px solid ${step.pal.b}`,
          borderRadius: "0.85rem",
          padding: "1.1rem",
          textAlign: "center",
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: step.pal.c, color: "#fff",
            fontSize: "1rem", fontWeight: 700,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 0.6rem",
          }}>{step.num}</div>
          <div style={{ fontWeight: 700, fontSize: "0.97rem", color: step.pal.c, marginBottom: "0.3rem" }}>{step.label}</div>
          <div style={{ fontSize: "0.81rem", color: "var(--k-fg-muted)", lineHeight: 1.5 }}>{step.desc}</div>
        </div>
      ))}
    </div>
  );
}

function SlideVisual({ type, accent }: { type: string; accent: PalEntry }) {
  if (type === "budget-benefits-detailed") return <VisualBudgetBenefitsDetailed accent={accent} />;
  if (type === "budget-timeline")          return <VisualBudgetTimeline accent={accent} />;
  if (type === "needs-intro")              return <VisualNeedsIntro accent={accent} />;
  if (type === "template-min-rules")       return <VisualTemplateMinRules accent={accent} />;
  if (type === "role-stepper-full")        return <VisualRoleStepperFull accent={accent} />;
  if (type === "internal-file-tasks")      return <VisualInternalFileTasks accent={accent} />;
  if (type === "cost-breakdown")           return <VisualCostBreakdown accent={accent} />;
  if (type === "classify-questions")       return <VisualClassifyQuestions accent={accent} />;
  if (type === "classification-grid")      return <VisualClassificationGrid accent={accent} />;
  if (type === "event-lifecycle")          return <VisualEventLifecycle accent={accent} />;
  if (type === "scenarios")               return <VisualScenarios accent={accent} />;
  if (type === "sponsor-note")             return <VisualSponsorNote accent={accent} />;
  if (type === "meeting-overview")         return <VisualMeetingOverview accent={accent} />;
  if (type === "financial-prep")           return <VisualFinancialPrep accent={accent} />;
  if (type === "presentation-tips")        return <VisualPresentationTips accent={accent} />;
  if (type === "persuasive-tips")          return <VisualPersuasiveTips accent={accent} />;
  if (type === "confidence-tips")          return <VisualConfidenceTips accent={accent} />;
  if (type === "summary-steps")            return <VisualSummarySteps accent={accent} />;
  return null;
}

// ─── Interactive classification slide ──────────────────────────────────────────

function ClassifyExercise({ items }: { items: ClassifyItem[] }) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const [answers, setAnswers] = useState<Record<string, "essential" | "nonessential" | null>>({});

  function mark(id: string, val: "essential" | "nonessential") {
    setAnswers((prev) => ({ ...prev, [id]: prev[id] === val ? null : val }));
  }

  const essentialPal = PAL[1];
  const nonPal       = PAL[6];

  return (
    <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      {items.map((item) => {
        const ans = answers[item.id];
        const isEssential    = ans === "essential";
        const isNonEssential = ans === "nonessential";
        return (
          <div key={item.id} style={{
            padding: "0.7rem 0.9rem",
            borderRadius: "0.65rem",
            border: `1.5px solid ${isEssential ? essentialPal.b : isNonEssential ? nonPal.b : "var(--k-border)"}`,
            background: isEssential ? essentialPal.bg : isNonEssential ? nonPal.bg : "var(--k-bg-card)",
            transition: "all 0.18s ease",
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem",
          }}>
            <span style={{
              fontSize: "0.88rem",
              color: isEssential ? essentialPal.c : isNonEssential ? nonPal.c : "var(--k-fg-82)",
              fontWeight: ans ? 600 : 400,
              flex: 1,
              lineHeight: 1.4,
            }}>{item.label}</span>
            <div style={{ display: "flex", gap: "0.35rem", flexShrink: 0 }}>
              <button
                onClick={() => mark(item.id, "essential")}
                style={{
                  padding: "0.25rem 0.65rem",
                  borderRadius: "2rem",
                  border: `1.5px solid ${isEssential ? essentialPal.c : essentialPal.b}`,
                  background: isEssential ? essentialPal.c : essentialPal.bg,
                  color: isEssential ? "#fff" : essentialPal.c,
                  fontSize: "0.76rem", fontWeight: 700,
                  cursor: "pointer", transition: "all 0.15s ease",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                }}
              >{ar ? "ضروري" : "Essential"}</button>
              <button
                onClick={() => mark(item.id, "nonessential")}
                style={{
                  padding: "0.25rem 0.65rem",
                  borderRadius: "2rem",
                  border: `1.5px solid ${isNonEssential ? nonPal.c : nonPal.b}`,
                  background: isNonEssential ? nonPal.c : nonPal.bg,
                  color: isNonEssential ? "#fff" : nonPal.c,
                  fontSize: "0.76rem", fontWeight: 700,
                  cursor: "pointer", transition: "all 0.15s ease",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                }}
              >{ar ? "كمالي" : "Non-Essential"}</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function BudgetSetupPage() {
  const { t, lang, dir } = useLanguage();
  const SLIDES = getSlides(lang);
  const INTRO_CARDS = getIntroCards(lang);
  const [location, navigate] = useLocation();
  const view: "intro" | "slides" = location.includes("slides") ? "slides" : "intro";
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideDir, setSlideDir] = useState<"next" | "prev">("next");
  const [animating, setAnimating] = useState(false);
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

  function goTo(idx: number, gdir: "next" | "prev") {
    if (animating) return;
    setSlideDir(gdir);
    setAnimating(true);
    setTimeout(() => {
      setSlideIdx(idx);
      setAnimating(false);
    }, 220);
  }

  return (
    <div dir={dir} style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", color: "var(--k-fg)" }}>
      <Navbar />

      {/* ── Breadcrumb strip ── */}
      <div style={{
        padding: "0.55rem 2rem",
        borderBottom: "1px solid var(--k-border)",
        display: "flex", alignItems: "center", gap: "0.4rem",
        direction: dir, fontSize: "0.8rem", color: "var(--k-fg-faint)",
        flexWrap: "wrap",
      }}>
        <button
          onClick={() => navigate("/guidebook")}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "var(--k-fg-faint)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.8rem" }}
          onMouseEnter={e => { e.currentTarget.style.color = "var(--k-teal)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "var(--k-fg-faint)"; }}
        >
          {t("nav.guidebook")}
        </button>
        <span>›</span>
        <button
          onClick={() => navigate("/guidebook/chapter-2")}
          style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "var(--k-fg-faint)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.8rem" }}
          onMouseEnter={e => { e.currentTarget.style.color = "var(--k-teal)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "var(--k-fg-faint)"; }}
        >
          {t("budget.chapter2")}
        </button>
        <span>›</span>
        <span style={{ color: "var(--k-fg-muted)", fontWeight: 600 }}>{t("budget.title")}</span>
      </div>

      {/* ── Slide counter strip (slides view only) ── */}
      {view === "slides" && (
        <div style={{
          position: "sticky", top: 64, zIndex: 40,
          background: "var(--k-nav-bg)", backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid var(--k-nav-border)",
          padding: "0.45rem 2rem",
          display: "flex", alignItems: "center", justifyContent: "flex-start",
          direction: dir,
        }}>
          <span style={{ fontSize: "0.82rem", color: "var(--k-fg-60)", fontWeight: 500 }}>
            {t("budget.slide")} {slideIdx + 1} {t("budget.of")} {SLIDES.length}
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
                <radialGradient id="bs-rg-t" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-teal)" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="var(--k-c-teal)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="bs-rg-b" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-blue)" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="var(--k-c-blue)" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="bs-rg-a" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="var(--k-c-amber)" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="var(--k-c-amber)" stopOpacity="0" />
                </radialGradient>
              </defs>
              <ellipse cx="600" cy="280" rx="520" ry="250" fill="url(#bs-rg-t)" />
              <ellipse cx="200" cy="180" rx="220" ry="160" fill="url(#bs-rg-b)" />
              <ellipse cx="950" cy="380" rx="200" ry="150" fill="url(#bs-rg-a)" />
              {Array.from({ length: 10 }).map((_, row) =>
                Array.from({ length: 20 }).map((_, col) => {
                  const colors = ["var(--k-c-teal)", "var(--k-c-blue)", "var(--k-c-amber)", "var(--k-c-purple)"];
                  return (
                    <circle key={`${row}-${col}`} cx={col * 65 + 30} cy={row * 65 + 30} r="1.2" fill={colors[(row + col) % colors.length]} opacity={0.13} />
                  );
                })
              )}
              <circle cx="600" cy="300" r="180" stroke="var(--k-c-teal)" strokeWidth="0.7" fill="none" opacity="0.15" strokeDasharray="4 10">
                <animateTransform attributeName="transform" type="rotate" from="0 600 300" to="360 600 300" dur="60s" repeatCount="indefinite" />
              </circle>
              <circle cx="600" cy="300" r="280" stroke="var(--k-c-amber)" strokeWidth="0.5" fill="none" opacity="0.1" strokeDasharray="6 14">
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
                  {t("budget.badge")}
                </span>
              </div>
              <h1 style={{
                fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
                fontSize: "clamp(2.2rem, 5vw, 3.4rem)", fontWeight: 700, color: "var(--k-fg)",
                lineHeight: 1.2, margin: "0 0 1.25rem",
              }}>{t("budget.title")}</h1>
              <p style={{ fontSize: "clamp(1rem, 1.8vw, 1.15rem)", color: "var(--k-fg-muted)", lineHeight: 1.85, margin: "0 0 2.25rem", maxWidth: 560, marginInline: "auto" }}>
                {t("budget.subtitle")}
              </p>
              <button
                onClick={() => navigate("/guidebook/chapter-2/budget-setup/slides")}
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
                {t("budget.startNow")}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 1.5rem", borderTop: "1px solid var(--k-border)" }} />

          {/* Cards */}
          <div style={{ maxWidth: 960, margin: "0 auto", padding: "3rem 1.5rem 4rem" }}>
            <p style={{ textAlign: "center", fontSize: "0.88rem", color: "var(--k-fg-faint)", letterSpacing: "0.1em", fontWeight: 500, marginBottom: "2rem", textTransform: "uppercase" }}>
              {t("budget.sectionPreview")}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
              {INTRO_CARDS.map((card, i) => {
                const cp = PAL[card.palIdx];
                return (
                  <div
                    key={i}
                    style={{ background: cp.bg, border: `1px solid ${cp.b}`, borderRadius: "1rem", padding: "1.4rem 1.2rem", transition: "all 0.2s ease", color: cp.c }}
                    onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.filter = "brightness(1.08)"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(-3px)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.filter = "none"; (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)"; }}
                  >
                    <div style={{ marginBottom: "0.9rem", color: cp.c }}>{card.icon}</div>
                    <h3 style={{ fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif", fontSize: "1rem", fontWeight: 700, color: cp.c, margin: "0 0 0.4rem" }}>{card.title}</h3>
                    <p style={{ fontSize: "0.85rem", color: "var(--k-fg-muted)", lineHeight: 1.7, margin: 0 }}>{card.desc}</p>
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
                <div style={{ width: "100%", maxWidth: 720, height: 3, background: "var(--k-border)", borderRadius: 2, marginBottom: "2.5rem", overflow: "hidden" }}>
                  <div style={{ height: "100%", background: "linear-gradient(to left, #115F66, rgba(17,95,102,0.5))", borderRadius: 2, width: `${((slideIdx + 1) / SLIDES.length) * 100}%`, transition: "width 0.35s ease" }} />
                </div>

                {/* Slide card */}
                <div
                  ref={slideRef}
                  style={{
                    width: "100%", maxWidth: 720,
                    background: "var(--k-bg-card)",
                    borderRadius: "1.25rem",
                    border: "1px solid var(--k-border)",
                    boxShadow: "0 8px 48px rgba(0,0,0,0.18)",
                    padding: "clamp(1.75rem, 4vw, 2.75rem)",
                    opacity: animating ? 0 : 1,
                    transform: animating ? `translateX(${slideDir === "next" ? "20px" : "-20px"})` : "translateX(0)",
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
                    fontSize: "clamp(1.35rem, 3vw, 1.9rem)", fontWeight: 700, color: "var(--k-fg)",
                    lineHeight: 1.3, margin: "0 0 1.25rem",
                  }}>
                    {currentSlide.title}
                  </h2>

                  {/* Body paragraphs */}
                  {currentSlide.paragraphs.map((p, i) => (
                    <p key={i} style={{ fontSize: "clamp(0.92rem, 1.6vw, 1.02rem)", color: "var(--k-fg-82)", lineHeight: 1.85, margin: "0 0 0.85rem" }}>
                      {p}
                    </p>
                  ))}

                  {/* Visual */}
                  {currentSlide.visual && <SlideVisual type={currentSlide.visual} accent={accent} />}

                  {/* Interactive classification exercise */}
                  {currentSlide.classify && <ClassifyExercise items={currentSlide.classify} />}

                  {/* Note box */}
                  {currentSlide.note && (
                    <div style={{
                      marginTop: "1.4rem",
                      padding: "0.9rem 1.1rem",
                      background: "rgba(17,95,102,0.06)",
                      border: "1px solid rgba(17,95,102,0.20)",
                      borderRadius: "0.75rem",
                      display: "flex", alignItems: "flex-start", gap: "0.6rem",
                    }}>
                      <span style={{ fontSize: "1rem", flexShrink: 0, marginTop: "0.05rem" }}>ℹ️</span>
                      <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--k-fg-muted)", lineHeight: 1.7 }}>{currentSlide.note}</p>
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
                        {t("budget.completedMsg")}
                      </p>
                      <div style={{ display: "inline-flex", gap: "0.65rem", flexWrap: "wrap", justifyContent: "center" }}>
                        <button
                          onClick={() => navigate("/guidebook")}
                          style={{
                            display: "inline-flex", alignItems: "center", gap: "0.5rem",
                            background: "var(--k-btn-primary-bg)", color: "var(--k-btn-primary-fg)",
                            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                            fontWeight: 700, fontSize: "1.02rem",
                            padding: "0.8rem 2rem", borderRadius: "999px",
                            border: "1px solid var(--k-teal-45)",
                            cursor: "pointer", transition: "all 0.18s ease",
                          }}
                          onMouseEnter={e => { e.currentTarget.style.filter = "brightness(1.15)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                          onMouseLeave={e => { e.currentTarget.style.filter = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
                        >
                          {t("budget.nextSection")}
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                        <button
                          onClick={() => navigate("/guidebook")}
                          style={{
                            display: "inline-flex", alignItems: "center", gap: "0.5rem",
                            background: "transparent", color: "var(--k-teal)",
                            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                            fontWeight: 600, fontSize: "1rem",
                            padding: "0.8rem 1.75rem", borderRadius: "999px",
                            border: "1px solid var(--k-teal-45)",
                            cursor: "pointer", transition: "all 0.18s ease",
                          }}
                          onMouseEnter={e => { e.currentTarget.style.background = "var(--k-teal-07)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.transform = "translateY(0)"; }}
                        >
                          {t("budget.guideIndex")}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Navigation */}
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginTop: "2rem", width: "100%", maxWidth: 720, justifyContent: "space-between" }}>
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
                    {t("budget.prev")}
                  </button>

                  <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", justifyContent: "center", maxWidth: 400 }}>
                    {SLIDES.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => goTo(i, i > slideIdx ? "next" : "prev")}
                        title={`${t("budget.slide")} ${i + 1}`}
                        style={{
                          width: i === slideIdx ? 20 : 6, height: 6, borderRadius: 4,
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
                    {t("budget.next")}
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
