import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "ما الفرق بين الفرق الوظيفية ومتعددة الوظائف؟" : "What's the Difference Between Functional and Cross-Functional Teams?",
      paragraphs: ar
        ? [
            "اختيار هيكل الفريق المناسب أحد أهم القرارات التي يتخذها القائد. الهيكل الخاطئ يُعقّد التنفيذ ويرفع تكلفة التنسيق.",
            "هناك نموذجان رئيسيان: الفريق الوظيفي حيث يتخصص كل عضو في وظيفة محددة، والفريق متعدد الوظائف حيث يمتلك الأعضاء مهارات متنوعة.",
          ]
        : [
            "Choosing the right team structure is one of the most important decisions a leader makes. The wrong structure complicates execution and raises coordination costs.",
            "There are two main models: the functional team where each member specializes in a specific function, and the cross-functional team where members possess diverse skills.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "👥 الفريق الوظيفي" : "👥 Functional Team",
        leftItems: ar
          ? [
              "كل عضو متخصص في مجال واحد",
              "عمق خبرة عالٍ في كل وظيفة",
              "تنسيق أقل داخل اللجنة الواحدة",
              "يحتاج تنسيقاً أكبر بين اللجان",
              "مناسب للمشاريع طويلة الأمد",
            ]
          : [
              "Each member specialized in one area",
              "High depth of expertise in each function",
              "Less coordination within a single committee",
              "Requires more coordination between committees",
              "Suitable for long-term projects",
            ],
        rightTitle: ar ? "🔀 الفريق متعدد الوظائف" : "🔀 Cross-Functional Team",
        rightItems: ar
          ? [
              "كل عضو يمتلك مهارات متنوعة",
              "مرونة أعلى في توزيع المهام",
              "استجابة أسرع للمتغيرات",
              "يحتاج تنسيقاً داخلياً دقيقاً",
              "مناسب للمشاريع قصيرة الأمد والأحداث",
            ]
          : [
              "Each member possesses diverse skills",
              "Higher flexibility in task distribution",
              "Faster response to variables",
              "Requires precise internal coordination",
              "Suitable for short-term projects and events",
            ],
      },
    },
    {
      num: 2,
      title: ar ? "الفريق متعدد الوظائف — التعريف والمزايا" : "Cross-Functional Team — Definition and Advantages",
      paragraphs: ar
        ? [
            "الفريق متعدد الوظائف يجمع أفراداً من تخصصات مختلفة ليعملوا معاً على هدف مشترك. قوته في أن القرار لا يحتاج انتظار متخصص واحد.",
          ]
        : [
            "A cross-functional team brings together individuals from different specialties to work together toward a common goal. Its power is that decisions don't need to wait for one specialist.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "سرعة اتخاذ القرار", desc: "لا حاجة لانتظار موافقة متخصص واحد في كل خطوة", palIdx: 1 },
              { label: "تنوع وجهات النظر", desc: "التباين في الخلفيات يؤدي إلى حلول أكثر إبداعاً", palIdx: 1 },
              { label: "الاستجابة السريعة", desc: "الفريق يتكيف مع التغيرات المفاجئة بمرونة أعلى", palIdx: 1 },
              { label: "تقليل الاعتماد على شخص بعينه", desc: "إذا غاب عضو، يستطيع آخر تغطية دوره بسهولة", palIdx: 1 },
              { label: "تعلم مستمر", desc: "الأعضاء يكتسبون خبرات جديدة من زملائهم باستمرار", palIdx: 1 },
            ]
          : [
              { label: "Fast Decision-Making", desc: "No need to wait for one specialist's approval at every step", palIdx: 1 },
              { label: "Diverse Perspectives", desc: "Varied backgrounds lead to more creative solutions", palIdx: 1 },
              { label: "Rapid Response", desc: "The team adapts to sudden changes with higher flexibility", palIdx: 1 },
              { label: "Reduced Dependence on One Person", desc: "If a member is absent, another can easily cover their role", palIdx: 1 },
              { label: "Continuous Learning", desc: "Members continuously gain new expertise from colleagues", palIdx: 1 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "الفريق متعدد الوظائف — التحديات" : "Cross-Functional Team — Challenges",
      paragraphs: ar
        ? [
            "كل نموذج له تحدياته. فهم تحديات الفريق متعدد الوظائف يساعدك على الاستعداد لها مسبقاً.",
          ]
        : [
            "Every model has its challenges. Understanding cross-functional team challenges helps you prepare for them in advance.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "⚠️", label: "التنسيق المعقّد", desc: "تنوع الخلفيات قد يصعّب الاتفاق على الأسلوب الموحّد للعمل", palIdx: 4 },
              { icon: "⚠️", label: "تعارض الأولويات", desc: "كل عضو قد يجلب توقعات مختلفة من خلفيته التخصصية", palIdx: 4 },
              { icon: "⚠️", label: "ضبابية المسؤوليات", desc: "بدون توضيح دقيق للأدوار، قد تتداخل المهام وتضيع المساءلة", palIdx: 4 },
            ]
          : [
              { icon: "⚠️", label: "Complex Coordination", desc: "Diverse backgrounds may make it hard to agree on a unified work approach", palIdx: 4 },
              { icon: "⚠️", label: "Conflicting Priorities", desc: "Each member may bring different expectations from their specialty background", palIdx: 4 },
              { icon: "⚠️", label: "Blurred Responsibilities", desc: "Without precise role clarification, tasks may overlap and accountability may be lost", palIdx: 4 },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "الفريق الوظيفي — التعريف والمزايا" : "Functional Team — Definition and Advantages",
      paragraphs: ar
        ? [
            "في الفريق الوظيفي، يُنجز كل عضو المهام الخاصة بتخصصه. القوة تأتي من العمق—كل شخص هو الأفضل في مجاله.",
          ]
        : [
            "In a functional team, each member completes tasks specific to their specialty. The strength comes from depth—each person is the best in their field.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "خبرة عميقة ومتخصصة", desc: "كل عضو يركز كل طاقته على مجاله مما يرفع جودة المخرجات", palIdx: 0 },
              { label: "وضوح المسؤوليات", desc: "الحدود الوظيفية واضحة جداً مما يقلل التعارض", palIdx: 0 },
              { label: "كفاءة في المهام المتكررة", desc: "التخصص يجعل تنفيذ المهام المتكررة أسرع وأدق", palIdx: 0 },
              { label: "سهولة التقييم", desc: "أداء كل عضو يُقاس بمعيار واضح خاص بوظيفته", palIdx: 0 },
            ]
          : [
              { label: "Deep Specialized Expertise", desc: "Each member focuses all energy on their field, raising output quality", palIdx: 0 },
              { label: "Role Clarity", desc: "Functional boundaries are very clear, reducing conflict", palIdx: 0 },
              { label: "Efficiency in Repetitive Tasks", desc: "Specialization makes repetitive task execution faster and more precise", palIdx: 0 },
              { label: "Easy Evaluation", desc: "Each member's performance is measured by a clear standard specific to their function", palIdx: 0 },
            ],
      },
    },
    {
      num: 5,
      title: ar ? "متى تختار أي نموذج؟" : "When to Choose Which Model?",
      paragraphs: ar
        ? [
            "لا يوجد نموذج مثالي في جميع الحالات. الاختيار الصحيح يعتمد على طبيعة المبادرة وحجمها ومدتها.",
          ]
        : [
            "There is no perfect model in all cases. The right choice depends on the initiative's nature, size, and duration.",
          ],
      visual: {
        kind: "matrix",
        headers: ar
          ? ["العامل", "الوظيفي أفضل", "متعدد الوظائف أفضل"]
          : ["Factor", "Functional Better", "Cross-Functional Better"],
        rows: ar
          ? [
              ["مدة المشروع", "طويلة المدى (+6 أشهر)", "قصيرة (أسابيع أو أشهر)"],
              ["حجم الفريق", "فريق كبير (12+)", "فريق متوسط (6-12)"],
              ["طبيعة المهام", "متخصصة ومتكررة", "متنوعة ومتغيرة"],
              ["معدل التغيير", "بيئة مستقرة", "بيئة متغيرة وسريعة"],
              ["متطلبات الإبداع", "منخفضة", "عالية"],
            ]
          : [
              ["Project Duration", "Long-term (6+ months)", "Short (weeks or months)"],
              ["Team Size", "Large team (12+)", "Medium team (6-12)"],
              ["Task Nature", "Specialized and repetitive", "Diverse and changing"],
              ["Rate of Change", "Stable environment", "Variable and fast environment"],
              ["Innovation Requirements", "Low", "High"],
            ],
      },
    },
    {
      num: 6,
      title: ar ? "النموذج الهجين — الأفضل للمبادرات الطلابية" : "The Hybrid Model — Best for Student Initiatives",
      paragraphs: ar
        ? [
            "معظم المبادرات الطلابية في KFUPM تستفيد من النموذج الهجين الذي يجمع قوة التخصص مع مرونة تعدد الوظائف.",
            "القائد الذكي لا يختار أحد النموذجين فقط—بل يأخذ أفضل ما فيهما ويطبقه حسب احتياج كل مرحلة.",
          ]
        : [
            "Most KFUPM student initiatives benefit from the hybrid model that combines the power of specialization with cross-functional flexibility.",
            "A smart leader doesn't choose only one model—they take the best of both and apply it based on each phase's needs.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "🏛️", label: "اللجان المتخصصة", desc: "هيكل وظيفي واضح لكل لجنة", palIdx: 0 },
              { icon: "🔀", label: "التعاون المتقاطع", desc: "الأعضاء يتعاونون بين اللجان عند الحاجة", palIdx: 1 },
              { icon: "⚡", label: "القيادة المتكيفة", desc: "القائد يعدّل التوازن حسب متطلبات كل مرحلة", palIdx: 2 },
            ]
          : [
              { icon: "🏛️", label: "Specialized Committees", desc: "Clear functional structure for each committee", palIdx: 0 },
              { icon: "🔀", label: "Cross-Collaboration", desc: "Members collaborate across committees when needed", palIdx: 1 },
              { icon: "⚡", label: "Adaptive Leadership", desc: "Leader adjusts balance based on each phase's requirements", palIdx: 2 },
            ],
      },
      note: ar
        ? "الفريق الجيد ليس من اختار النموذج الصحيح فقط—بل من يعدّل نموذجه عندما تتغير الظروف."
        : "A good team is not just one that chose the right model—but one that adjusts its model when circumstances change.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="7" width="9" height="14" rx="1" /><rect x="13" y="3" width="9" height="18" rx="1" /></svg>,
      title: ar ? "الفريق الوظيفي" : "Functional Team",
      desc: ar ? "التخصص العميق وكفاءة تنفيذ المهام المتكررة بدقة عالية." : "Deep specialization and high-precision repetitive task execution.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="8" cy="12" r="4" /><circle cx="16" cy="12" r="4" /></svg>,
      title: ar ? "الفريق متعدد الوظائف" : "Cross-Functional Team",
      desc: ar ? "المرونة والتكيف السريع مع متطلبات المبادرات الديناميكية." : "Flexibility and rapid adaptation to dynamic initiative requirements.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>,
      title: ar ? "النموذج الهجين" : "Hybrid Model",
      desc: ar ? "الجمع الذكي بين قوة التخصص ومرونة التعدد الوظيفي." : "Smart combination of specialization strength and cross-functional flexibility.",
    },
    {
      palIdx: 3,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 19v-6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2zm0 0V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v10m-6 0a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2m0 0V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z" /></svg>,
      title: ar ? "معايير الاختيار" : "Selection Criteria",
      desc: ar ? "متى تختار كل نموذج بناءً على طبيعة المشروع ومدته وحجمه." : "When to choose each model based on project nature, duration, and size.",
    },
  ];
}

export default function Chapter32() {
  return (
    <ChapterPage
      chapterNum={3}
      sectionId="3.2"
      badge="الفصل الثالث — Chapter 3"
      title="الفرق متعددة الوظائف والوظيفية / Cross-Functional & Functional Teams"
      subtitle="فهم الفرق بين نماذج هيكلة الفريق واختيار الأنسب لطبيعة المبادرة وسياقها."
      chapterLabel="الفصل الثالث — هيكل الفريق"
      backPath="/guidebook/chapter-3/cross-functional-teams"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-3/vision-to-functions", label: "3.1 الرؤية / Vision to Functions" }}
      nextChapter={{ path: "/guidebook/chapter-3/motivated-leader", label: "3.3 القائد / Motivated Leader" }}
    />
  );
}
