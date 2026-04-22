import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "العمل تحت إشراف العمادة — ما الذي يعنيه ذلك؟" : "Working Under Deanship Supervision — What Does That Mean?",
      paragraphs: ar
        ? [
            "كل مبادرة طلابية في KFUPM تعمل ضمن منظومة تشرف عليها عمادة شؤون الطلاب. هذا الإشراف ليس عائقاً—بل هو الذي يمنح المبادرة الشرعية والدعم.",
            "فهم طبيعة العلاقة مع العمادة ومتطلباتها يجعل سير العمل أكثر سلاسة وأقل توتراً.",
          ]
        : [
            "Every student initiative at KFUPM operates within a system supervised by the Deanship of Student Affairs. This supervision is not an obstacle—it's what gives the initiative legitimacy and support.",
            "Understanding the nature of the relationship with the deanship and its requirements makes workflow smoother and less tense.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "✅", label: "الاعتماد الرسمي", desc: "كل مبادرة تحتاج موافقة رسمية قبل انطلاق التنفيذ", palIdx: 1 },
              { icon: "📋", label: "متابعة دورية", desc: "تقارير منتظمة للمشرف توضح التقدم والتحديات", palIdx: 1 },
              { icon: "🤝", label: "دعم ومساندة", desc: "العمادة ليست رقيبة فقط—بل شريكة في نجاح المبادرة", palIdx: 1 },
            ]
          : [
              { icon: "✅", label: "Formal Approval", desc: "Every initiative needs official approval before execution begins", palIdx: 1 },
              { icon: "📋", label: "Periodic Follow-up", desc: "Regular reports to the supervisor showing progress and challenges", palIdx: 1 },
              { icon: "🤝", label: "Support and Assistance", desc: "The deanship is not just an overseer—it's a partner in the initiative's success", palIdx: 1 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "مبدأ الشفافية الكاملة مع المشرف" : "Complete Transparency with the Supervisor Principle",
      paragraphs: ar
        ? [
            "العلاقة الأقوى مع مشرف DSA تُبنى على الشفافية التامة—ليس فقط مشاركة الانتصارات، بل أيضاً الإفصاح عن التحديات والمخاوف في وقتها.",
            "الفريق الذي يُخفي المشكلات يُفاجأ بأزمات. الفريق الذي يُعلن المشكلات مبكراً يحصل على الدعم.",
          ]
        : [
            "The strongest relationship with the DSA supervisor is built on complete transparency—not just sharing victories, but also disclosing challenges and concerns in time.",
            "The team that hides problems is surprised by crises. The team that announces problems early gets support.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "❌ ما يجب تجنبه" : "❌ What to Avoid",
        leftItems: ar
          ? [
              "إخفاء المشكلات حتى تتفاقم",
              "تقديم تقارير مثالية غير واقعية",
              "التواصل فقط عند طلب الموافقات",
              "مفاجأة المشرف بأخبار سيئة متأخرة",
            ]
          : [
              "Hiding problems until they escalate",
              "Presenting unrealistic perfect reports",
              "Communicating only when requesting approvals",
              "Surprising the supervisor with late bad news",
            ],
        rightTitle: ar ? "✅ الممارسة الصحيحة" : "✅ Correct Practice",
        rightItems: ar
          ? [
              "إبلاغ المشرف بالتحديات فور ظهورها",
              "تقارير واقعية تعكس الحالة الحقيقية",
              "تواصل منتظم حتى عندما لا توجد أخبار",
              "طلب الدعم مبكراً قبل تفاقم المشكلة",
            ]
          : [
              "Informing the supervisor of challenges as soon as they appear",
              "Realistic reports reflecting the true situation",
              "Regular communication even when there is no news",
              "Requesting support early before the problem escalates",
            ],
      },
    },
    {
      num: 3,
      title: ar ? "ما تحتاجه العمادة من قائد المبادرة" : "What the Deanship Needs from the Initiative Leader",
      paragraphs: ar
        ? [
            "القائد الذي يفهم توقعات العمادة يُحسن تقديم مبادرته وينال دعماً أكبر. ليس الأمر تعقيداً—العمادة تحتاج ثلاثة أشياء رئيسية.",
          ]
        : [
            "The leader who understands the deanship's expectations presents their initiative better and gains more support. It's not complicated—the deanship needs three main things.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "📁", label: "وثائق منظمة", desc: "خطة واضحة، ميزانية مفصلة، وتقارير منتظمة", palIdx: 0 },
              { icon: "⏱️", label: "التزام بالمواعيد", desc: "الالتزام بكل موعد نهائي للتسليمات المتفق عليها", palIdx: 1 },
              { icon: "📜", label: "التزام بالسياسات", desc: "الامتثال التام للوائح والسياسات الجامعية", palIdx: 2 },
            ]
          : [
              { icon: "📁", label: "Organized Documents", desc: "Clear plan, detailed budget, and regular reports", palIdx: 0 },
              { icon: "⏱️", label: "Deadline Commitment", desc: "Commitment to every deadline for agreed deliverables", palIdx: 1 },
              { icon: "📜", label: "Policy Compliance", desc: "Full compliance with university regulations and policies", palIdx: 2 },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "كيف تُقدّم طلباتك للعمادة بفعالية" : "How to Effectively Present Requests to the Deanship",
      paragraphs: ar
        ? [
            "طريقة تقديم الطلب أهم من محتواه في بعض الأحيان. الطلب المنظم والمُبرَّر يحصل على ردود أسرع وموافقات أعلى.",
          ]
        : [
            "How you present a request is sometimes more important than its content. An organized, justified request gets faster responses and higher approvals.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "حدد ما تطلبه بدقة", desc: "لا غموض—الطلب الواضح يُسهّل القرار" },
              { label: "بيّن سبب الحاجة", desc: "اربط كل طلب بهدف المبادرة وفائدته للطلاب" },
              { label: "قدّم بدائل إن أمكن", desc: "يُظهر مرونتك وفهمك لقيود الميزانية" },
              { label: "التزم بالنموذج الرسمي", desc: "استخدم النماذج والقنوات الرسمية المعتمدة" },
              { label: "تابع بلطف ومهنية", desc: "المتابعة حق—لكن الإلحاح الزائد يضر" },
            ]
          : [
              { label: "Define what you're asking for precisely", desc: "No ambiguity—a clear request makes decision-making easier" },
              { label: "Explain the reason for the need", desc: "Link every request to the initiative goal and benefit to students" },
              { label: "Provide alternatives when possible", desc: "Shows your flexibility and understanding of budget constraints" },
              { label: "Use the official form", desc: "Use the approved official forms and channels" },
              { label: "Follow up politely and professionally", desc: "Follow-up is your right—but excessive insistence is harmful" },
            ],
      },
    },
    {
      num: 5,
      title: ar ? "سير العمل مع العمادة — نظرة شاملة" : "Workflow with the Deanship — Comprehensive View",
      paragraphs: ar
        ? [
            "فهم سير العمل الكامل مع العمادة يضعك في موقع أقوى لإدارة توقعاتهم وتوقعات فريقك في آن واحد.",
          ]
        : [
            "Understanding the complete workflow with the deanship puts you in a stronger position to manage both their expectations and your team's expectations simultaneously.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "تقديم الفكرة للاعتماد المبدئي", desc: "نموذج الطرح الأولي مع ملخص الأهداف والجمهور المستهدف" },
              { label: "مراجعة الخطة التفصيلية", desc: "خطة العمل الكاملة مع الميزانية للمراجعة والاعتماد" },
              { label: "تقارير التقدم الدورية", desc: "تحديثات أسبوعية أو نصف شهرية حسب حجم المشروع" },
              { label: "طلبات الموافقة على التغييرات", desc: "أي تغيير جوهري عن الخطة يحتاج موافقة رسمية" },
              { label: "تقرير الإغلاق النهائي", desc: "ملخص شامل للنتائج والمخرجات والدروس المستفادة" },
            ]
          : [
              { label: "Submit the idea for initial approval", desc: "Initial proposal form with summary of objectives and target audience" },
              { label: "Review the detailed plan", desc: "Complete work plan with budget for review and approval" },
              { label: "Periodic progress reports", desc: "Weekly or bi-monthly updates depending on project size" },
              { label: "Change approval requests", desc: "Any significant deviation from plan requires formal approval" },
              { label: "Final closure report", desc: "Comprehensive summary of results, outputs, and lessons learned" },
            ],
      },
      note: ar
        ? "العمادة شريكك—كلما كنت أكثر شفافية وتنظيماً، كلما كانت الشراكة أقوى وأكثر إنتاجاً."
        : "The deanship is your partner—the more transparent and organized you are, the stronger and more productive the partnership.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
      title: ar ? "الشراكة مع DSA" : "Partnership with DSA",
      desc: ar ? "فهم العلاقة الصحيحة مع مشرف العمادة وكيف تستفيد منها." : "Understanding the right relationship with the deanship supervisor and how to benefit from it.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
      title: ar ? "الشفافية الكاملة" : "Complete Transparency",
      desc: ar ? "لماذا الإفصاح عن المشكلات مبكراً هو الاستراتيجية الأذكى." : "Why early disclosure of problems is the smartest strategy.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>,
      title: ar ? "تقديم الطلبات" : "Submitting Requests",
      desc: ar ? "الطريقة الصحيحة لتقديم الطلبات التي تحصل على موافقات أسرع." : "The right way to present requests that get faster approvals.",
    },
  ];
}

export default function Chapter42() {
  return (
    <ChapterPage
      chapterNum={4}
      sectionId="4.2"
      badge="الفصل الرابع — Chapter 4"
      title="سير العمل مع العمادة / Workflow with the Deanship"
      subtitle="كيف تبني علاقة عمل فعّالة وشفافة مع عمادة شؤون الطلاب لتنفيذ مبادرتك بنجاح."
      chapterLabel="الفصل الرابع — مقدمة في إدارة المشاريع"
      backPath="/guidebook/chapter-4/deanship-workflow"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-4/project-lifecycle", label: "4.1 دورة المشروع / Project Lifecycle" }}
      nextChapter={{ path: "/guidebook/chapter-4/workflow-breakdown", label: "4.3 تفصيل المهام / Workflow Breakdown" }}
    />
  );
}
