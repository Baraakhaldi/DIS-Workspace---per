import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "لجنة المالية والرعايات — قوة المشروع المالية" : "Finance & Sponsorships Committee — The Project's Financial Power",
      paragraphs: ar
        ? [
            "لجنة المالية والرعايات هي الجهة التي تضمن أن المشروع لديه دعم مالي واضح، وأن الموارد المالية تُدار بشكل منظم وشفاف.",
            "قائد هذه اللجنة يحتاج أن يكون دقيقاً ومنظماً وواضحاً في المتابعة، لأن أي خلل في هذا الجانب قد يؤثر على باقي أجزاء المشروع.",
          ]
        : [
            "The Finance and Sponsorships Committee is the body that ensures the project has clear financial support and that financial resources are managed in an organized and transparent manner.",
            "The leader of this committee needs to be precise, organized, and clear in follow-up, because any deficiency in this area can affect the rest of the project.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "📊", label: "الميزانية", desc: "توزيع المال ومتابعة الإنفاق بدقة", palIdx: 0 },
              { icon: "🤝", label: "الرعايات", desc: "تأمين شراكات تدعم المشروع مالياً", palIdx: 1 },
              { icon: "🎫", label: "التذاكر والإيرادات", desc: "إدارة الدخل وتنظيم التذاكر", palIdx: 2 },
              { icon: "📋", label: "التقارير المالية", desc: "الشفافية الكاملة في استخدام الأموال", palIdx: 3 },
            ]
          : [
              { icon: "📊", label: "Budget", desc: "Money distribution and precise spending tracking", palIdx: 0 },
              { icon: "🤝", label: "Sponsorships", desc: "Securing partnerships that financially support the project", palIdx: 1 },
              { icon: "🎫", label: "Tickets & Revenue", desc: "Revenue management and ticket organization", palIdx: 2 },
              { icon: "📋", label: "Financial Reports", desc: "Complete transparency in money usage", palIdx: 3 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "الميزانية والتقارير المالية" : "Budget and Financial Reports",
      paragraphs: ar
        ? [
            "الميزانية والتقارير المالية تساعد على معرفة كيف يتم توزيع المال وأين يتم إنفاقه.",
            "حين تكون التقارير واضحة، يصبح من الأسهل معرفة الوضع المالي للمشروع واتخاذ قرارات أفضل في الوقت المناسب.",
          ]
        : [
            "The budget and financial reports help understand how money is being distributed and where it is being spent.",
            "When reports are clear, it becomes easier to know the project's financial situation and make better decisions at the right time.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "ميزانية تفصيلية معتمدة", desc: "كل بند بمبلغه ومبرره ومسؤوله من البداية", palIdx: 0 },
              { label: "متابعة الإنفاق الفعلي أسبوعياً", desc: "مقارنة الإنفاق بالخطة واكتشاف الانحرافات مبكراً", palIdx: 1 },
              { label: "الاحتفاظ بالفواتير والإيصالات", desc: "كل مدفوع يحتاج توثيقاً — لا نفقات غير موثقة", palIdx: 2 },
              { label: "تقرير مالي دوري للمشرف", desc: "الشفافية ليست خياراً — هي شرط للاستمرار والثقة", palIdx: 3 },
            ]
          : [
              { label: "Approved detailed budget", desc: "Each item with its amount, justification, and responsible person from the start", palIdx: 0 },
              { label: "Weekly actual spending tracking", desc: "Comparing spending to the plan and detecting deviations early", palIdx: 1 },
              { label: "Keeping invoices and receipts", desc: "Every payment needs documentation — no undocumented expenses", palIdx: 2 },
              { label: "Periodic financial report to supervisor", desc: "Transparency is not optional — it's a prerequisite for continuation and trust", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "الرعايات والشراكات" : "Sponsorships and Partnerships",
      paragraphs: ar
        ? [
            "الرعايات والشراكات تمثل مصدر دعم مهم يساعد المشروع على الوصول إلى أهدافه بشكل أفضل.",
            "كلما كانت الشراكات أقوى وأكثر تنظيماً، زادت قدرة المشروع على التوسع وتحقيق نتائج أفضل.",
          ]
        : [
            "Sponsorships and partnerships represent an important support source that helps the project reach its goals better.",
            "The stronger and more organized the partnerships, the greater the project's ability to expand and achieve better results.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "تحديد الجهات المحتملة للرعاية", desc: "من لديه مصلحة في رؤية هذه المبادرة تنجح؟" },
              { label: "إعداد مقترح رعاية احترافي", desc: "وثيقة تشرح المبادرة وفوائد الرعاية والحزم المتاحة" },
              { label: "التواصل المنظم مع الراعين", desc: "قنوات تواصل رسمية ومتابعة منتظمة بعد الإرسال" },
              { label: "توقيع اتفاقية شراكة", desc: "اتفاقية كتابية توضح الحقوق والالتزامات لكل طرف" },
              { label: "الوفاء بالتزامات الراعي", desc: "احترام كل ما وعدت به الراعي — هذا يبني علاقة لسنوات" },
            ]
          : [
              { label: "Identify potential sponsoring parties", desc: "Who has an interest in seeing this initiative succeed?" },
              { label: "Prepare a professional sponsorship proposal", desc: "A document explaining the initiative, sponsorship benefits, and available packages" },
              { label: "Organized communication with sponsors", desc: "Formal communication channels and regular follow-up after sending" },
              { label: "Sign a partnership agreement", desc: "Written agreement clarifying rights and obligations for each party" },
              { label: "Fulfill sponsor commitments", desc: "Honor everything you promised the sponsor — this builds a years-long relationship" },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "التذاكر والإيرادات" : "Tickets and Revenue",
      paragraphs: ar
        ? [
            "التذاكر والإيرادات جزء أساسي من متابعة الدخل وتنظيمه.",
            "هذا التنظيم يساعد على دعم الجانب المالي للمشروع ويعطي صورة أدق عن موارده وقدرته على الاستمرار.",
          ]
        : [
            "Tickets and revenues are a fundamental part of income monitoring and organization.",
            "This organization helps support the project's financial side and gives a more accurate picture of its resources and ability to continue.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "🎫", label: "منصة بيع تذاكر موثوقة", desc: "استخدم منصة رقمية تُسهّل الشراء والتتبع والتوثيق", palIdx: 0 },
              { icon: "📉", label: "تسعير مدروس", desc: "سعر يعكس قيمة الحدث ويكون في متناول الجمهور المستهدف", palIdx: 1 },
              { icon: "💳", label: "طرق دفع متعددة", desc: "كلما كانت طرق الدفع أيسر، زادت نسبة الحضور", palIdx: 2 },
              { icon: "📊", label: "تقرير إيرادات نهائي", desc: "بعد الحدث: وثّق كل دخل وربطه بمصدره", palIdx: 3 },
            ]
          : [
              { icon: "🎫", label: "Reliable ticketing platform", desc: "Use a digital platform that facilitates purchase, tracking, and documentation", palIdx: 0 },
              { icon: "📉", label: "Well-considered pricing", desc: "A price that reflects the event's value and is accessible to the target audience", palIdx: 1 },
              { icon: "💳", label: "Multiple payment methods", desc: "The easier the payment methods, the higher the attendance rate", palIdx: 2 },
              { icon: "📊", label: "Final revenue report", desc: "After the event: document every income and link it to its source", palIdx: 3 },
            ],
      },
      note: ar
        ? "الشفافية المالية هي مفتاح الثقة — مع العمادة، مع الراعين، ومع الفريق نفسه."
        : "Financial transparency is the key to trust — with the deanship, with sponsors, and with the team itself.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
      title: ar ? "الميزانية والتقارير" : "Budget & Reports",
      desc: ar ? "إدارة الميزانية والشفافية الكاملة في الإنفاق والتقارير المالية." : "Budget management and complete transparency in spending and financial reports.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
      title: ar ? "الرعايات والشراكات" : "Sponsorships & Partnerships",
      desc: ar ? "بناء علاقات رعاية طويلة الأمد تدعم استدامة المبادرات القادمة." : "Building long-term sponsorship relationships that support the sustainability of future initiatives.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>,
      title: ar ? "التذاكر والإيرادات" : "Tickets & Revenue",
      desc: ar ? "تنظيم إيرادات الحدث وإدارتها بشفافية وكفاءة عالية." : "Organizing event revenues and managing them with high transparency and efficiency.",
    },
  ];
}

export default function Chapter58() {
  return (
    <ChapterPage
      chapterNum={5}
      sectionId="5.8"
      badge="الفصل الخامس — Chapter 5"
      title="لجنة المالية والرعايات / Finance & Sponsorships Committee"
      subtitle="إدارة الميزانية وتأمين الرعايات والشراكات وضمان الاستدامة المالية للحدث."
      chapterLabel="الفصل الخامس — مسؤوليات الفريق"
      backPath="/guidebook/chapter-5/finance-sponsorships"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-5/gala", label: "5.7 حفل التخرج / Gala" }}
    />
  );
}
