import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "ما هي دورة حياة المشروع؟" : "What Is the Project Lifecycle?",
      paragraphs: ar
        ? [
            "دورة حياة المشروع هي المراحل المنظمة التي يمر بها أي مشروع من فكرته الأولى حتى إغلاقه الرسمي.",
            "فهم هذه الدورة يمنع المفاجآت ويضمن أن الفريق يعمل بنفس التوقعات في كل مرحلة.",
          ]
        : [
            "The project lifecycle is the organized phases any project passes through from its initial idea to formal closure.",
            "Understanding this cycle prevents surprises and ensures the team works with the same expectations at each phase.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "البدء والتأسيس", desc: "تحديد الفكرة، الهدف، النطاق، والفريق الأساسي" },
              { label: "التخطيط", desc: "وضع الخطة التفصيلية، الميزانية، والجدول الزمني" },
              { label: "التنفيذ", desc: "تحويل الخطة إلى عمل فعلي من قِبَل الفريق" },
              { label: "الرقابة والمتابعة", desc: "قياس التقدم ومقارنته بالخطة وإجراء التعديلات" },
              { label: "الإغلاق", desc: "توثيق المخرجات والدروس المستفادة وإعلان نهاية المشروع" },
            ]
          : [
              { label: "Initiation", desc: "Defining the idea, goal, scope, and core team" },
              { label: "Planning", desc: "Creating the detailed plan, budget, and timeline" },
              { label: "Execution", desc: "Turning the plan into actual work by the team" },
              { label: "Monitoring & Control", desc: "Measuring progress against the plan and making adjustments" },
              { label: "Closure", desc: "Documenting outputs and lessons learned and declaring project end" },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "مرحلة البدء والتأسيس" : "Initiation Phase",
      paragraphs: ar
        ? [
            "المشروع الجيد يبدأ بأسئلة لا بإجابات. في هذه المرحلة، الهدف ليس التنفيذ—بل التأكد أن الفكرة تستحق التنفيذ.",
          ]
        : [
            "A good project starts with questions, not answers. In this phase, the goal is not execution—but ensuring the idea deserves execution.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "❓", label: "لماذا هذه المبادرة؟", desc: "الحاجة الحقيقية التي تعالجها", palIdx: 0 },
              { icon: "🎯", label: "ما هو الهدف؟", desc: "النتيجة المتوقعة قابلة للقياس", palIdx: 1 },
              { icon: "👥", label: "من المستفيدون؟", desc: "الفئة التي تخدمها المبادرة", palIdx: 2 },
              { icon: "💰", label: "ما الموارد المطلوبة؟", desc: "تقدير أولي للإمكانيات والتكاليف", palIdx: 3 },
            ]
          : [
              { icon: "❓", label: "Why this initiative?", desc: "The real need being addressed", palIdx: 0 },
              { icon: "🎯", label: "What is the goal?", desc: "The expected, measurable outcome", palIdx: 1 },
              { icon: "👥", label: "Who are the beneficiaries?", desc: "The group the initiative serves", palIdx: 2 },
              { icon: "💰", label: "What resources are needed?", desc: "Initial estimate of capabilities and costs", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "مرحلة التخطيط — بناء خريطة الطريق" : "Planning Phase — Building the Roadmap",
      paragraphs: ar
        ? [
            "التخطيط هو الاستثمار الأذكى في المشروع. كل ساعة تقضيها في التخطيط توفر عليك أربع ساعات في مرحلة التنفيذ.",
          ]
        : [
            "Planning is the smartest investment in the project. Every hour spent planning saves four hours in the execution phase.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "الجدول الزمني التفصيلي", desc: "معالم رئيسية ومواعيد نهائية واضحة لكل مهمة", palIdx: 0 },
              { label: "توزيع المهام والأدوار", desc: "من يفعل ماذا وبأي موارد ومتى", palIdx: 1 },
              { label: "الميزانية التفصيلية", desc: "كل بند بتكلفة محددة ومبررة", palIdx: 2 },
              { label: "خطة التواصل", desc: "كيف يتواصل الفريق داخلياً ومع الجهات الخارجية", palIdx: 3 },
              { label: "خطة إدارة المخاطر", desc: "أكثر المخاطر احتمالاً وكيفية التعامل معها", palIdx: 4 },
            ]
          : [
              { label: "Detailed Timeline", desc: "Clear key milestones and deadlines for each task", palIdx: 0 },
              { label: "Task & Role Distribution", desc: "Who does what, with what resources, and when", palIdx: 1 },
              { label: "Detailed Budget", desc: "Each item with a specific, justified cost", palIdx: 2 },
              { label: "Communication Plan", desc: "How the team communicates internally and with external parties", palIdx: 3 },
              { label: "Risk Management Plan", desc: "Most likely risks and how to handle them", palIdx: 4 },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "مرحلتا التنفيذ والرقابة" : "Execution and Monitoring Phases",
      paragraphs: ar
        ? [
            "هاتان المرحلتان يسيران جنباً إلى جنب في أي مشروع ناجح. التنفيذ يُشغّل الخطة، والرقابة تضمن بقاءها على المسار الصحيح.",
          ]
        : [
            "These two phases run side by side in any successful project. Execution runs the plan, and monitoring ensures it stays on track.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "⚙️ التنفيذ" : "⚙️ Execution",
        leftItems: ar
          ? [
              "إنجاز المهام وفق الخطة",
              "إدارة فريق العمل يومياً",
              "التعامل مع التغييرات الفورية",
              "التنسيق بين اللجان",
            ]
          : [
              "Completing tasks according to plan",
              "Managing the work team daily",
              "Handling immediate changes",
              "Coordinating between committees",
            ],
        rightTitle: ar ? "📊 الرقابة" : "📊 Monitoring",
        rightItems: ar
          ? [
              "قياس التقدم مقابل الخطة",
              "رصد الانحرافات المبكرة",
              "اتخاذ إجراءات تصحيحية",
              "رفع التقارير للمشرف",
            ]
          : [
              "Measuring progress against the plan",
              "Detecting early deviations",
              "Taking corrective actions",
              "Reporting to the supervisor",
            ],
      },
    },
    {
      num: 5,
      title: ar ? "مرحلة الإغلاق — الانتهاء بشكل صحيح" : "Closure Phase — Ending Correctly",
      paragraphs: ar
        ? [
            "مرحلة الإغلاق لا تعني مجرد انتهاء الحدث. هي الفرصة لتوثيق ما تعلمته وترك إرث لمن يأتي بعدك.",
            "المشاريع التي تُغلق بشكل صحيح تُنجز فريقاً قادراً على التحسين المستمر في المبادرات القادمة.",
          ]
        : [
            "The closure phase doesn't just mean the event is over. It's the opportunity to document what you learned and leave a legacy for those who come after.",
            "Projects closed correctly create a team capable of continuous improvement in future initiatives.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "تسليم المخرجات النهائية", desc: "تأكيد أن جميع التسليمات المتفق عليها قد اكتملت" },
              { label: "اجتماع الاستعراض النهائي", desc: "ماذا نجح؟ ماذا فشل؟ وماذا يجب تغييره في المرة القادمة؟" },
              { label: "توثيق الدروس المستفادة", desc: "وثيقة مكتوبة تُوجَّه لفريق المبادرة القادمة" },
              { label: "تقرير الإغلاق للمشرف DSA", desc: "ملخص رسمي بالنتائج والإنجازات والتوصيات" },
            ]
          : [
              { label: "Final Deliverables Submission", desc: "Confirming all agreed-upon deliverables are complete" },
              { label: "Final Review Meeting", desc: "What worked? What failed? And what should change next time?" },
              { label: "Documenting Lessons Learned", desc: "A written document directed to the next initiative's team" },
              { label: "Closure Report to DSA Supervisor", desc: "Official summary of results, achievements, and recommendations" },
            ],
      },
      note: ar
        ? "الفريق الذي يُغلق مشاريعه بشكل صحيح هو الفريق الذي يتعلم ويتطور مع كل مبادرة."
        : "The team that closes its projects correctly is the team that learns and develops with every initiative.",
    },
    {
      num: 6,
      title: ar ? "بوابات المشروع — نقاط التحقق الرسمية" : "Project Gates — Formal Checkpoint Points",
      paragraphs: ar
        ? [
            "بوابات المشروع هي نقاط تحقق رسمية مُدمجة بين مراحل دورة الحياة. عند كل بوابة، يتوقف الفريق ليُقيّم: هل نحن جاهزون للانتقال للمرحلة التالية؟",
            "البوابات تمنع المشاريع من التقدم على أساس الزخم وحده—وتضمن أن كل مرحلة مكتملة بشكل حقيقي قبل الانتقال.",
          ]
        : [
            "Project gates are formal checkpoints embedded between lifecycle phases. At each gate, the team pauses to assess: are we ready to move to the next phase?",
            "Gates prevent projects from advancing on momentum alone—ensuring each phase is genuinely complete before transition.",
          ],
      visual: {
        kind: "matrix",
        headers: ar
          ? ["البوابة", "السؤال الرئيسي", "نتيجة الاجتياز"]
          : ["Gate", "Key Question", "Pass Result"],
        rows: ar
          ? [
              ["بوابة البدء", "هل الفكرة مبررة وقابلة للتنفيذ؟", "إذن البدء في التخطيط"],
              ["بوابة التخطيط", "هل الخطة شاملة وواقعية؟", "إذن البدء في التنفيذ"],
              ["بوابة الإطلاق", "هل الفريق والموارد جاهزة؟", "إطلاق التنفيذ رسمياً"],
              ["بوابة المراجعة", "هل المشروع على المسار؟", "الاستمرار أو التصحيح"],
              ["بوابة الإغلاق", "هل المخرجات مكتملة ومقبولة؟", "إغلاق المشروع رسمياً"],
            ]
          : [
              ["Initiation Gate", "Is the idea justified and feasible?", "Permission to begin planning"],
              ["Planning Gate", "Is the plan comprehensive and realistic?", "Permission to begin execution"],
              ["Launch Gate", "Are the team and resources ready?", "Formal execution launch"],
              ["Review Gate", "Is the project on track?", "Continue or correct"],
              ["Closure Gate", "Are deliverables complete and accepted?", "Formal project closure"],
            ],
      },
    },
    {
      num: 7,
      title: ar ? "نقاط اتخاذ القرار — أين تتحدد مسارات المشروع؟" : "Decision Points — Where Project Paths Are Determined",
      paragraphs: ar
        ? [
            "نقاط اتخاذ القرار هي اللحظات الحرجة خلال تنفيذ المشروع التي تتطلب اختياراً واعياً بين مسارات مختلفة. هذه اللحظات لا يجب أن تُترك للصدفة.",
            "قائد المبادرة الذي يُعرّف نقاط القرار مسبقاً يُقلل من الارتباك ويُسرّع من الاستجابة عند الأزمات.",
          ]
        : [
            "Decision points are the critical moments during project execution that require a conscious choice between different paths. These moments must not be left to chance.",
            "An initiative leader who defines decision points in advance reduces confusion and accelerates response during crises.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "قرار الاستمرار أو التوقف", desc: "عندما تتراكم العقبات: هل نتابع أم نعيد التخطيط؟", palIdx: 0 },
              { label: "قرار تعديل النطاق", desc: "عند نقص الموارد: ما الذي يمكن حذفه دون الإضرار بالهدف؟", palIdx: 1 },
              { label: "قرار التصعيد", desc: "ما المشكلات التي تستدعي الرفع للمشرف DSA فوراً؟", palIdx: 2 },
              { label: "قرار استبدال أعضاء الفريق", desc: "متى يكون التغيير في الفريق ضرورة لا خياراً؟", palIdx: 3 },
              { label: "قرار الموعد النهائي البديل", desc: "كيف تتعامل إذا تأخر تسليم رئيسي وأثّر على جدول المشروع؟", palIdx: 4 },
            ]
          : [
              { label: "Continue or Stop Decision", desc: "When obstacles pile up: do we proceed or re-plan?", palIdx: 0 },
              { label: "Scope Adjustment Decision", desc: "When resources fall short: what can be removed without harming the goal?", palIdx: 1 },
              { label: "Escalation Decision", desc: "Which problems demand immediate referral to the DSA supervisor?", palIdx: 2 },
              { label: "Team Member Replacement Decision", desc: "When is changing the team a necessity, not a choice?", palIdx: 3 },
              { label: "Alternative Deadline Decision", desc: "How do you respond when a key delivery is delayed and impacts the project schedule?", palIdx: 4 },
            ],
      },
      note: ar
        ? "الفريق الذي يُحدد نقاط قراره مسبقاً لا يتفاجأ—بل يستجيب بثقة عند الأزمة."
        : "The team that defines its decision points in advance is never caught off guard—it responds with confidence when crises arise.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12C2 6.48 6.48 2 12 2s10 4.48 10 10-4.48 10-10 10S2 17.52 2 12z" /><path d="M12 8v4l3 3" /></svg>,
      title: ar ? "دورة الحياة الكاملة" : "Complete Lifecycle",
      desc: ar ? "الخمس مراحل التي تمر بها أي مبادرة من الفكرة إلى الإغلاق." : "The five phases any initiative passes through from idea to closure.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M8 2v4M16 2v4M3 10h18" /></svg>,
      title: ar ? "التخطيط المنظّم" : "Organized Planning",
      desc: ar ? "كيف تبني خطة مشروع شاملة تغطي الوقت والموارد والمخاطر." : "How to build a comprehensive project plan covering time, resources, and risks.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
      title: ar ? "الرقابة الفعّالة" : "Effective Monitoring",
      desc: ar ? "قياس التقدم ورصد الانحرافات والتصحيح في الوقت المناسب." : "Measuring progress, detecting deviations, and correcting in time.",
    },
  ];
}

export default function Chapter41() {
  return (
    <ChapterPage
      chapterNum={4}
      sectionId="4.1"
      badge="الفصل الرابع — Chapter 4"
      title="دورة حياة المشروع / Project Lifecycle"
      subtitle="فهم المراحل الخمس التي تمر بها كل مبادرة وكيف تنقل فريقك بسلاسة من مرحلة إلى أخرى."
      chapterLabel="الفصل الرابع — مقدمة في إدارة المشاريع"
      backPath="/guidebook/chapter-4/project-lifecycle"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-3/motivated-leader", label: "3.3 القائد / Motivated Leader" }}
      nextChapter={{ path: "/guidebook/chapter-4/deanship-workflow", label: "4.2 سير العمادة / Deanship Workflow" }}
    />
  );
}
