export type Category = "community" | "academic" | "entrepreneurship" | "environment" | "tech" | "other";
export type Status    = "مقترحة" | "نشطة" | "مكتملة";

export interface Initiative {
  id: number;
  name: string;
  description: string;
  category: Category;
  status: Status;
  audience: string;
  budget: string;
  teamSize: string;
  timeline?: string;
  teamInfo?: string;
  resourcesNeeded?: string;
}

export const CATEGORY_MAP: Record<Category, { label: string; palIdx: number }> = {
  community:       { label: "خدمة مجتمعية",         palIdx: 1 },
  academic:        { label: "أكاديمية / تعليمية",   palIdx: 0 },
  entrepreneurship:{ label: "ريادة أعمال",           palIdx: 4 },
  environment:     { label: "بيئية",                 palIdx: 2 },
  tech:            { label: "تقنية",                 palIdx: 5 },
  other:           { label: "أخرى",                  palIdx: 6 },
};

export const STATUS_STYLE: Record<Status, { color: string; bg: string; border: string }> = {
  "مقترحة":  { color: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  border: "var(--k-c-amber-border)"  },
  "نشطة":    { color: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   border: "var(--k-c-teal-border)"   },
  "مكتملة":  { color: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", border: "var(--k-c-indigo-border)" },
};

export const INITIATIVES: Initiative[] = [
  {
    id: 1,
    name: "منصة تبادل الكتب الجامعية",
    description:
      "منصة رقمية تتيح للطلاب بيع وشراء وتبادل الكتب الدراسية المستعملة بسهولة، مما يقلل التكاليف ويقلل الهدر.",
    category: "tech",
    status: "نشطة",
    audience: "جميع الطلاب",
    budget: "٥٠٠ – ٢٠٠٠ ريال",
    teamSize: "٤ أعضاء",
    timeline: "٣ أشهر",
    teamInfo: "فريق من مطورين وطلاب متطوعين",
    resourcesNeeded: "خادم ويب، قاعدة بيانات، واجهة مستخدم",
  },
  {
    id: 2,
    name: "مبادرة التوجيه الأكاديمي بين الأقران",
    description:
      "ربط الطلاب الجدد بطلاب متقدمين في تخصصاتهم لتقديم الإرشاد والدعم الأكاديمي طوال الفصل الدراسي.",
    category: "academic",
    status: "نشطة",
    audience: "طلاب السنة الأولى",
    budget: "أقل من ٥٠٠ ريال",
    teamSize: "٦ أعضاء",
    timeline: "فصل دراسي كامل",
    teamInfo: "طلاب متقدمون من مختلف التخصصات",
    resourcesNeeded: "منصة تواصل، مواد إرشادية",
  },
  {
    id: 3,
    name: "حديقة الجامعة المستدامة",
    description:
      "إنشاء حديقة مجتمعية داخل الحرم الجامعي يديرها الطلاب لتوفير مساحات خضراء ورفع الوعي البيئي.",
    category: "environment",
    status: "مقترحة",
    audience: "طلاب وكادر الجامعة",
    budget: "٢٠٠٠ – ٥٠٠٠ ريال",
    teamSize: "٨ أعضاء",
    timeline: "٦ أشهر",
    teamInfo: "طلاب بيئيون ومتطوعون",
    resourcesNeeded: "مساحة أرض، أدوات زراعية، بذور ونباتات",
  },
  {
    id: 4,
    name: "حضانة المشاريع الطلابية",
    description:
      "برنامج يدعم الطلاب أصحاب الأفكار الريادية بتوفير التوجيه، والموارد، وفرص التشبيك مع المستثمرين.",
    category: "entrepreneurship",
    status: "نشطة",
    audience: "طلاب ريادة الأعمال",
    budget: "أكثر من ٥٠٠٠ ريال",
    teamSize: "١٢ عضوًا",
    timeline: "سنة كاملة",
    teamInfo: "مرشدون ومستشارون من القطاع الخاص",
    resourcesNeeded: "مساحة عمل، تمويل أولي، شبكة مستثمرين",
  },
  {
    id: 5,
    name: "مبادرة التعليم عن بُعد للمجتمع",
    description:
      "تنظيم جلسات تعليمية مجانية يقدمها الطلاب لأبناء المجتمع المحلي في مجالات العلوم والرياضيات والبرمجة.",
    category: "community",
    status: "مكتملة",
    audience: "المجتمع المحلي",
    budget: "٥٠٠ – ٢٠٠٠ ريال",
    teamSize: "١٠ أعضاء",
    timeline: "٣ أشهر",
    teamInfo: "طلاب متطوعون من أقسام العلوم والهندسة",
    resourcesNeeded: "منصة تعليمية إلكترونية، مواد تدريسية",
  },
  {
    id: 6,
    name: "تطبيق تتبع مواعيد الحرم الجامعي",
    description:
      "تطبيق جوال يوفر جداول الحافلات والمواعيد الرسمية للمرافق الجامعية في الوقت الفعلي.",
    category: "tech",
    status: "مقترحة",
    audience: "جميع الطلاب",
    budget: "٢٠٠٠ – ٥٠٠٠ ريال",
    teamSize: "٣ أعضاء",
    timeline: "٤ أشهر",
    teamInfo: "مطورو تطبيقات جوال",
    resourcesNeeded: "API للمواعيد، حساب مطور، خادم",
  },
  {
    id: 7,
    name: "أسبوع الاستدامة الجامعية",
    description:
      "فعالية سنوية تشمل معارض ومحاضرات وورش عمل تعزز ثقافة الاستدامة وتقليل البصمة الكربونية.",
    category: "environment",
    status: "مكتملة",
    audience: "طلاب وكادر الجامعة",
    budget: "٢٠٠٠ – ٥٠٠٠ ريال",
    teamSize: "١٥ عضوًا",
    timeline: "أسبوع واحد سنويًا",
    teamInfo: "لجنة تنظيمية من طلاب وأعضاء هيئة التدريس",
    resourcesNeeded: "قاعة فعاليات، معدات عرض، متحدثون",
  },
  {
    id: 8,
    name: "منتدى أبحاث الطلاب",
    description:
      "منصة تتيح للطلاب نشر أبحاثهم وعروضهم التقديمية والاستفادة من تغذية راجعة من الأساتذة والأقران.",
    category: "academic",
    status: "مقترحة",
    audience: "طلاب الدراسات العليا",
    budget: "أقل من ٥٠٠ ريال",
    teamSize: "٥ أعضاء",
    timeline: "٢ شهر",
    teamInfo: "طلاب دراسات عليا وأعضاء هيئة تدريس",
    resourcesNeeded: "منصة إلكترونية، لجنة تحكيم",
  },
  {
    id: 9,
    name: "برنامج الدعم النفسي بين الطلاب",
    description:
      "مبادرة تدريب الطلاب على مهارات الدعم النفسي الأولي وتنظيم جلسات استماع آمنة داخل الحرم.",
    category: "community",
    status: "نشطة",
    audience: "جميع الطلاب",
    budget: "٥٠٠ – ٢٠٠٠ ريال",
    teamSize: "٧ أعضاء",
    timeline: "مستمر طوال العام",
    teamInfo: "طلاب مدربون وأخصائيون نفسيون متطوعون",
    resourcesNeeded: "غرفة استشارات، مواد تدريبية",
  },
  {
    id: 10,
    name: "هاكاثون الطاقة المتجددة",
    description:
      "مسابقة تقنية سنوية تتحدى الطلاب لتصميم حلول مبتكرة لتحديات الطاقة المتجددة في المنطقة.",
    category: "entrepreneurship",
    status: "مقترحة",
    audience: "طلاب الهندسة والحاسب",
    budget: "أكثر من ٥٠٠٠ ريال",
    teamSize: "٢٠ عضوًا",
    timeline: "٤٨ ساعة (هاكاثون)",
    teamInfo: "لجنة تنظيمية وشركاء من الصناعة",
    resourcesNeeded: "مكان إقامة، رعاة، جوائز نقدية",
  },
  {
    id: 11,
    name: "خريطة الخدمات الجامعية التفاعلية",
    description:
      "خريطة رقمية تفاعلية تعرّف الطلاب على جميع المرافق والخدمات داخل الحرم الجامعي مع إمكانية التنقل.",
    category: "tech",
    status: "مكتملة",
    audience: "الطلاب الجدد",
    budget: "٢٠٠٠ – ٥٠٠٠ ريال",
    teamSize: "٦ أعضاء",
    timeline: "٥ أشهر",
    teamInfo: "مطورو ويب وطلاب تصميم",
    resourcesNeeded: "بيانات خرائط الحرم، خادم ويب",
  },
  {
    id: 12,
    name: "نادي القراءة الجامعي",
    description:
      "مجتمع قراءة شهري يجمع المهتمين بالكتب لمناقشة الأفكار وتوسيع المدارك خارج النطاق الأكاديمي.",
    category: "other",
    status: "نشطة",
    audience: "جميع الطلاب",
    budget: "أقل من ٥٠٠ ريال",
    teamSize: "٤ أعضاء",
    timeline: "لقاء شهري منتظم",
    teamInfo: "منظمون متطوعون من الطلاب",
    resourcesNeeded: "مكان لقاء، قائمة كتب مقترحة",
  },
];
