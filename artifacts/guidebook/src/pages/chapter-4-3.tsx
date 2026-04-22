import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "ما معنى تفصيل سير العمل؟" : "What Does Workflow Breakdown Mean?",
      paragraphs: ar
        ? [
            "تفصيل سير العمل يعني تحويل الفكرة العامة إلى خطوات عملية واضحة يفهمها كل عضو في الفريق.",
            "حين تكون العمليات محددة ومرسومة، يصبح التنفيذ أكثر سلاسة ويقل الالتباس داخل الفريق.",
          ]
        : [
            "Workflow breakdown means transforming a general idea into clear practical steps that every team member understands.",
            "When processes are defined and mapped, execution becomes smoother and confusion within the team decreases.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "🗺️", label: "الوضوح", desc: "كل خطوة في العملية واضحة ومحددة", palIdx: 0 },
              { icon: "🔗", label: "التسلسل", desc: "كل مهمة مرتبطة بمن قبلها ومن بعدها", palIdx: 1 },
              { icon: "📏", label: "القياس", desc: "يمكن قياس تقدم كل مهمة بموضوعية", palIdx: 2 },
            ]
          : [
              { icon: "🗺️", label: "Clarity", desc: "Every step in the process is clear and defined", palIdx: 0 },
              { icon: "🔗", label: "Sequence", desc: "Every task is connected to what comes before and after it", palIdx: 1 },
              { icon: "📏", label: "Measurability", desc: "Progress of every task can be objectively measured", palIdx: 2 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "الأساليب والأدوات المستخدمة" : "Methods and Tools Used",
      paragraphs: ar
        ? [
            "اختيار الأسلوب والأداة المناسبَين يختصر الوقت ويقلل الارتباك أثناء التنفيذ. لا يوجد أداة مثالية واحدة—الأهم أن يلتزم الفريق بأداة واحدة.",
          ]
        : [
            "Choosing the right method and tool saves time and reduces confusion during execution. There is no single perfect tool—what matters is that the team commits to one tool.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "Trello", desc: "لوحة كانبان بسيطة مثالية للفرق الصغيرة والمشاريع المتوسطة", palIdx: 0 },
              { label: "Notion", desc: "منصة متعددة الاستخدام تجمع التوثيق وإدارة المهام معاً", palIdx: 1 },
              { label: "Asana", desc: "إدارة مشاريع متقدمة مع خطوط زمنية وتبعيات المهام", palIdx: 2 },
              { label: "Google Sheets", desc: "جداول بيانات مرنة للفرق التي تفضل البساطة", palIdx: 3 },
              { label: "WhatsApp + المستندات المشتركة", desc: "أبسط نظام لكن يحتاج انضباطاً أكبر في التوثيق", palIdx: 4 },
            ]
          : [
              { label: "Trello", desc: "Simple Kanban board ideal for small teams and medium projects", palIdx: 0 },
              { label: "Notion", desc: "Multi-use platform combining documentation and task management", palIdx: 1 },
              { label: "Asana", desc: "Advanced project management with timelines and task dependencies", palIdx: 2 },
              { label: "Google Sheets", desc: "Flexible spreadsheets for teams that prefer simplicity", palIdx: 3 },
              { label: "WhatsApp + Shared Documents", desc: "Simplest system but requires more documentation discipline", palIdx: 4 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "رسم العمليات — خريطة الخطوات" : "Process Mapping — Steps Diagram",
      paragraphs: ar
        ? [
            "رسم العمليات يعني توضيح خطوات العمل بشكل مرئي حتى يفهم الفريق كيف تنتقل المهمة من مرحلة إلى أخرى ومن شخص إلى آخر.",
          ]
        : [
            "Process mapping means visually clarifying work steps so the team understands how a task moves from one phase to another and from one person to another.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "حدد بداية العملية ونهايتها", desc: "ما هو المُدخَل؟ وما هو المُخرَج المتوقع؟" },
              { label: "ارسم خطوات التنفيذ بالترتيب", desc: "من يفعل ماذا وبأي ترتيب ومع من يتنسق؟" },
              { label: "حدد نقاط القرار", desc: "أين يتوقف سير العمل وينتظر قراراً أو موافقة؟" },
              { label: "ضع معايير الجودة لكل خطوة", desc: "ما الذي يجعل هذه الخطوة 'مكتملة' بالشكل الصحيح؟" },
            ]
          : [
              { label: "Define the start and end of the process", desc: "What is the input? And what is the expected output?" },
              { label: "Draw execution steps in order", desc: "Who does what, in what order, and with whom do they coordinate?" },
              { label: "Identify decision points", desc: "Where does workflow stop and await a decision or approval?" },
              { label: "Set quality criteria for each step", desc: "What makes this step 'complete' in the right way?" },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "تسلسل المهام — الترتيب المنطقي" : "Task Sequencing — Logical Order",
      paragraphs: ar
        ? [
            "تسلسل المهام يحدد الترتيب الصحيح للتنفيذ بحيث يعرف الفريق ما الذي يجب أن يسبق ماذا.",
            "حين يكون التسلسل واضحاً، يقل التعارض بين الأعضاء ويصبح سير العمل أكثر انسيابية.",
          ]
        : [
            "Task sequencing defines the correct order of execution so the team knows what must come before what.",
            "When sequencing is clear, conflict between members decreases and workflow becomes more fluid.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "1️⃣", label: "المهام المستقلة", desc: "تبدأ في أي وقت ولا تعتمد على إنجاز مهام أخرى أولاً", palIdx: 0 },
              { icon: "2️⃣", label: "المهام التابعة", desc: "لا يمكن البدء فيها إلا بعد إنجاز مهمة سابقة محددة", palIdx: 1 },
              { icon: "3️⃣", label: "المهام المتوازية", desc: "يمكن تنفيذها في نفس الوقت بفريقين مستقلين", palIdx: 2 },
              { icon: "4️⃣", label: "المهام الحرجة", desc: "تأخيرها يؤثر مباشرة على الجدول الزمني الكامل", palIdx: 4 },
            ]
          : [
              { icon: "1️⃣", label: "Independent Tasks", desc: "Can start anytime and don't depend on completing other tasks first", palIdx: 0 },
              { icon: "2️⃣", label: "Dependent Tasks", desc: "Cannot start until a specific preceding task is completed", palIdx: 1 },
              { icon: "3️⃣", label: "Parallel Tasks", desc: "Can be executed simultaneously by two independent teams", palIdx: 2 },
              { icon: "4️⃣", label: "Critical Tasks", desc: "Delaying them directly affects the entire timeline", palIdx: 4 },
            ],
      },
    },
    {
      num: 5,
      title: ar ? "تطبيق تفصيل سير العمل على مبادرتك" : "Applying Workflow Breakdown to Your Initiative",
      paragraphs: ar
        ? [
            "الخطوات التالية تساعدك على بناء خريطة سير عمل واضحة لأي مبادرة بصرف النظر عن حجمها.",
          ]
        : [
            "The following steps help you build a clear workflow map for any initiative regardless of its size.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "اجمع الفريق في ورشة تخطيط", desc: "كل عضو يكتب المهام التي يتوقع أن يُنجزها في الفريق" },
              { label: "صنّف المهام في محاور منطقية", desc: "تسويق، لوجستيات، تقنية، برنامج، مالية..." },
              { label: "رتّب المهام تسلسلياً", desc: "ما الذي يجب أن يُنجز أولاً قبل أن نبدأ غيره؟" },
              { label: "عيّن وقتاً تقديرياً لكل مهمة", desc: "تقدير الوقت يساعد على بناء الجدول الزمني" },
              { label: "انقل الخطة إلى أداة إدارة مشاريع", desc: "الخطة المكتوبة في ورقة يجب أن تُرقمَّن لتكون قابلة للمتابعة" },
            ]
          : [
              { label: "Gather the team in a planning workshop", desc: "Each member writes the tasks they expect to accomplish in the team" },
              { label: "Categorize tasks into logical pillars", desc: "Marketing, logistics, technology, program, finance..." },
              { label: "Order tasks sequentially", desc: "What must be accomplished first before we start others?" },
              { label: "Assign estimated time to each task", desc: "Time estimation helps build the timeline" },
              { label: "Transfer the plan to a project management tool", desc: "The plan written on paper must be digitized to be trackable" },
            ],
      },
      note: ar
        ? "خريطة سير العمل التفصيلية تحول فريقك من مجرد 'مجموعة أفراد' إلى 'نظام عمل متكامل'."
        : "A detailed workflow map transforms your team from a 'group of individuals' to an 'integrated work system'.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="21 8 21 21 3 21 3 8" /><rect x="1" y="3" width="22" height="5" /></svg>,
      title: ar ? "الأدوات العملية" : "Practical Tools",
      desc: ar ? "اختيار أداة إدارة مشاريع مناسبة لحجم وطبيعة فريقك." : "Choosing a project management tool suited to your team's size and nature.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>,
      title: ar ? "رسم العمليات" : "Process Mapping",
      desc: ar ? "توضيح مسار كل مهمة من بدايتها إلى اكتمالها بصرياً." : "Visually clarifying each task's path from start to completion.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>,
      title: ar ? "تسلسل المهام" : "Task Sequencing",
      desc: ar ? "ترتيب المهام بمنطق يضمن سير العمل بسلاسة دون تعارض." : "Ordering tasks logically to ensure smooth workflow without conflict.",
    },
  ];
}

export default function Chapter43() {
  return (
    <ChapterPage
      chapterNum={4}
      sectionId="4.3"
      badge="الفصل الرابع — Chapter 4"
      title="تفصيل سير العمل / Workflow Breakdown"
      subtitle="كيف تحوّل الخطة العامة إلى خطوات عملية منظمة يعرف كل عضو في الفريق دوره فيها بدقة."
      chapterLabel="الفصل الرابع — مقدمة في إدارة المشاريع"
      backPath="/guidebook/chapter-4/workflow-breakdown"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-4/deanship-workflow", label: "4.2 سير العمادة / Deanship Workflow" }}
      nextChapter={{ path: "/guidebook/chapter-4/leadership-development", label: "4.4 تطوير القيادة / Leadership Development" }}
    />
  );
}
