import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "لماذا نحتاج إلى آلية تواصل واضحة؟" : "Why Do We Need a Clear Communication Protocol?",
      paragraphs: ar
        ? [
            "التواصل غير المنظّم هو أحد أكثر أسباب فشل المشاريع شيوعاً. حين لا يعرف أحد من يتصل بمن وعبر أي قناة، يختل سير العمل.",
            "آلية التواصل تحدد القنوات الرسمية، وتوقيت التواصل، ومستوى التصعيد المناسب لكل موقف.",
          ]
        : [
            "Unstructured communication is one of the most common causes of project failure. When no one knows who to contact and through which channel, workflow breaks down.",
            "A communication protocol defines formal channels, timing, and the appropriate escalation level for each situation.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "📡", label: "القنوات الرسمية", desc: "واتساب، البريد، الاجتماعات الأسبوعية", palIdx: 0 },
              { icon: "⏰", label: "توقيت التواصل", desc: "استجابة خلال 24 ساعة للطلبات العادية", palIdx: 1 },
              { icon: "🚨", label: "مستوى التصعيد", desc: "ثلاثة مستويات: داخلي → DSA → لجنة", palIdx: 2 },
            ]
          : [
              { icon: "📡", label: "Formal Channels", desc: "WhatsApp, email, weekly meetings", palIdx: 0 },
              { icon: "⏰", label: "Communication Timing", desc: "Response within 24 hours for regular requests", palIdx: 1 },
              { icon: "🚨", label: "Escalation Level", desc: "Three levels: Internal → DSA → Committee", palIdx: 2 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "القنوات الرسمية للتواصل" : "Formal Communication Channels",
      paragraphs: ar
        ? [
            "لكل نوع من التواصل قناة مناسبة. استخدام القناة الخاطئة يُضيّع الوقت ويُفقد المعلومات.",
          ]
        : [
            "Every type of communication has an appropriate channel. Using the wrong channel wastes time and loses information.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "واتساب", desc: "التحديثات السريعة والتنسيق اليومي بين أعضاء الفريق", palIdx: 0 },
              { label: "البريد الإلكتروني", desc: "الطلبات الرسمية والموافقات والوثائق المهمة", palIdx: 1 },
              { label: "الاجتماعات الأسبوعية", desc: "مراجعة التقدم وحل التعارضات ووضع أولويات الأسبوع", palIdx: 2 },
              { label: "نماذج JIRA أو منصات إدارة المشاريع", desc: "متابعة المهام والمواعيد وتعيين المسؤوليات رسمياً", palIdx: 3 },
            ]
          : [
              { label: "WhatsApp", desc: "Quick updates and daily coordination among team members", palIdx: 0 },
              { label: "Email", desc: "Formal requests, approvals, and important documents", palIdx: 1 },
              { label: "Weekly Meetings", desc: "Progress review, conflict resolution, and weekly prioritization", palIdx: 2 },
              { label: "Project Management Platforms", desc: "Task tracking, deadlines, and formal responsibility assignment", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "مستويات التصعيد — المستوى الأول" : "Escalation Levels — Level One",
      paragraphs: ar
        ? [
            "التصعيد الداخلي هو المستوى الأول والأهم. معظم المشكلات يجب حلها داخل الفريق قبل رفعها للخارج.",
            "القاعدة: إذا كان بإمكان القائد أو نائبه حل المشكلة خلال 48 ساعة، فهذا هو المستوى المناسب.",
          ]
        : [
            "Internal escalation is the first and most important level. Most problems should be solved within the team before escalating externally.",
            "The rule: if the leader or deputy can resolve the issue within 48 hours, this is the appropriate level.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "👥", label: "تعارض بين عضوين في الفريق", desc: "يحله قائد المبادرة مباشرة في اجتماع ثنائي", palIdx: 1 },
              { icon: "📋", label: "مهمة متأخرة أو غير مكتملة", desc: "تُطرح في اجتماع الفريق الأسبوعي ويُعاد توزيعها", palIdx: 1 },
              { icon: "🔄", label: "تعارض في الجداول الزمنية", desc: "يحله قائد اللجنة المعنية بالتشاور مع الأطراف", palIdx: 1 },
            ]
          : [
              { icon: "👥", label: "Conflict between two team members", desc: "Resolved by the initiative leader directly in a bilateral meeting", palIdx: 1 },
              { icon: "📋", label: "Delayed or incomplete task", desc: "Raised in the weekly team meeting and reassigned", palIdx: 1 },
              { icon: "🔄", label: "Timeline conflict", desc: "Resolved by the relevant committee leader in consultation with the parties", palIdx: 1 },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "مستويات التصعيد — المستوى الثاني" : "Escalation Levels — Level Two",
      paragraphs: ar
        ? [
            "حين يتجاوز الأمر قدرة الفريق الداخلية، يُصعَّد إلى مشرف عمادة شؤون الطلاب. هذا المستوى مخصص للمشكلات التي تتطلب سلطة أو موارد أعلى.",
          ]
        : [
            "When the matter exceeds the team's internal capacity, it is escalated to the DSA supervisor. This level is for problems requiring higher authority or resources.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "متى يُصعَّد للمستوى الثاني؟" : "When to Escalate to Level Two?",
        leftItems: ar
          ? [
              "التعارض لم يُحسم بعد 72 ساعة داخلياً",
              "الموارد المطلوبة تتجاوز ميزانية الفريق",
              "القرار يؤثر على سياسة الجامعة",
              "انسحاب عضو رئيسي من الفريق",
            ]
          : [
              "Conflict unresolved after 72 hours internally",
              "Required resources exceed the team's budget",
              "Decision affects university policy",
              "Withdrawal of a key team member",
            ],
        rightTitle: ar ? "كيف يتم التصعيد؟" : "How to Escalate?",
        rightItems: ar
          ? [
              "إرسال ملخص مكتوب عبر البريد الإلكتروني",
              "طلب موعد رسمي مع المشرف",
              "تجهيز توثيق ما جُرِّب من حلول",
              "تحديد ما هو المطلوب تحديداً من المشرف",
            ]
          : [
              "Send a written summary via email",
              "Request a formal appointment with the supervisor",
              "Prepare documentation of attempted solutions",
              "Specify exactly what is needed from the supervisor",
            ],
      },
    },
    {
      num: 5,
      title: ar ? "مستويات التصعيد — المستوى الثالث" : "Escalation Levels — Level Three",
      paragraphs: ar
        ? [
            "المستوى الثالث هو أعلى مستويات التصعيد ويُلجأ إليه نادراً. يشمل إشراك لجان العمادة أو الإدارة العليا في حالات استثنائية.",
          ]
        : [
            "Level three is the highest escalation level, used rarely. It involves engaging deanship committees or senior management in exceptional cases.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "فشل جوهري في تسليم مخرجات المشروع", desc: "التأخر الجسيم الذي يهدد المبادرة بالكامل", palIdx: 4 },
              { label: "خلاف مالي يتجاوز صلاحيات المشرف", desc: "يستلزم قرار اللجنة المالية أو الإدارة العليا", palIdx: 4 },
              { label: "شكوى رسمية من طرف خارجي", desc: "يحتاج إلى موقف رسمي من الجامعة", palIdx: 4 },
            ]
          : [
              { label: "Fundamental failure to deliver project outputs", desc: "Severe delay that threatens the entire initiative", palIdx: 4 },
              { label: "Financial dispute exceeding supervisor authority", desc: "Requires a finance committee or senior management decision", palIdx: 4 },
              { label: "Formal complaint from an external party", desc: "Requires an official position from the university", palIdx: 4 },
            ],
      },
      note: ar
        ? "الوصول إلى المستوى الثالث يعني أن المستويين الأول والثاني قد استُنفذا — يجب توثيق ذلك."
        : "Reaching level three means levels one and two have been exhausted — this must be documented.",
    },
    {
      num: 6,
      title: ar ? "مصفوفة التصعيد — نظرة شاملة" : "Escalation Matrix — Full Overview",
      paragraphs: ar
        ? [
            "مصفوفة التصعيد هي المرجع الذي يعرفه كل عضو في الفريق غيباً. عندما تقع المشكلة، لا وقت للتفكير—الإجابة موجودة هنا.",
          ]
        : [
            "The escalation matrix is the reference every team member knows by heart. When a problem arises, there's no time to think—the answer is right here.",
          ],
      visual: {
        kind: "matrix",
        headers: ar
          ? ["المستوى", "المُشغِّل (متى؟)", "المالك (من؟)"]
          : ["Level", "Trigger (When?)", "Owner (Who?)"],
        rows: ar
          ? [
              ["L1 — داخلي", "تعارض أو تأخر يمكن حله خلال 48 ساعة داخلياً", "قائد المبادرة أو قائد اللجنة"],
              ["L2 — DSA", "تجاوز الحد الداخلي أو الحاجة لموارد إضافية (72 ساعة)", "مشرف عمادة شؤون الطلاب"],
              ["L3 — لجنة", "فشل جوهري، خلاف مالي، أو شكوى خارجية رسمية", "لجنة العمادة / الإدارة العليا"],
            ]
          : [
              ["L1 — Internal", "Conflict or delay resolvable within 48 hours internally", "Initiative leader or committee head"],
              ["L2 — DSA", "Internal limit exceeded or need for additional resources (72 hrs)", "DSA supervisor"],
              ["L3 — Committee", "Core failure, financial dispute, or formal external complaint", "Deanship committee / senior management"],
            ],
      },
      note: ar
        ? "اطبع هذه المصفوفة وضعها في ملف المشروع — كل عضو يجب أن يعرف مستوى التصعيد الصحيح قبل وقوع أي مشكلة."
        : "Print this matrix and place it in the project file — every member must know the correct escalation level before any problem occurs.",
    },
    {
      num: 7,
      title: ar ? "ملخص آلية التواصل والتصعيد" : "Communication & Escalation Summary",
      paragraphs: ar
        ? [
            "آلية تواصل فعّالة تبني ثقافة الفريق وتمنع الانهيارات. الفرق الناجحة لا تنتظر المشكلة—بل لديها مسار واضح قبل وقوعها.",
          ]
        : [
            "An effective communication protocol builds team culture and prevents breakdowns. Successful teams don't wait for problems—they have a clear path before they occur.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "التواصل اليومي", desc: "قنوات واضحة ومحددة للتنسيق العادي بين الأعضاء" },
              { label: "المستوى الأول", desc: "حل التعارضات داخلياً عبر القائد خلال 48 ساعة" },
              { label: "المستوى الثاني", desc: "التصعيد للمشرف DSA عند تجاوز الحدود الداخلية" },
              { label: "المستوى الثالث", desc: "إشراك لجان العمادة في الحالات الاستثنائية النادرة" },
            ]
          : [
              { label: "Daily Communication", desc: "Clear and designated channels for regular coordination between members" },
              { label: "Level One", desc: "Resolve conflicts internally via the leader within 48 hours" },
              { label: "Level Two", desc: "Escalate to DSA supervisor when internal limits are exceeded" },
              { label: "Level Three", desc: "Engage deanship committees in rare exceptional cases" },
            ],
      },
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
      title: ar ? "قنوات رسمية" : "Formal Channels",
      desc: ar ? "تعلّم القنوات الصحيحة لكل نوع من أنواع التواصل داخل الفريق." : "Learn the right channels for each type of communication within the team.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
      title: ar ? "ثلاثة مستويات تصعيد" : "Three Escalation Levels",
      desc: ar ? "متى تحل المشكلة داخلياً ومتى ترفعها للمشرف أو العمادة." : "When to solve internally, and when to escalate to the supervisor or deanship.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
      title: ar ? "التوقيت الصحيح" : "Right Timing",
      desc: ar ? "معايير الاستجابة والتصعيد السريع لمنع تراكم المشكلات." : "Response and rapid escalation criteria to prevent problem accumulation.",
    },
  ];
}

export default function Chapter23() {
  return (
    <ChapterPage
      chapterNum={2}
      sectionId="2.3"
      badge="الفصل الثاني — Chapter 2"
      title="آلية التواصل ومصفوفة التصعيد / Communication & Escalation"
      subtitle="كيف يتواصل الفريق بشكل منظّم ومتى يتم تصعيد المشكلات عبر ثلاثة مستويات واضحة."
      chapterLabel="الفصل الثاني — أسس انسجام العمادة"
      backPath="/guidebook/chapter-2/communication-escalation"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-2/roles-responsibilities", label: "2.2 الأدوار / Roles & Responsibilities" }}
      nextChapter={{ path: "/guidebook/chapter-3/vision-to-functions", label: "3.1 الرؤية / Vision to Functions" }}
    />
  );
}
