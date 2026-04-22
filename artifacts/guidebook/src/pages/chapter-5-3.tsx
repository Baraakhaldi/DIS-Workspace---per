import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "لجنة اللوجستيات — العمود الصامت للحدث" : "Logistics Committee — The Silent Pillar of the Event",
      paragraphs: ar
        ? [
            "اللوجستيات هي الجزء الذي يضمن أن كل ما يحتاجه الحدث موجود في المكان الصحيح، وفي الوقت الصحيح، وبالشكل المناسب.",
            "قائد هذه اللجنة يحتاج أن يفكر بشكل عملي وأن يربط بين احتياجات الحدث وبين الموارد المتاحة.",
          ]
        : [
            "Logistics is the part that ensures everything the event needs is in the right place, at the right time, and in the right form.",
            "The leader of this committee needs to think practically and link event needs to available resources.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "📦", label: "الموارد", desc: "كل ما يحتاجه الفريق للعمل متوفر وجاهز", palIdx: 0 },
              { icon: "🚌", label: "النقل", desc: "وصول الفريق والمواد في الوقت الصحيح", palIdx: 1 },
              { icon: "🛠️", label: "المعدات", desc: "الأدوات موزعة وجاهزة قبل وقت الاحتياج", palIdx: 2 },
            ]
          : [
              { icon: "📦", label: "Resources", desc: "Everything the team needs to work is available and ready", palIdx: 0 },
              { icon: "🚌", label: "Transportation", desc: "Team and materials arriving at the right time", palIdx: 1 },
              { icon: "🛠️", label: "Equipment", desc: "Tools distributed and ready before they're needed", palIdx: 2 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "إدارة الموارد" : "Resource Management",
      paragraphs: ar
        ? [
            "إدارة الموارد تعني التأكد من توفر ما يحتاجه الفريق للعمل دون تأخير أو نقص.",
            "حين تكون الموارد تحت متابعة واضحة، يصبح الفريق أكثر قدرة على العمل بثقة واستمرارية.",
          ]
        : [
            "Resource management means ensuring what the team needs to work is available without delay or shortage.",
            "When resources are under clear monitoring, the team becomes more able to work with confidence and continuity.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "قائمة جرد الموارد", desc: "كل مورد بكميته وحالته وجهة تأمينه", palIdx: 0 },
              { label: "مصادر بديلة", desc: "لكل مورد حيوي: خيار بديل عند الانقطاع أو النقص", palIdx: 1 },
              { label: "جدول التوزيع", desc: "متى وأين يذهب كل مورد في يوم الحدث", palIdx: 2 },
              { label: "مسؤول الموارد", desc: "شخص واحد مسؤول عن متابعة الجرد كاملاً", palIdx: 3 },
            ]
          : [
              { label: "Resource Inventory List", desc: "Every resource with its quantity, condition, and source", palIdx: 0 },
              { label: "Alternative Sources", desc: "For each critical resource: an alternative when supply is cut or shortage occurs", palIdx: 1 },
              { label: "Distribution Schedule", desc: "When and where each resource goes on event day", palIdx: 2 },
              { label: "Resource Officer", desc: "One person responsible for monitoring the complete inventory", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "النقل والإقامة" : "Transportation and Accommodation",
      paragraphs: ar
        ? [
            "النقل والإقامة من الجوانب المهمة التي تؤثر مباشرة على راحة الفريق والمشاركين.",
            "حين يتم تنظيمهما بشكل جيد، يخف الضغط على الفريق ويصبح التركيز أكبر على التنفيذ بدلاً من الانشغال بالمشكلات اللوجستية.",
          ]
        : [
            "Transportation and accommodation are important aspects that directly affect the comfort of the team and participants.",
            "When they are well organized, pressure on the team eases and focus increases on execution instead of being preoccupied with logistics problems.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "🚌 النقل" : "🚌 Transportation",
        leftItems: ar
          ? [
              "جداول نقل واضحة قبل يوم الحدث",
              "تغطية جميع نقاط التجمع الرئيسية",
              "خطة بديلة عند تعطل وسيلة النقل",
              "مسؤول تواصل لكل مجموعة نقل",
            ]
          : [
              "Clear transport schedules before event day",
              "Coverage of all main gathering points",
              "Contingency plan when transport breaks down",
              "Communication officer for each transport group",
            ],
        rightTitle: ar ? "🏨 الإقامة" : "🏨 Accommodation",
        rightItems: ar
          ? [
              "تأكيد الحجوزات قبل أسبوع من الحدث",
              "قوائم توزيع الغرف مؤكدة ومشاركة",
              "معرفة الفريق لمواعيد تسجيل الوصول والمغادرة",
              "نقطة تواصل لحل أي مشكلة في الإقامة",
            ]
          : [
              "Confirming reservations a week before the event",
              "Room distribution lists confirmed and shared",
              "Team knowing check-in and check-out times",
              "Contact point to resolve any accommodation issue",
            ],
      },
    },
    {
      num: 4,
      title: ar ? "إدارة المستلزمات والمعدات" : "Supplies and Equipment Management",
      paragraphs: ar
        ? [
            "إدارة المستلزمات والمعدات تعني التأكد من أن كل الأدوات موجودة ومجهزة وموزعة بالشكل الصحيح.",
            "هذا النوع من التنظيم يمنع كثيراً من الأخطاء الصغيرة التي قد تتحول إلى عوائق كبيرة أثناء الحدث.",
          ]
        : [
            "Supplies and equipment management means ensuring all tools are present, prepared, and distributed correctly.",
            "This type of organization prevents many small mistakes that could turn into major obstacles during the event.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "قائمة شاملة لكل المستلزمات", desc: "لا تعتمد على الذاكرة — كل شيء موثق" },
              { label: "تجهيز مبكر قبل يومين", desc: "جهّز كل شيء قبل يوم الحدث بما يكفي للتأكد والمعالجة" },
              { label: "لصق الملصقات والمسؤولين", desc: "كل معدة لها ملصق بمسؤولها ومكانها المخصص" },
              { label: "فحص المعدات قبل الاستخدام", desc: "تأكد من عمل كل جهاز قبل وقت الحاجة بساعتين على الأقل" },
              { label: "إجراءات الإعادة والجرد", desc: "بعد الحدث: جرد كامل وإعادة كل شيء لمكانه" },
            ]
          : [
              { label: "Comprehensive list of all supplies", desc: "Don't rely on memory — everything documented" },
              { label: "Early preparation two days before", desc: "Prepare everything before event day with enough time to verify and fix" },
              { label: "Labeling items and owners", desc: "Each piece of equipment has a label with its owner and designated location" },
              { label: "Equipment testing before use", desc: "Confirm every device works at least two hours before it's needed" },
              { label: "Return and inventory procedures", desc: "After the event: full inventory and return everything to its place" },
            ],
      },
      note: ar
        ? "اللوجستيات الجيدة تعمل بصمت — الجميع يلاحظها فقط حين تسوء."
        : "Good logistics works silently — everyone only notices it when it goes wrong.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>,
      title: ar ? "إدارة الموارد" : "Resource Management",
      desc: ar ? "ضمان توفر كل مورد في المكان الصحيح وبالكمية الصحيحة." : "Ensuring every resource is available in the right place and right quantity.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="1" y="3" width="15" height="13" /><polygon points="16 8 20 8 23 11 23 16 16 16 16 8" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></svg>,
      title: ar ? "النقل والإقامة" : "Transportation & Accommodation",
      desc: ar ? "تنظيم وصول الفريق والمشاركين بسلاسة وراحة." : "Organizing smooth and comfortable team and participant arrival.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>,
      title: ar ? "المستلزمات والمعدات" : "Supplies & Equipment",
      desc: ar ? "تجهيز وتوزيع وفحص كل الأدوات قبل وقت الاحتياج." : "Preparing, distributing, and testing all tools before they're needed.",
    },
  ];
}

export default function Chapter53() {
  return (
    <ChapterPage
      chapterNum={5}
      sectionId="5.3"
      badge="الفصل الخامس — Chapter 5"
      title="لجنة اللوجستيات / Logistics Committee"
      subtitle="إدارة الموارد المادية والنقل والإقامة وجميع المستلزمات اللازمة لنجاح الحدث."
      chapterLabel="الفصل الخامس — مسؤوليات الفريق"
      backPath="/guidebook/chapter-5/logistics"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-5/operations", label: "5.2 العمليات / Operations" }}
      nextChapter={{ path: "/guidebook/chapter-5/marketing", label: "5.4 التسويق / Marketing" }}
    />
  );
}
