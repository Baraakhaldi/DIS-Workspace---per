import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "تطوير القيادة — لماذا هو ضروري؟" : "Leadership Development — Why Is It Essential?",
      paragraphs: ar
        ? [
            "تطوير القيادة يركز على كيف يمكن للقائد أن ينمو مع الوقت، لا فقط كيف يدير اللحظة الحالية.",
            "القائد الذي يتوقف عن النمو يصبح عائقاً أمام فريقه في مشاريع المستقبل.",
          ]
        : [
            "Leadership development focuses on how a leader can grow over time, not just how they manage the current moment.",
            "A leader who stops growing becomes an obstacle for their team in future projects.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "🌱", label: "التعلم المستمر", desc: "القائد الجيد يظل في حالة تعلم دائمة", palIdx: 0 },
              { icon: "🤲", label: "تعليم الآخرين", desc: "المعرفة لا تُكنَز — تنتقل للفريق", palIdx: 1 },
              { icon: "🔄", label: "نموذج ADKAR", desc: "إطار عملي لإدارة التغيير بنجاح", palIdx: 2 },
            ]
          : [
              { icon: "🌱", label: "Continuous Learning", desc: "A good leader stays in a constant state of learning", palIdx: 0 },
              { icon: "🤲", label: "Teaching Others", desc: "Knowledge is not hoarded — it flows to the team", palIdx: 1 },
              { icon: "🔄", label: "ADKAR Model", desc: "A practical framework for successfully managing change", palIdx: 2 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "التعلم المستمر — ركيزة القائد المتطور" : "Continuous Learning — Pillar of the Developed Leader",
      paragraphs: ar
        ? [
            "القائد المتطور يحتاج إلى أن يظل في حالة تعلم مستمرة. التعلم المستمر يجعل القائد أكثر مرونة وأقدر على التعامل مع المواقف الجديدة بثقة ووعي.",
          ]
        : [
            "A developed leader needs to remain in a state of continuous learning. Continuous learning makes the leader more flexible and more capable of handling new situations with confidence and awareness.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "التأمل في التجارب السابقة", desc: "ماذا تعلمت من آخر مبادرة؟ ما الذي ستغيره؟", palIdx: 0 },
              { label: "طلب التغذية الراجعة", desc: "اطلب من فريقك ومشرفك ملاحظاتهم الصادقة", palIdx: 1 },
              { label: "القراءة والاطلاع", desc: "المعرفة في إدارة المشاريع والقيادة متاحة ومجانية", palIdx: 2 },
              { label: "التعلم من الزملاء", desc: "قادة المبادرات الأخرى مصدر ثري للدروس العملية", palIdx: 3 },
            ]
          : [
              { label: "Reflect on Past Experiences", desc: "What did you learn from the last initiative? What would you change?", palIdx: 0 },
              { label: "Request Feedback", desc: "Ask your team and supervisor for their honest observations", palIdx: 1 },
              { label: "Reading and Learning", desc: "Knowledge in project management and leadership is available and free", palIdx: 2 },
              { label: "Learn from Peers", desc: "Leaders of other initiatives are a rich source of practical lessons", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "تعليم الآخرين — القيادة المُضاعَفة" : "Teaching Others — Multiplied Leadership",
      paragraphs: ar
        ? [
            "من صفات القائد الجيد أنه لا يحتفظ بالمعرفة لنفسه، بل ينقلها للآخرين.",
            "هذا النوع من القيادة يساعد على استدامة العمل — الفريق لا يعتمد على شخص واحد في المعرفة أو التنفيذ.",
          ]
        : [
            "A good leader's quality is that they don't keep knowledge to themselves, but transfer it to others.",
            "This type of leadership helps sustain the work — the team doesn't depend on one person for knowledge or execution.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "🏰 القائد الصومعة" : "🏰 The Silo Leader",
        leftItems: ar
          ? [
              "يحتفظ بالمعرفة لنفسه",
              "الفريق يعتمد عليه في كل شيء",
              "عند غيابه يتعطل العمل",
              "لا نمو في مهارات الأعضاء",
            ]
          : [
              "Keeps knowledge to themselves",
              "Team depends on them for everything",
              "Work stops when they're absent",
              "No growth in members' skills",
            ],
        rightTitle: ar ? "🌳 القائد الموجّه" : "🌳 The Mentoring Leader",
        rightItems: ar
          ? [
              "يُشارك المعرفة بفاعلية",
              "الفريق يعمل باستقلالية ومسؤولية",
              "العمل مستمر حتى عند غياب القائد",
              "كل عضو ينمو ليكون قائداً بدوره",
            ]
          : [
              "Shares knowledge effectively",
              "Team works with independence and responsibility",
              "Work continues even when leader is absent",
              "Each member grows to become a leader in turn",
            ],
      },
    },
    {
      num: 4,
      title: ar ? "نموذج ADKAR — فهم التغيير" : "ADKAR Model — Understanding Change",
      paragraphs: ar
        ? [
            "نموذج ADKAR أداة عملية تساعد على فهم التغيير بطريقة منظمة. يُستخدم عندما نريد أن نفهم كيف ينتقل الفريق أو الأفراد من مجرد معرفة التغيير إلى تطبيقه واستمراره.",
          ]
        : [
            "The ADKAR model is a practical tool that helps understand change in an organized way. It is used when we want to understand how the team or individuals transition from merely knowing about change to applying it and sustaining it.",
          ],
      visual: {
        kind: "adkar",
        steps: ar
          ? [
              { letter: "A", word: "الوعي — Awareness", desc: "يجب أن يفهم الشخص لماذا يحتاج إلى التغيير أصلاً. يبدأ القائد بتوضيح السبب والهدف." },
              { letter: "D", word: "الرغبة — Desire", desc: "أن يكون لدى الشخص استعداد داخلي للمشاركة في التغيير. دور القائد: ربط التغيير بالفائدة الشخصية." },
              { letter: "K", word: "المعرفة — Knowledge", desc: "أن يعرف الشخص ماذا يجب أن يفعل وكيف يفعله. القائد يشرح الإجراءات والمهام بوضوح." },
              { letter: "A", word: "القدرة — Ability", desc: "أن يتمكن الشخص من تطبيق ما تعلمه. يحتاج الدعم والتوجيه لتحويل المعرفة إلى ممارسة." },
              { letter: "R", word: "التعزيز — Reinforcement", desc: "ضمان استمرار التغيير وعدم الرجوع للوضع السابق. التعزيز يجعل التغيير ثابتاً ومستمراً." },
            ]
          : [
              { letter: "A", word: "Awareness", desc: "The person must understand why they need the change in the first place. The leader starts by clarifying the reason and goal." },
              { letter: "D", word: "Desire", desc: "The person has an internal willingness to participate in change. Leader's role: link the change to personal benefit." },
              { letter: "K", word: "Knowledge", desc: "The person knows what to do and how to do it. The leader explains procedures and tasks clearly." },
              { letter: "A", word: "Ability", desc: "The person can apply what they've learned. They need support and guidance to turn knowledge into actual practice." },
              { letter: "R", word: "Reinforcement", desc: "Ensuring change continues and doesn't revert to the old state. Reinforcement makes change permanent and sustainable." },
            ],
      },
    },
    {
      num: 5,
      title: ar ? "تطبيق ADKAR في مبادرتك" : "Applying ADKAR in Your Initiative",
      paragraphs: ar
        ? [
            "نموذج ADKAR لا يُستخدم فقط للتغييرات الكبيرة—بل لأي تعديل في أسلوب عمل الفريق أو آليات تنفيذه.",
            "القائد الذي يطبق ADKAR بوعي يجعل التغيير جزءاً طبيعياً من ثقافة الفريق لا مصدراً للمقاومة.",
          ]
        : [
            "The ADKAR model isn't just used for major changes—but for any adjustment to the team's work style or execution methods.",
            "A leader who consciously applies ADKAR makes change a natural part of team culture rather than a source of resistance.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "📋", label: "عند إدخال نظام تتبع جديد", desc: "وضّح لفريقك لماذا (A) وكيف يفيدهم (D) وكيف يستخدمونه (K) وادعمهم (A) وانتبه للتطبيق المستمر (R)", palIdx: 0 },
              { icon: "👥", label: "عند إضافة عضو جديد للفريق", desc: "قدّم السياق (A) اربطه بالهدف (D) أعطه التدريب (K) اعطه مهاماً ببطء (A) ودعّمه بالتغذية الراجعة (R)", palIdx: 1 },
              { icon: "🔄", label: "عند تغيير أسلوب التواصل", desc: "كل تغيير في سير العمل يحتاج المرور عبر الخمس مراحل لضمان التبني الكامل", palIdx: 2 },
            ]
          : [
              { icon: "📋", label: "When introducing a new tracking system", desc: "Explain to your team why (A) and how it benefits them (D) and how to use it (K) then support them (A) and watch for continuous application (R)", palIdx: 0 },
              { icon: "👥", label: "When adding a new team member", desc: "Provide context (A) link them to the goal (D) give training (K) assign tasks gradually (A) and reinforce with feedback (R)", palIdx: 1 },
              { icon: "🔄", label: "When changing communication style", desc: "Every change in workflow needs to pass through all five stages to ensure complete adoption", palIdx: 2 },
            ],
      },
      note: ar
        ? "التغيير الذي لا يُعزَّز يتراجع. النموذج يُذكّرك دائماً أن المرحلة الأخيرة (R) هي الأهم لضمان الاستدامة."
        : "Change that is not reinforced regresses. The model always reminds you that the last stage (R) is the most important for ensuring sustainability.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
      title: ar ? "التعلم المستمر" : "Continuous Learning",
      desc: ar ? "كيف يظل القائد في حالة نمو مستمر طوال رحلة المشروع." : "How the leader stays in a state of continuous growth throughout the project journey.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></svg>,
      title: ar ? "تعليم الفريق" : "Teaching the Team",
      desc: ar ? "قيادة تُوزّع المعرفة وتبني قادة داخل الفريق." : "Leadership that distributes knowledge and builds leaders within the team.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="17 1 21 5 17 9" /><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3" /></svg>,
      title: ar ? "نموذج ADKAR" : "ADKAR Model",
      desc: ar ? "إطار الخمس مراحل لإدارة التغيير وضمان استدامته داخل الفريق." : "The five-stage framework for managing change and ensuring its sustainability within the team.",
    },
  ];
}

export default function Chapter44() {
  return (
    <ChapterPage
      chapterNum={4}
      sectionId="4.4"
      badge="الفصل الرابع — Chapter 4"
      title="تطوير القيادة / Leadership Development"
      subtitle="كيف يتطور القائد مع الوقت من خلال التعلم المستمر وتعليم الآخرين وتطبيق نموذج ADKAR للتغيير."
      chapterLabel="الفصل الرابع — مقدمة في إدارة المشاريع"
      backPath="/guidebook/chapter-4/leadership-development"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-4/workflow-breakdown", label: "4.3 تفصيل المهام / Workflow Breakdown" }}
      nextChapter={{ path: "/guidebook/chapter-5/leaders-managers", label: "5.1 القادة والمدراء / Leaders & Managers" }}
    />
  );
}
