import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "القادة ومديرو المشروع — الدور الجوهري" : "Leaders and Project Managers — The Core Role",
      paragraphs: ar
        ? [
            "القيادة العليا في المشروع مسؤولة عن توجيه العمل بشكل عام، ومتابعة التقدم، وضمان أن جميع الفرق تتحرك في نفس الاتجاه.",
            "وجود قيادة واضحة يجعل المشروع أكثر تنظيماً ويمنع التشتت بين اللجان والفرق المختلفة.",
          ]
        : [
            "Senior leadership in the project is responsible for directing the work overall, monitoring progress, and ensuring all teams move in the same direction.",
            "Having clear leadership makes the project more organized and prevents fragmentation between different committees and teams.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "🧭", label: "التوجيه العام", desc: "رسم الاتجاه الاستراتيجي لكل المبادرة", palIdx: 0 },
              { icon: "📊", label: "متابعة التقدم", desc: "قياس الأداء مقابل الأهداف المحددة", palIdx: 1 },
              { icon: "🔗", label: "التنسيق", desc: "ضمان تكامل عمل اللجان وعدم تعارضها", palIdx: 2 },
              { icon: "📋", label: "التوثيق", desc: "حفظ مخرجات المشروع ورفع التقارير", palIdx: 3 },
            ]
          : [
              { icon: "🧭", label: "General Direction", desc: "Setting the strategic direction for the entire initiative", palIdx: 0 },
              { icon: "📊", label: "Progress Monitoring", desc: "Measuring performance against defined objectives", palIdx: 1 },
              { icon: "🔗", label: "Coordination", desc: "Ensuring committee work integration without conflict", palIdx: 2 },
              { icon: "📋", label: "Documentation", desc: "Preserving project outputs and submitting reports", palIdx: 3 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "الإشراف العام على المشروع" : "General Project Supervision",
      paragraphs: ar
        ? [
            "الإشراف العام يعني أن القادة يتابعون المشروع من منظور شامل، وليس من زاوية جزء واحد فقط.",
            "هذا النوع من الإشراف يربط بين التفاصيل اليومية وبين الهدف النهائي، ويمنع أن يعمل كل فريق بشكل منفصل عن باقي الفرق.",
          ]
        : [
            "General supervision means leaders monitor the project from a comprehensive perspective, not just from the angle of one part.",
            "This type of supervision links daily details to the final goal and prevents each team from working separately from the rest.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "النظرة الاستراتيجية الشاملة", desc: "القائد يرى الصورة الكاملة لا الأجزاء المنفردة", palIdx: 0 },
              { label: "ربط التفاصيل بالأهداف", desc: "كل قرار صغير يُقيَّم بتأثيره على الهدف الكبير", palIdx: 1 },
              { label: "منع العزلة التشغيلية", desc: "ضمان أن اللجان تتواصل وتتكامل لا تتنافس", palIdx: 2 },
            ]
          : [
              { label: "Comprehensive Strategic View", desc: "The leader sees the full picture, not isolated parts", palIdx: 0 },
              { label: "Linking Details to Objectives", desc: "Every small decision is evaluated by its impact on the big goal", palIdx: 1 },
              { label: "Preventing Operational Isolation", desc: "Ensuring committees communicate and integrate rather than compete", palIdx: 2 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "إدارة الجدول الزمني والمعالم" : "Timeline and Milestone Management",
      paragraphs: ar
        ? [
            "من أهم مسؤوليات القادة ومديري المشروع متابعة الوقت والمعالم الأساسية داخل المشروع.",
            "حين تكون هذه الجوانب تحت متابعة واضحة، يُصبح من الأسهل معرفة ما إذا كان المشروع متقدماً كما يجب أم يحتاج إلى تعديل.",
          ]
        : [
            "Among the most important responsibilities of leaders and project managers is monitoring time and key milestones within the project.",
            "When these aspects are under clear follow-up, it becomes easier to know whether the project is advancing as planned or needs adjustment.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "📅", label: "المعالم الرئيسية", desc: "حدد 5-7 معالم رئيسية تمثل تحولات جوهرية في المشروع", palIdx: 0 },
              { icon: "⚠️", label: "الإنذار المبكر", desc: "راقب أي تأخير قبل أسبوعين من الموعد النهائي لكل معلم", palIdx: 4 },
              { icon: "🔁", label: "مراجعة دورية", desc: "راجع الجدول الزمني أسبوعياً وعدّله بناءً على الواقع", palIdx: 1 },
            ]
          : [
              { icon: "📅", label: "Key Milestones", desc: "Define 5-7 key milestones representing major project turning points", palIdx: 0 },
              { icon: "⚠️", label: "Early Warning", desc: "Monitor any delay two weeks before the deadline for each milestone", palIdx: 4 },
              { icon: "🔁", label: "Periodic Review", desc: "Review the timeline weekly and adjust it based on reality", palIdx: 1 },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "التنسيق بين اللجان" : "Inter-Committee Coordination",
      paragraphs: ar
        ? [
            "المشروع لا ينجح إذا عملت اللجان بشكل منفصل تماماً، لذلك يكون من دور القادة التنسيق بينها.",
            "وجود هذا الترابط يقلل من التداخل والازدواجية، ويجعل العمل أكثر انسيابية ووضوحاً للجميع.",
          ]
        : [
            "The project does not succeed if committees work completely separately, so it is the leaders' role to coordinate between them.",
            "Having this cohesion reduces overlap and duplication, making work more fluid and clear for everyone.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "اجتماعات التنسيق الأسبوعية", desc: "لقاء أسبوعي يجمع قادة اللجان لمشاركة التحديثات" },
              { label: "خريطة التبعيات", desc: "توضيح من يعتمد على من في كل مرحلة من المراحل" },
              { label: "قناة تواصل موحّدة", desc: "مجموعة واحدة تضم قادة الجميع اللجان للتنسيق الفوري" },
              { label: "حل التعارضات بسرعة", desc: "أي تعارض بين لجنتين يُحل في اجتماع مشترك لا بالمراسلة" },
            ]
          : [
              { label: "Weekly Coordination Meetings", desc: "A weekly meeting bringing committee leaders together to share updates" },
              { label: "Dependency Map", desc: "Clarifying who depends on whom at each project stage" },
              { label: "Unified Communication Channel", desc: "One group including all committee leaders for immediate coordination" },
              { label: "Rapid Conflict Resolution", desc: "Any conflict between two committees is resolved in a joint meeting, not by messaging" },
            ],
      },
    },
    {
      num: 5,
      title: ar ? "التوثيق والتقارير" : "Documentation and Reports",
      paragraphs: ar
        ? [
            "التوثيق والتقارير جزء مهم من عمل القادة ومديري المشروع، لأنهما يساعدان على حفظ ما تم إنجازه ومتابعة التقدم بشكل منظم.",
            "هذا يجعل القيادة أكثر وعياً بالواقع ويساعد على اتخاذ قرارات أفضل في الوقت المناسب.",
          ]
        : [
            "Documentation and reports are an important part of leaders' and project managers' work because they help preserve what has been accomplished and track progress in an organized manner.",
            "This makes leadership more aware of reality and helps make better decisions at the right time.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "📋 ما يُوثَّق" : "📋 What to Document",
        leftItems: ar
          ? [
              "قرارات الاجتماعات الرئيسية",
              "التغييرات على الخطة الأصلية",
              "المخاطر التي ظهرت وكيف تُعولجت",
              "المخرجات التي تم تسليمها",
            ]
          : [
              "Major meeting decisions",
              "Changes to the original plan",
              "Risks that appeared and how they were handled",
              "Deliverables that were submitted",
            ],
        rightTitle: ar ? "📊 التقارير للمشرف" : "📊 Reports to Supervisor",
        rightItems: ar
          ? [
              "تقرير مرحلي أسبوعي أو نصف شهري",
              "تقرير استثنائي عند الأحداث المهمة",
              "تقرير الإغلاق النهائي بعد انتهاء المبادرة",
              "وثيقة الدروس المستفادة للمبادرات القادمة",
            ]
          : [
              "Weekly or bi-monthly progress report",
              "Exceptional report for major events",
              "Final closure report after initiative ends",
              "Lessons learned document for future initiatives",
            ],
      },
      note: ar
        ? "التوثيق الجيد هو هديتك لفريق المبادرة القادم — لا تبخل فيه."
        : "Good documentation is your gift to the next initiative's team — don't skimp on it.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>,
      title: ar ? "الإشراف الشامل" : "Comprehensive Supervision",
      desc: ar ? "دور القائد في رؤية الصورة الكاملة وتوجيه جميع الفرق." : "The leader's role in seeing the full picture and directing all teams.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" /></svg>,
      title: ar ? "إدارة المعالم" : "Milestone Management",
      desc: ar ? "متابعة الجدول الزمني والمعالم الرئيسية بشكل منتظم وفعّال." : "Regular and effective monitoring of timeline and key milestones.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
      title: ar ? "تنسيق اللجان" : "Committee Coordination",
      desc: ar ? "الربط بين اللجان وضمان تكاملها وعدم تعارضها في العمل." : "Linking committees and ensuring their integration without work conflicts.",
    },
    {
      palIdx: 3,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></svg>,
      title: ar ? "التوثيق والتقارير" : "Documentation & Reports",
      desc: ar ? "حفظ مخرجات المبادرة ورفع تقارير منتظمة تعكس الواقع." : "Preserving initiative outputs and submitting regular reports reflecting reality.",
    },
  ];
}

export default function Chapter51() {
  return (
    <ChapterPage
      chapterNum={5}
      sectionId="5.1"
      badge="الفصل الخامس — Chapter 5"
      title="القادة ومديرو المشروع / Leaders and Project Managers"
      subtitle="الإشراف الشامل على المشروع وضمان التنسيق بين اللجان والتوثيق الدقيق للمخرجات."
      chapterLabel="الفصل الخامس — مسؤوليات الفريق"
      backPath="/guidebook/chapter-5/leaders-managers"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-4/leadership-development", label: "4.4 تطوير القيادة / Leadership Development" }}
      nextChapter={{ path: "/guidebook/chapter-5/operations", label: "5.2 العمليات / Operations" }}
    />
  );
}
