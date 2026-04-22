import ChapterPage, { Slide, IntroCard, PAL } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "ما هو إطار الأدوار والمسؤوليات؟" : "What Is the Roles & Responsibilities Framework?",
      paragraphs: ar
        ? [
            "إطار الأدوار والمسؤوليات هو الأساس الذي ينظّم من يفعل ماذا داخل الفريق. بدونه، تتداخل المهام وتضيع المساءلة.",
            "يتضمن هذا الإطار توزيعاً واضحاً للأدوار بين قائد المبادرة وأعضاء الفريق واللجان ومشرف عمادة شؤون الطلاب (DSA).",
          ]
        : [
            "The Roles & Responsibilities Framework is the foundation that organizes who does what within the team. Without it, tasks overlap and accountability disappears.",
            "This framework includes a clear distribution of roles between the initiative leader, team members, committees, and the DSA supervisor.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "🎯", label: "الوضوح", desc: "كل شخص يعرف مسؤوليته بدقة ولا مجال للتخمين", palIdx: 0 },
              { icon: "⚡", label: "الكفاءة", desc: "لا ازدواجية ولا تعارض في المهام بين الأعضاء", palIdx: 1 },
              { icon: "🤝", label: "المساءلة", desc: "واضح من يتحمل المسؤولية عند أي نقطة في المشروع", palIdx: 2 },
            ]
          : [
              { icon: "🎯", label: "Clarity", desc: "Everyone knows their responsibility precisely—no guesswork", palIdx: 0 },
              { icon: "⚡", label: "Efficiency", desc: "No duplication or conflicting tasks among members", palIdx: 1 },
              { icon: "🤝", label: "Accountability", desc: "Clear who is responsible at every point in the project", palIdx: 2 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "دور قائد المبادرة" : "The Initiative Leader's Role",
      paragraphs: ar
        ? [
            "قائد المبادرة هو المسؤول الأول أمام عمادة شؤون الطلاب عن كل مخرجات المشروع. يتمتع بصلاحيات القرار وتحمّل النتائج.",
          ]
        : [
            "The initiative leader is the primary responsible person before the DSA for all project outputs. They hold decision-making authority and bear the outcomes.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "يضع التوجه العام للمبادرة ويحدد الأهداف", desc: "يترجم رؤية العمادة إلى خطة عمل قابلة للتنفيذ", palIdx: 0 },
              { label: "يوزع المهام على اللجان ويتابع التقدم", desc: "يضمن أن كل لجنة تعرف نطاق عملها ومواعيدها", palIdx: 1 },
              { label: "يمثل الفريق أمام العمادة والجهات الخارجية", desc: "نقطة التواصل الرسمية مع المشرفين وشركاء المشروع", palIdx: 2 },
              { label: "يتخذ القرارات في حالات التعارض أو الغموض", desc: "يحسم التوترات الداخلية بسرعة ووضوح", palIdx: 3 },
            ]
          : [
              { label: "Sets the initiative's direction and defines objectives", desc: "Translates the deanship's vision into an actionable plan", palIdx: 0 },
              { label: "Distributes tasks to committees and tracks progress", desc: "Ensures each committee knows its scope and deadlines", palIdx: 1 },
              { label: "Represents the team before the deanship and external parties", desc: "The official communication point with supervisors and partners", palIdx: 2 },
              { label: "Makes decisions in cases of conflict or ambiguity", desc: "Resolves internal tensions quickly and clearly", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "دور مشرف العمادة (DSA)" : "The DSA Supervisor's Role",
      paragraphs: ar
        ? [
            "مشرف عمادة شؤون الطلاب ليس مجرد موافق على الطلبات—بل هو الحارس الذي يضمن انسجام المبادرة مع سياسات الجامعة.",
          ]
        : [
            "The DSA supervisor is not merely an approver—they are the guardian ensuring the initiative aligns with university policies.",
          ],
      visual: {
        kind: "two-col",
        leftItems: ar
          ? [
              { label: "يراجع ويعتمد الخطط والميزانيات", palIdx: 0 },
              { label: "يوجّه القائد عند الحاجة للدعم", palIdx: 1 },
              { label: "يتابع الالتزام بالسياسات الجامعية", palIdx: 2 },
            ]
          : [
              { label: "Reviews and approves plans and budgets", palIdx: 0 },
              { label: "Guides the leader when support is needed", palIdx: 1 },
              { label: "Monitors compliance with university policies", palIdx: 2 },
            ],
        rightItems: ar
          ? [
              { label: "يتدخل عند الضرورة لحل التعارضات", palIdx: 4 },
              { label: "يصادق على المخرجات النهائية", palIdx: 5 },
              { label: "يوثق الدروس المستفادة من كل مبادرة", palIdx: 6 },
            ]
          : [
              { label: "Intervenes when necessary to resolve conflicts", palIdx: 4 },
              { label: "Endorses final outputs", palIdx: 5 },
              { label: "Documents lessons learned from each initiative", palIdx: 6 },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "مصفوفة RACI — من يفعل ماذا؟" : "The RACI Matrix — Who Does What?",
      paragraphs: ar
        ? [
            "مصفوفة RACI هي الأداة العملية لتوزيع الأدوار. تحدد لكل مهمة: من المسؤول، من يُستشار، ومن يُبلَّغ بالنتيجة.",
          ]
        : [
            "The RACI matrix is the practical tool for distributing roles. It defines for each task: who is responsible, who is consulted, and who is informed.",
          ],
      visual: {
        kind: "matrix",
        headers: ar
          ? ["المهمة", "قائد المبادرة", "مشرف DSA"]
          : ["Task", "Initiative Leader", "DSA Supervisor"],
        rows: ar
          ? [
              ["وضع الخطة", "مسؤول", "مُستشار"],
              ["اعتماد الميزانية", "مُبلَّغ", "مسؤول"],
              ["تنفيذ الفعالية", "مسؤول", "مُبلَّغ"],
              ["توثيق المخرجات", "مسؤول", "مُبلَّغ"],
              ["حل التعارضات الكبرى", "مُستشار", "مسؤول"],
            ]
          : [
              ["Planning", "Responsible", "Consulted"],
              ["Budget Approval", "Informed", "Responsible"],
              ["Event Execution", "Responsible", "Informed"],
              ["Output Documentation", "Responsible", "Informed"],
              ["Major Conflict Resolution", "Consulted", "Responsible"],
            ],
      },
      note: ar
        ? "مصفوفة RACI ليست ثابتة للأبد — راجعها مع بداية كل مرحلة جديدة من المشروع."
        : "The RACI matrix is not fixed forever — review it at the beginning of each new project phase.",
    },
    {
      num: 5,
      title: ar ? "أنواع المسؤوليات" : "Types of Responsibilities",
      paragraphs: ar
        ? [
            "ليست كل المسؤوليات متساوية. فهم أنواعها يساعدك على بناء فريق متوازن حيث لا يتحمل شخص واحد العبء كله.",
          ]
        : [
            "Not all responsibilities are equal. Understanding their types helps you build a balanced team where no single person bears all the burden.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "⚙️", label: "تنفيذية", desc: "تنفيذ المهام الميدانية المباشرة", palIdx: 0 },
              { icon: "🧭", label: "قيادية", desc: "توجيه الفريق واتخاذ القرارات", palIdx: 1 },
              { icon: "📋", label: "رقابية", desc: "متابعة الجودة والالتزام بالمعايير", palIdx: 2 },
              { icon: "💬", label: "تنسيقية", desc: "الربط بين اللجان والأطراف المختلفة", palIdx: 3 },
              { icon: "📊", label: "تقريرية", desc: "توثيق التقدم ورفع التقارير", palIdx: 4 },
            ]
          : [
              { icon: "⚙️", label: "Operational", desc: "Direct field task execution", palIdx: 0 },
              { icon: "🧭", label: "Leadership", desc: "Team direction and decision-making", palIdx: 1 },
              { icon: "📋", label: "Supervisory", desc: "Quality monitoring and standards compliance", palIdx: 2 },
              { icon: "💬", label: "Coordination", desc: "Linking committees and different parties", palIdx: 3 },
              { icon: "📊", label: "Reporting", desc: "Progress documentation and reporting", palIdx: 4 },
            ],
      },
    },
    {
      num: 6,
      title: ar ? "توزيع الأدوار على اللجان" : "Distributing Roles Across Committees",
      paragraphs: ar
        ? [
            "كل لجنة لديها نطاق مسؤولية محدد. تداخل هذه النطاقات بلا تنسيق هو مصدر معظم التوترات داخل الفرق.",
            "القاعدة الذهبية: وضوح النطاق يساوي وضوح المساءلة.",
          ]
        : [
            "Each committee has a defined scope of responsibility. Overlapping these scopes without coordination is the source of most team tensions.",
            "The golden rule: clarity of scope equals clarity of accountability.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "لجنة العمليات", desc: "تنفيذ يوم الحدث وإدارة سير الفعالية الميداني" },
              { label: "لجنة اللوجستيات", desc: "توفير الموارد المادية والنقل والمستلزمات" },
              { label: "لجنة التسويق", desc: "الترويج وبناء الهوية البصرية والحملات الإعلامية" },
              { label: "لجنة التقنية", desc: "الصوت والإضاءة والبث والعروض التقديمية" },
              { label: "لجنة المالية", desc: "الميزانية والرعايات والتذاكر والإيرادات" },
            ]
          : [
              { label: "Operations Committee", desc: "Event day execution and on-ground flow management" },
              { label: "Logistics Committee", desc: "Physical resources, transportation, and supplies" },
              { label: "Marketing Committee", desc: "Promotion, visual identity, and media campaigns" },
              { label: "Technology Committee", desc: "Sound, lighting, streaming, and presentations" },
              { label: "Finance Committee", desc: "Budget, sponsorships, tickets, and revenues" },
            ],
      },
    },
    {
      num: 7,
      title: ar ? "أخطاء شائعة في توزيع الأدوار" : "Common Mistakes in Role Distribution",
      paragraphs: ar
        ? [
            "معظم الفرق تقع في نفس الأخطاء عند توزيع الأدوار. التعرف عليها مبكراً يوفر عليك الكثير من التوترات لاحقاً.",
          ]
        : [
            "Most teams make the same mistakes when distributing roles. Recognizing them early saves you a lot of tension later.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "❌ خطأ شائع" : "❌ Common Mistake",
        leftItems: ar
          ? [
              "تركيز كل القرارات عند شخص واحد",
              "عدم توثيق الأدوار رسمياً في بداية المشروع",
              "افتراض أن الجميع يفهم دوره بدون توضيح",
              "تغيير الأدوار في منتصف المشروع بلا إشعار",
            ]
          : [
              "Concentrating all decisions in one person",
              "Not formally documenting roles at project start",
              "Assuming everyone understands their role without clarification",
              "Changing roles mid-project without notice",
            ],
        rightTitle: ar ? "✅ الممارسة الصحيحة" : "✅ Correct Practice",
        rightItems: ar
          ? [
              "توزيع صلاحيات القرار حسب النطاق والخبرة",
              "توثيق الأدوار في وثيقة رسمية يوافق عليها الجميع",
              "عقد اجتماع تعريفي لشرح الأدوار بوضوح",
              "إعلان أي تغيير في الأدوار رسمياً وتوثيقه",
            ]
          : [
              "Distributing decision authority by scope and expertise",
              "Documenting roles in a formal document everyone approves",
              "Holding a kickoff meeting to explain roles clearly",
              "Formally announcing and documenting any role changes",
            ],
      },
    },
    {
      num: 8,
      title: ar ? "تطبيق الإطار: الخطوات العملية" : "Applying the Framework: Practical Steps",
      paragraphs: ar
        ? [
            "امتلاك إطار للأدوار ليس كافياً—المهم تطبيقه بالشكل الصحيح من اليوم الأول وعلى طول رحلة المشروع.",
          ]
        : [
            "Having a roles framework is not enough—what matters is applying it correctly from day one and throughout the project journey.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "احتماع التأسيس", desc: "ناقش مع فريقك الأدوار وتوقعات كل عضو قبل بدء العمل" },
              { label: "توثيق الأدوار", desc: "سجّل كل دور بوثيقة مشتركة ويوافق عليها المشرف" },
              { label: "مراجعة دورية", desc: "راجع توزيع الأدوار كل شهر أو عند انتهاء كل مرحلة" },
              { label: "تعديل عند الحاجة", desc: "لا تتردد في تعديل الأدوار عند تغير ظروف المشروع" },
            ]
          : [
              { label: "Founding Meeting", desc: "Discuss roles and each member's expectations with your team before work begins" },
              { label: "Document Roles", desc: "Record every role in a shared document approved by the supervisor" },
              { label: "Periodic Review", desc: "Review role distribution monthly or at the end of each phase" },
              { label: "Adjust When Needed", desc: "Don't hesitate to adjust roles when project circumstances change" },
            ],
      },
      note: ar
        ? "الإطار الجيد للأدوار يُراجَع ويُحدَّث—ليس وثيقة تُكتب مرة واحدة وتُنسى."
        : "A good roles framework is reviewed and updated—not a document written once and forgotten.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></svg>,
      title: ar ? "أدوار واضحة" : "Clear Roles",
      desc: ar ? "تعرّف على كيفية توزيع الأدوار بين القائد وأعضاء الفريق بدقة." : "Learn how roles are distributed precisely between the leader and team members.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M9 12h6M12 9v6" /></svg>,
      title: ar ? "مصفوفة RACI" : "RACI Matrix",
      desc: ar ? "أداة عملية لتحديد المسؤول والمُستشار والمُبلَّغ لكل مهمة." : "A practical tool to define who is responsible, consulted, and informed for each task.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
      title: ar ? "لجان منظمة" : "Organized Committees",
      desc: ar ? "كيف تعمل اللجان بنطاقات واضحة دون تداخل أو ازدواجية." : "How committees operate with clear scopes without overlap or duplication.",
    },
    {
      palIdx: 3,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
      title: ar ? "مساءلة فعّالة" : "Effective Accountability",
      desc: ar ? "ضمان أن كل قرار ونتيجة لها مسؤول واضح داخل الفريق." : "Ensuring every decision and outcome has a clear owner within the team.",
    },
  ];
}

export default function Chapter22() {
  return (
    <ChapterPage
      chapterNum={2}
      sectionId="2.2"
      badge="الفصل الثاني — Chapter 2"
      title="إطار الأدوار والمسؤوليات / Roles & Responsibilities"
      subtitle="كيف تُبنى هياكل الأدوار داخل فريق المبادرة لضمان الوضوح والمساءلة في كل مرحلة."
      chapterLabel="الفصل الثاني — أسس انسجام العمادة"
      backPath="/guidebook/chapter-2/roles-responsibilities"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-2/budget-setup", label: "2.1 الميزانية / Budget Setup" }}
      nextChapter={{ path: "/guidebook/chapter-2/communication-escalation", label: "2.3 التواصل / Communication" }}
    />
  );
}
