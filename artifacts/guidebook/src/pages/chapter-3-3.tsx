import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "القائد الحقيقي — من هو؟" : "The Real Leader — Who Are They?",
      paragraphs: ar
        ? [
            "القائد الحقيقي لا يُعرَّف بلقبه بل بتأثيره. المبادرات الناجحة يقودها أشخاص يحملون ثلاثة عناصر في وقت واحد: الرؤية الواضحة، والالتزام الحقيقي، والقدرة على بناء الفريق.",
          ]
        : [
            "A real leader is not defined by their title but by their impact. Successful initiatives are led by people who carry three elements simultaneously: clear vision, genuine commitment, and the ability to build a team.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "🔭", label: "رؤية واضحة", desc: "يعرف إلى أين يقود الفريق ولماذا", palIdx: 0 },
              { icon: "💎", label: "التزام حقيقي", desc: "يُعطي المبادرة الوقت والجهد الكافيين", palIdx: 1 },
              { icon: "🏗️", label: "بناء الفريق", desc: "يختار الأشخاص المناسبين ويطور قدراتهم", palIdx: 2 },
            ]
          : [
              { icon: "🔭", label: "Clear Vision", desc: "Knows where to lead the team and why", palIdx: 0 },
              { icon: "💎", label: "Genuine Commitment", desc: "Gives the initiative adequate time and effort", palIdx: 1 },
              { icon: "🏗️", label: "Team Building", desc: "Selects the right people and develops their capabilities", palIdx: 2 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "الهدف الواضح — ركيزة القيادة الأولى" : "Clear Goal — First Leadership Pillar",
      paragraphs: ar
        ? [
            "القائد الجيد لا يبدأ بالتنفيذ قبل أن يكون هدفه محدداً بدقة. الهدف الضبابي يضيّع الفريق ويُفقده الحافز.",
            "الهدف الجيد يجيب على ثلاثة أسئلة: ماذا نريد؟ لمن نعمل؟ وكيف نعرف أننا نجحنا؟",
          ]
        : [
            "A good leader doesn't start execution before their goal is precisely defined. A vague goal disorients the team and drains their motivation.",
            "A good goal answers three questions: What do we want? Who are we working for? And how do we know we succeeded?",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "ماذا نريد تحقيقه؟", desc: "النتيجة المحددة التي تعني نجاح المبادرة", palIdx: 0 },
              { label: "من هم المستفيدون؟", desc: "الفئة التي يُصنع لها هذا التغيير أو الحدث", palIdx: 1 },
              { label: "كيف نقيس النجاح؟", desc: "مؤشرات قابلة للقياس قبل البدء لا بعد الانتهاء", palIdx: 2 },
            ]
          : [
              { label: "What do we want to achieve?", desc: "The specific outcome that means the initiative succeeded", palIdx: 0 },
              { label: "Who are the beneficiaries?", desc: "The group for whom this change or event is being made", palIdx: 1 },
              { label: "How do we measure success?", desc: "Measurable indicators defined before starting, not after finishing", palIdx: 2 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "التنفيذ الواقعي — التخطيط بمنطق الأرض" : "Realistic Execution — Ground-Level Planning",
      paragraphs: ar
        ? [
            "القائد الذكي يُخطط بناءً على الواقع لا الأمنيات. التخطيط الواقعي يعني أن تضع الموارد المتاحة، والوقت الفعلي، والطاقة الحقيقية للفريق في الحسبان.",
          ]
        : [
            "A smart leader plans based on reality, not wishes. Realistic planning means accounting for available resources, actual time, and the team's real capacity.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "❌ تخطيط غير واقعي" : "❌ Unrealistic Planning",
        leftItems: ar
          ? [
              "جداول زمنية مضغوطة لا تأخذ الدراسة في الحسبان",
              "مهام تفترض توافر موارد غير مضمونة",
              "أهداف طموحة تتجاوز طاقة الفريق بكثير",
              "لا خطط بديلة عند الفشل",
            ]
          : [
              "Tight timelines that don't account for studies",
              "Tasks that assume unavailable resources",
              "Ambitious goals far exceeding team capacity",
              "No contingency plans when things fail",
            ],
        rightTitle: ar ? "✅ تخطيط واقعي" : "✅ Realistic Planning",
        rightItems: ar
          ? [
              "جداول مرنة تراعي الفترات الدراسية المكثفة",
              "مهام مبنية على موارد متاحة فعلاً",
              "أهداف طموحة ولكن في نطاق الإمكان",
              "سيناريوهات بديلة جاهزة لأشيع المشكلات",
            ]
          : [
              "Flexible timelines that respect intensive study periods",
              "Tasks built on actually available resources",
              "Ambitious but achievable goals",
              "Ready alternative scenarios for the most common problems",
            ],
      },
    },
    {
      num: 4,
      title: ar ? "الفائدة الحقيقية — القيمة كمعيار للقرار" : "Real Benefit — Value as Decision Criterion",
      paragraphs: ar
        ? [
            "القائد المتميز يختبر كل قرار بسؤال واحد: هل هذا يضيف قيمة حقيقية للمستفيد؟ إذا لم يكن الجواب نعم، فهذا القرار قابل للمراجعة.",
            "الفائدة الحقيقية ليست ما يبدو جميلاً في الخطة—بل ما يلمسه المستفيد فعلاً في التجربة.",
          ]
        : [
            "An exceptional leader tests every decision with one question: Does this add real value to the beneficiary? If the answer is not yes, that decision is open for review.",
            "Real benefit is not what looks good in the plan—it's what the beneficiary actually experiences.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "🧪", label: "اختبار القيمة", desc: "اسأل نفسك: لو أُلغي هذا البند، هل يتأثر المستفيد فعلاً؟", palIdx: 1 },
              { icon: "📣", label: "صوت المستفيد", desc: "اجمع ملاحظات الحضور والمشاركين لتحسين النسخ القادمة", palIdx: 2 },
              { icon: "🔁", label: "التحسين المستمر", desc: "كل مبادرة هي فرصة لتقديم قيمة أعلى من المرة السابقة", palIdx: 3 },
            ]
          : [
              { icon: "🧪", label: "Value Test", desc: "Ask yourself: If this item was removed, would the beneficiary actually be affected?", palIdx: 1 },
              { icon: "📣", label: "Beneficiary Voice", desc: "Collect feedback from attendees and participants to improve future editions", palIdx: 2 },
              { icon: "🔁", label: "Continuous Improvement", desc: "Every initiative is an opportunity to deliver higher value than last time", palIdx: 3 },
            ],
      },
    },
    {
      num: 5,
      title: ar ? "بناء بيئة الفريق المحفّزة" : "Building a Motivating Team Environment",
      paragraphs: ar
        ? [
            "أفضل قائد هو من يخلق بيئة يريد فيها كل عضو أن يُقدّم أفضل ما عنده—لا من يُجبر الجميع على العمل.",
          ]
        : [
            "The best leader is one who creates an environment where every member wants to give their best—not one who forces everyone to work.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "🙏", label: "الاعتراف بالجهد", desc: "اشكر علناً، وانتقد خاصة", palIdx: 0 },
              { icon: "🗣️", label: "الاستماع الفعّال", desc: "الفريق الذي يُسمع ينتمي ويُنجز", palIdx: 1 },
              { icon: "🎯", label: "الأهداف المشتركة", desc: "الفريق الذي يملك هدفاً واحداً أقوى بكثير", palIdx: 2 },
              { icon: "🌱", label: "التطوير المستمر", desc: "أتح فرص التعلم لكل عضو في الفريق", palIdx: 3 },
            ]
          : [
              { icon: "🙏", label: "Recognize Effort", desc: "Praise publicly, criticize privately", palIdx: 0 },
              { icon: "🗣️", label: "Active Listening", desc: "A team that is heard belongs and achieves", palIdx: 1 },
              { icon: "🎯", label: "Shared Goals", desc: "A team with one goal is far stronger", palIdx: 2 },
              { icon: "🌱", label: "Continuous Development", desc: "Provide learning opportunities for every team member", palIdx: 3 },
            ],
      },
    },
    {
      num: 6,
      title: ar ? "القائد كحارس للجودة" : "The Leader as Quality Guardian",
      paragraphs: ar
        ? [
            "دور القائد لا ينتهي عند التخطيط والتفويض—بل يمتد ليشمل حماية جودة المخرجات على مدار المشروع.",
          ]
        : [
            "The leader's role doesn't end at planning and delegation—it extends to protecting output quality throughout the project.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "وضع معايير الجودة مسبقاً", desc: "لا تنتظر حتى التسليم—حدد ما هو 'جيد بما يكفي' من البداية", palIdx: 0 },
              { label: "مراجعة التسليمات قبل الموافقة", desc: "كل تسليم للعمادة يجب أن يمر بمراجعة داخلية أولاً", palIdx: 1 },
              { label: "إزالة العوائق بسرعة", desc: "حين يعترض شيء الفريق، القائد هو من يتحرك لإزالته فوراً", palIdx: 2 },
              { label: "التعلم من الأخطاء", desc: "كل خطأ هو مصدر للتحسين لا للعقاب", palIdx: 3 },
            ]
          : [
              { label: "Set Quality Standards Upfront", desc: "Don't wait until delivery—define what is 'good enough' from the start", palIdx: 0 },
              { label: "Review Deliverables Before Approval", desc: "Every submission to the deanship must pass an internal review first", palIdx: 1 },
              { label: "Remove Blockers Quickly", desc: "When something blocks the team, the leader is the one who moves to remove it immediately", palIdx: 2 },
              { label: "Learn from Mistakes", desc: "Every mistake is a source for improvement, not punishment", palIdx: 3 },
            ],
      },
      note: ar
        ? "القائد الذي يحمي جودة العمل يبني سمعة الفريق—وهي أثمن ما يمكن أن يتركه لمن يأتي بعده."
        : "A leader who protects work quality builds the team's reputation—the most valuable thing they can leave for those who come after.",
    },
    {
      num: 7,
      title: ar ? "الكفاءة والدافعية — الفهم الصحيح للفريق" : "Competence & Motivation — Understanding Your Team Correctly",
      paragraphs: ar
        ? [
            "الخطأ الأكثر شيوعاً لدى القادة الجدد هو التعامل مع جميع أعضاء الفريق بنفس الطريقة. بعض الأعضاء قادرون لكنهم غير مُحفَّزين، وبعضهم مُحفَّزون لكن بحاجة لتطوير مهاراتهم.",
            "إدارة الأولويات تبدأ بفهم هذا الفرق: الشخص المناسب يُوضع في المهمة المناسبة في الوقت المناسب.",
          ]
        : [
            "The most common mistake among new leaders is treating all team members the same way. Some members are capable but unmotivated; others are motivated but need skill development.",
            "Priority management starts with understanding this difference: the right person is placed on the right task at the right time.",
          ],
      visual: {
        kind: "matrix",
        headers: ar
          ? ["النمط", "الكفاءة", "أسلوب القيادة"]
          : ["Profile", "Competence", "Leadership Style"],
        rows: ar
          ? [
              ["مُحفَّز وكفء", "عالية", "تفويض واسع — ثق وابتعد"],
              ["مُحفَّز وغير كفء", "متوسطة", "تدريب مكثّف — وجّه وعلّم"],
              ["غير مُحفَّز وكفء", "عالية", "اكتشف السبب — حفّز وارعَ"],
              ["غير مُحفَّز وغير كفء", "منخفضة", "إعادة توجيه أو تغيير المهمة"],
            ]
          : [
              ["Motivated & Competent", "High", "Wide delegation — trust and step back"],
              ["Motivated & Not Competent", "Medium", "Intensive training — guide and teach"],
              ["Not Motivated & Competent", "High", "Discover why — motivate and nurture"],
              ["Not Motivated & Not Competent", "Low", "Redirect or change the task"],
            ],
      },
    },
    {
      num: 8,
      title: ar ? "صناديق الوظائف وإزالة العوائق" : "Function Sandboxes & Blocker Removal",
      paragraphs: ar
        ? [
            "صناديق الوظائف (Function Sandboxes) هي مبدأ يمنح كل عضو في الفريق نطاق صلاحية واضحاً لا يُنازَع فيه. حين يعرف كل شخص حدود سلطته، يعمل الفريق بثقة أكبر وتضارب أقل.",
            "إزالة العوائق هي من أقدس مهام القائد: حين يعترض عائق الفريق، القائد لا ينتظر—بل يتحرك فوراً لفتح الطريق.",
          ]
        : [
            "Function Sandboxes is a principle that gives each team member a clear, uncontested scope of authority. When everyone knows the boundaries of their power, the team works with greater confidence and fewer conflicts.",
            "Removing blockers is among the most sacred duties of a leader: when a blocker stops the team, the leader doesn't wait—they move immediately to clear the path.",
          ],
      visual: {
        kind: "two-col",
        leftItems: ar
          ? [
              { label: "📦 صناديق الوظائف", desc: "تحديد نطاق قرار كل عضو بوضوح", palIdx: 0 },
              { label: "🚫 منع التداخل", desc: "لا يتدخل أحد في نطاق الآخر دون إذن", palIdx: 1 },
              { label: "⚖️ توزيع عادل", desc: "كل شخص يحمل قدراً مناسباً من المسؤولية", palIdx: 2 },
            ]
          : [
              { label: "📦 Function Sandboxes", desc: "Clearly defining each member's decision scope", palIdx: 0 },
              { label: "🚫 Prevent Overlap", desc: "No one intervenes in another's scope without permission", palIdx: 1 },
              { label: "⚖️ Fair Distribution", desc: "Each person carries a proportionate amount of responsibility", palIdx: 2 },
            ],
        rightItems: ar
          ? [
              { label: "🔍 رصد العوائق مبكراً", desc: "القائد يسأل يومياً: ما الذي يُعيق الفريق؟", palIdx: 3 },
              { label: "⚡ التحرك الفوري", desc: "العائق لا يُترك حتى الاجتماع القادم—يُعالج الآن", palIdx: 4 },
              { label: "📡 التصعيد الذكي", desc: "ما لا يستطيع القائد حله يُرفع للمشرف DSA فوراً", palIdx: 5 },
            ]
          : [
              { label: "🔍 Detect Blockers Early", desc: "The leader asks daily: what is blocking the team?", palIdx: 3 },
              { label: "⚡ Act Immediately", desc: "A blocker is not left until the next meeting—it's addressed now", palIdx: 4 },
              { label: "📡 Smart Escalation", desc: "What the leader cannot solve is escalated to the DSA supervisor immediately", palIdx: 5 },
            ],
      },
      note: ar
        ? "القائد الذي يُزيل العوائق بسرعة يُضاعف طاقة الفريق ويبني ثقة لا تُشترى."
        : "A leader who removes blockers quickly multiplies the team's energy and builds trust that cannot be purchased.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
      title: ar ? "القائد الفعّال" : "The Effective Leader",
      desc: ar ? "صفات القائد الذي يبني فريقاً ويحقق نتائج حقيقية." : "Qualities of the leader who builds a team and achieves real results.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 20V10M12 20V4M6 20v-6" /></svg>,
      title: ar ? "التخطيط الواقعي" : "Realistic Planning",
      desc: ar ? "وضع خطط قابلة للتنفيذ بناءً على الموارد الفعلية لا الأمنيات." : "Creating actionable plans based on real resources, not wishes.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>,
      title: ar ? "الفائدة الحقيقية" : "Real Benefit",
      desc: ar ? "كل قرار يُختبر بسؤال: هل يُضيف قيمة حقيقية للمستفيد؟" : "Every decision is tested with one question: does it add real value to the beneficiary?",
    },
    {
      palIdx: 3,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></svg>,
      title: ar ? "بيئة محفّزة" : "Motivating Environment",
      desc: ar ? "كيف تبني ثقافة فريق إيجابية تدفع الجميع للتميز." : "How to build a positive team culture that drives everyone to excel.",
    },
    {
      palIdx: 4,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
      title: ar ? "حارس الجودة" : "Quality Guardian",
      desc: ar ? "دور القائد في حماية معايير الجودة طوال مراحل المشروع." : "The leader's role in protecting quality standards throughout project phases.",
    },
  ];
}

export default function Chapter33() {
  return (
    <ChapterPage
      chapterNum={3}
      sectionId="3.3"
      badge="الفصل الثالث — Chapter 3"
      title="القائد المُحفَّز / The Motivated Leader"
      subtitle="الصفات والممارسات التي تجعل القائد مصدر إلهام لفريقه وضامناً لجودة المبادرة."
      chapterLabel="الفصل الثالث — هيكل الفريق"
      backPath="/guidebook/chapter-3/motivated-leader"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-3/cross-functional-teams", label: "3.2 الفرق / Cross-Functional Teams" }}
      nextChapter={{ path: "/guidebook/chapter-4/project-lifecycle", label: "4.1 دورة المشروع / Project Lifecycle" }}
    />
  );
}
