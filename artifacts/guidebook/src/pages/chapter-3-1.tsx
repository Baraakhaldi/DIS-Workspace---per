import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "من الرؤية إلى الوظائف — نظرة عامة" : "From Vision to Functions — Overview",
      paragraphs: ar
        ? [
            "كل مبادرة ناجحة تبدأ برؤية واضحة، لكن الرؤية وحدها لا تكفي. المهم هو كيف تُترجم هذه الرؤية إلى وظائف عملية يؤديها الفريق.",
            "هذا الفصل يرشدك خلال الرحلة من الفكرة الكبيرة إلى التفاصيل الميدانية القابلة للتنفيذ.",
          ]
        : [
            "Every successful initiative starts with a clear vision, but vision alone is not enough. What matters is how that vision is translated into practical functions the team performs.",
            "This chapter guides you through the journey from the big idea to actionable field details.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "الرؤية", desc: "ما هو الهدف الكبير الذي تسعى المبادرة لتحقيقه؟" },
              { label: "الأهداف", desc: "ما هي النتائج القابلة للقياس التي تعكس تحقق الرؤية؟" },
              { label: "المحاور الاستراتيجية", desc: "ما هي المجالات الرئيسية التي يجب أن يعمل فيها الفريق؟" },
              { label: "الوظائف", desc: "من يفعل ماذا لتحقيق كل محور؟" },
              { label: "المهام التفصيلية", desc: "الخطوات اليومية والأسبوعية التي تترجم الوظائف إلى واقع" },
            ]
          : [
              { label: "Vision", desc: "What is the big goal the initiative aims to achieve?" },
              { label: "Objectives", desc: "What measurable outcomes reflect achieving the vision?" },
              { label: "Strategic Pillars", desc: "What are the key areas the team must work on?" },
              { label: "Functions", desc: "Who does what to achieve each pillar?" },
              { label: "Detailed Tasks", desc: "The daily and weekly steps that translate functions into reality" },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "مرحلة التخطيط — بناء الأساس" : "Planning Phase — Building the Foundation",
      paragraphs: ar
        ? [
            "في مرحلة التخطيط، يتحول الحلم إلى خريطة. هنا تُعرَّف الأهداف وتُوزَّع الأدوار وتُحدَّد الموارد الأولية.",
            "لا تتسرّع في هذه المرحلة—الوقت المستثمر في التخطيط يوفر أضعافه في مرحلة التنفيذ.",
          ]
        : [
            "In the planning phase, the dream becomes a map. Here, objectives are defined, roles are distributed, and initial resources are identified.",
            "Don't rush this phase—time invested in planning saves multiples of it in the execution phase.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "🎯", label: "تحديد الأهداف", desc: "SMART — محددة، قابلة للقياس، قابلة للتحقق", palIdx: 0 },
              { icon: "👥", label: "توزيع الأدوار", desc: "من المسؤول عن كل محور في الخطة؟", palIdx: 1 },
              { icon: "💰", label: "تخطيط الميزانية", desc: "تقدير أولي للتكاليف المتوقعة", palIdx: 2 },
              { icon: "📅", label: "الجدول الزمني", desc: "معالم رئيسية ومواعيد نهائية واضحة", palIdx: 3 },
              { icon: "⚠️", label: "تحليل المخاطر", desc: "ما الذي قد يعيق التنفيذ وكيف نتعامل معه؟", palIdx: 4 },
            ]
          : [
              { icon: "🎯", label: "Define Objectives", desc: "SMART — specific, measurable, achievable", palIdx: 0 },
              { icon: "👥", label: "Role Distribution", desc: "Who is responsible for each plan pillar?", palIdx: 1 },
              { icon: "💰", label: "Budget Planning", desc: "Initial estimate of expected costs", palIdx: 2 },
              { icon: "📅", label: "Timeline", desc: "Clear key milestones and deadlines", palIdx: 3 },
              { icon: "⚠️", label: "Risk Analysis", desc: "What might hinder execution and how to handle it?", palIdx: 4 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "مرحلة التنفيذ — من الكلام إلى العمل" : "Execution Phase — From Words to Action",
      paragraphs: ar
        ? [
            "التنفيذ هو المرحلة التي تُختبر فيها جودة التخطيط. هنا يتضح من هو الفريق الحقيقي.",
            "النجاح في التنفيذ يتطلب: متابعة يومية منتظمة، تكيفاً سريعاً مع التغيرات، وتواصلاً واضحاً بين الجميع.",
          ]
        : [
            "Execution is the phase where the quality of planning is tested. Here, the true team is revealed.",
            "Success in execution requires: regular daily follow-up, rapid adaptation to changes, and clear communication among everyone.",
          ],
      visual: {
        kind: "two-col",
        leftItems: ar
          ? [
              { label: "اجتماعات المتابعة اليومية", desc: "15 دقيقة يومياً تكفي لرصد أي انحراف مبكر", palIdx: 0 },
              { label: "تحديث الجدول الزمني", desc: "راجع المعالم الرئيسية كل أسبوع وعدّلها عند الحاجة", palIdx: 1 },
              { label: "توثيق التقدم", desc: "سجّل ما أُنجز وما لم يُنجز بوضوح في كل اجتماع", palIdx: 2 },
            ]
          : [
              { label: "Daily Follow-up Meetings", desc: "15 minutes daily is enough to spot any early deviation", palIdx: 0 },
              { label: "Timeline Updates", desc: "Review key milestones weekly and adjust as needed", palIdx: 1 },
              { label: "Progress Documentation", desc: "Record what was completed and what wasn't clearly at each meeting", palIdx: 2 },
            ],
        rightItems: ar
          ? [
              { label: "تفويض المهام بوضوح", desc: "كل مهمة لها شخص مسؤول ومعها موعد نهائي محدد", palIdx: 3 },
              { label: "إدارة المخاطر الطارئة", desc: "عند ظهور عائق، طبّق بروتوكول التصعيد المناسب", palIdx: 4 },
              { label: "التواصل المستمر", desc: "الشفافية داخل الفريق هي الوقود الحقيقي للتنفيذ", palIdx: 5 },
            ]
          : [
              { label: "Clear Task Delegation", desc: "Every task has a responsible person and a specific deadline", palIdx: 3 },
              { label: "Managing Emerging Risks", desc: "When an obstacle appears, apply the appropriate escalation protocol", palIdx: 4 },
              { label: "Continuous Communication", desc: "Transparency within the team is the real fuel for execution", palIdx: 5 },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "التحليل الوظيفي — تقسيم المهام" : "Functional Analysis — Task Decomposition",
      paragraphs: ar
        ? [
            "التحليل الوظيفي يعني تقسيم الهدف الكبير إلى مجموعة من الوظائف القابلة للتنفيذ والقياس.",
            "الأداة الأفضل لذلك هي هيكل تفكيك العمل (WBS) الذي يحوّل كل هدف إلى شجرة من المهام الفرعية.",
          ]
        : [
            "Functional analysis means breaking down the big goal into a set of executable and measurable functions.",
            "The best tool for this is the Work Breakdown Structure (WBS), which converts each goal into a tree of sub-tasks.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "تحديد الوظيفة الرئيسية", desc: "ما هو المحور الذي تخدمه هذه الوظيفة في الخطة الكبيرة؟", palIdx: 0 },
              { label: "تقسيمها إلى مهام فرعية", desc: "كل وظيفة تتحول إلى 3-7 مهام تفصيلية قابلة للقياس", palIdx: 1 },
              { label: "تعيين المسؤول والموعد", desc: "لكل مهمة فرعية: شخص مسؤول + موعد تسليم + أدوات", palIdx: 2 },
              { label: "تتبع التقدم بالأرقام", desc: "كم نسبة الإنجاز؟ ما الذي تبقى؟ متى موعد الإنجاز الكامل؟", palIdx: 3 },
            ]
          : [
              { label: "Identify the Main Function", desc: "What pillar does this function serve in the larger plan?", palIdx: 0 },
              { label: "Break into Sub-Tasks", desc: "Each function becomes 3-7 measurable detail tasks", palIdx: 1 },
              { label: "Assign Owner and Deadline", desc: "Each sub-task: responsible person + delivery deadline + tools", palIdx: 2 },
              { label: "Track Progress with Numbers", desc: "What's the completion percentage? What remains? When is full completion?", palIdx: 3 },
            ],
      },
    },
    {
      num: 5,
      title: ar ? "ملكية الوظائف — مبدأ المساءلة الفردية" : "Function Ownership — Individual Accountability Principle",
      paragraphs: ar
        ? [
            "لكل وظيفة مالك واحد—شخص واحد يتحمل المسؤولية الكاملة عنها. هذا لا يعني أنه يعمل وحده، بل إنه نقطة المساءلة.",
            "حين يكون لكل وظيفة مالك واضح، يختفي سؤال 'من كان المفروض يفعل هذا؟' من قاموس الفريق.",
          ]
        : [
            "Each function has one owner—one person who bears full responsibility for it. This doesn't mean they work alone, but they are the accountability point.",
            "When every function has a clear owner, the question 'who was supposed to do this?' disappears from the team's vocabulary.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "🏆", label: "الملكية الواضحة", desc: "اسم واحد مقابل كل وظيفة في وثيقة التخطيط", palIdx: 0 },
              { icon: "📊", label: "معايير النجاح", desc: "كل مالك وظيفة يعرف ما الذي يُقاس به نجاحه", palIdx: 1 },
              { icon: "🤝", label: "دعم الفريق", desc: "الملكية لا تعني العزلة—الفريق يدعم المالك عند الحاجة", palIdx: 2 },
            ]
          : [
              { icon: "🏆", label: "Clear Ownership", desc: "One name against each function in the planning document", palIdx: 0 },
              { icon: "📊", label: "Success Criteria", desc: "Each function owner knows what their success is measured by", palIdx: 1 },
              { icon: "🤝", label: "Team Support", desc: "Ownership doesn't mean isolation—the team supports the owner when needed", palIdx: 2 },
            ],
      },
    },
    {
      num: 6,
      title: ar ? "كيف تبني هيكل الوظائف لمبادرتك؟" : "How to Build Your Initiative's Function Structure?",
      paragraphs: ar
        ? [
            "بناء هيكل الوظائف خطوة بخطوة يضمن أنك لم تترك مجالاً مهماً بدون تغطية.",
          ]
        : [
            "Building a function structure step by step ensures you haven't left any important area uncovered.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "اكتب رؤية المبادرة في جملة واحدة", desc: "كلما كانت الرؤية أوضح كان تحليلها الوظيفي أسهل" },
              { label: "حدد المحاور الرئيسية (3-5 محاور)", desc: "مثال: التخطيط، التنفيذ، التواصل، الموارد، الجودة" },
              { label: "لكل محور حدد الوظائف الفرعية", desc: "ما هي الأنشطة المتكررة التي تُحقق هذا المحور؟" },
              { label: "عيّن مالكاً لكل وظيفة", desc: "اسم واحد، مع مراعاة التوازن في توزيع العبء" },
              { label: "راجع الهيكل مع فريقك", desc: "تأكد أن الجميع موافق ومفهوم لدوره تماماً" },
            ]
          : [
              { label: "Write the initiative's vision in one sentence", desc: "The clearer the vision, the easier the functional analysis" },
              { label: "Identify the main pillars (3-5 pillars)", desc: "Example: Planning, Execution, Communication, Resources, Quality" },
              { label: "For each pillar, identify sub-functions", desc: "What recurring activities achieve this pillar?" },
              { label: "Assign an owner to each function", desc: "One name, considering balanced load distribution" },
              { label: "Review the structure with your team", desc: "Ensure everyone agrees and fully understands their role" },
            ],
      },
      note: ar
        ? "هيكل الوظائف ليس ثابتاً—راجعه كلما دخلت مرحلة جديدة من المشروع."
        : "The function structure is not fixed—review it every time you enter a new project phase.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 6s2-2 5-2 5.5 2 8 2 5-2 5-2v12s-2 2-5 2-5.5-2-8-2-5 2-5 2z" /></svg>,
      title: ar ? "من الرؤية للتنفيذ" : "From Vision to Execution",
      desc: ar ? "كيف تتحول الفكرة الكبيرة إلى خطوات عملية قابلة للتنفيذ." : "How a big idea becomes actionable practical steps.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" /></svg>,
      title: ar ? "مراحل المشروع" : "Project Phases",
      desc: ar ? "تخطيط، تنفيذ، رقابة، إغلاق — دورة حياة المبادرة كاملة." : "Planning, execution, monitoring, closure — the complete initiative lifecycle.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3" /><path d="M3 12h3M18 12h3M12 3v3M12 18v3" /></svg>,
      title: ar ? "ملكية الوظائف" : "Function Ownership",
      desc: ar ? "لكل مهمة مالك واحد — مبدأ المساءلة الفردية الواضحة." : "Each task has one owner — the clear individual accountability principle.",
    },
    {
      palIdx: 3,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
      title: ar ? "التحليل الوظيفي" : "Functional Analysis",
      desc: ar ? "تقسيم الهدف الكبير إلى مهام صغيرة قابلة للقياس والتتبع." : "Breaking the big goal into small, measurable, trackable tasks.",
    },
  ];
}

export default function Chapter31() {
  return (
    <ChapterPage
      chapterNum={3}
      sectionId="3.1"
      badge="الفصل الثالث — Chapter 3"
      title="من الرؤية إلى الوظائف / From Vision to Functions"
      subtitle="كيف تُترجم رؤية المبادرة إلى هيكل وظيفي واضح يضمن تغطية كل جانب من جوانب التنفيذ."
      chapterLabel="الفصل الثالث — هيكل الفريق"
      backPath="/guidebook/chapter-3/vision-to-functions"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-2/communication-escalation", label: "2.3 التواصل / Communication" }}
      nextChapter={{ path: "/guidebook/chapter-3/cross-functional-teams", label: "3.2 الفرق / Cross-Functional Teams" }}
    />
  );
}
