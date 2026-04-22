import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "لجنة الجالا — فن الختام المميز" : "Gala Committee — The Art of a Distinctive Closing",
      paragraphs: ar
        ? [
            "لجنة الجالا تتعامل مع جزء من الحدث يحتاج إلى ترتيب عالٍ وتنسيق دقيق، لأن هذا النوع من الفعاليات يعتمد على التجربة العامة والتنفيذ المنظم في نفس الوقت.",
            "وجود قيادة واعية في هذه اللجنة مهم جداً لأنه يجعل العمل أكثر انسيابية ويقل من احتمالات الارتباك أثناء التنفيذ.",
          ]
        : [
            "The Gala Committee deals with a part of the event that requires high organization and precise coordination, because this type of event relies on the overall experience and organized execution simultaneously.",
            "Having aware leadership in this committee is very important because it makes work more fluid and reduces the probability of confusion during execution.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "📐", label: "التخطيط", desc: "تحديد شكل الجالا من البداية للنهاية", palIdx: 0 },
              { icon: "🗂️", label: "التنظيم", desc: "ترجمة الخطة إلى خطوات عملية قابلة للتنفيذ", palIdx: 1 },
              { icon: "⭐", label: "التنفيذ", desc: "إخراج الحفل بأعلى معايير الاحترافية", palIdx: 2 },
            ]
          : [
              { icon: "📐", label: "Planning", desc: "Defining the Gala's form from beginning to end", palIdx: 0 },
              { icon: "🗂️", label: "Organization", desc: "Translating the plan into actionable practical steps", palIdx: 1 },
              { icon: "⭐", label: "Execution", desc: "Producing the ceremony at the highest professional standards", palIdx: 2 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "تخطيط فعالية الجالا" : "Gala Event Planning",
      paragraphs: ar
        ? [
            "تخطيط الفعالية هو الخطوة التي يتم فيها تحديد شكل الجالا وما الذي يجب أن يحدث فيها من البداية إلى النهاية.",
            "كلما كان التخطيط أوضح، أصبح من الأسهل تحويله إلى تجربة متماسكة ومرتبة.",
          ]
        : [
            "Event planning is the step where the Gala's form is determined and what must happen in it from beginning to end.",
            "The clearer the planning, the easier it becomes to turn it into a cohesive and organized experience.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "تحديد الرؤية والطابع العام", desc: "هل هو رسمي؟ احتفالي؟ ثقافي؟ مزيج؟ قرر من البداية", palIdx: 0 },
              { label: "برنامج الجالا التفصيلي", desc: "كل فعالية فرعية بوقتها ومدتها والمسؤول عنها", palIdx: 1 },
              { label: "قائمة الضيوف والمدعوين", desc: "من يُدعى؟ وكيف تتم إدارة الدعوات؟", palIdx: 2 },
              { label: "الديكور وهوية الجالا", desc: "الشكل البصري الذي يعكس قيمة المناسبة", palIdx: 3 },
              { label: "التنسيق مع لجنتَي اللوجستيات والتقنية", desc: "الجالا تحتاج دعماً من لجان متعددة في نفس الوقت", palIdx: 5 },
            ]
          : [
              { label: "Define vision and general character", desc: "Is it formal? Celebratory? Cultural? A mix? Decide from the start", palIdx: 0 },
              { label: "Detailed Gala program", desc: "Each sub-event with its time, duration, and responsible person", palIdx: 1 },
              { label: "Guests and invitees list", desc: "Who is invited? And how are invitations managed?", palIdx: 2 },
              { label: "Decor and Gala identity", desc: "The visual appearance that reflects the value of the occasion", palIdx: 3 },
              { label: "Coordination with Logistics and Technology committees", desc: "The Gala needs support from multiple committees simultaneously", palIdx: 5 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "تنظيم وتنفيذ فعالية الجالا" : "Organizing and Executing the Gala Event",
      paragraphs: ar
        ? [
            "تنظيم الفعالية يعني ترجمة الخطة إلى خطوات عملية يمكن تنفيذها بشكل فعلي.",
            "تنفيذ الفعالية هو لحظة ظهور كل ما تم التخطيط له على أرض الواقع — حين يكون التنفيذ مضبوطاً فإن ذلك يعكس قوة التخطيط والتنظيم.",
          ]
        : [
            "Event organization means translating the plan into practical steps that can be actually executed.",
            "Event execution is the moment everything planned appears on the ground — when execution is tight, it reflects the strength of planning and organization.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "بروفة شاملة قبل يوم الحدث", desc: "جرّب كل مقطع من الجالا كاملاً مع كل المعنيين" },
              { label: "توزيع المهام الميدانية", desc: "كل شخص يعرف أين يكون ومتى وماذا يفعل" },
              { label: "نقطة تحكم مركزية", desc: "شخص أو مجموعة صغيرة تُدير الجالا في الوقت الفعلي" },
              { label: "بروتوكول الطوارئ", desc: "ماذا إذا تأخر متحدث؟ أو تعطلت معدة؟ لديك خطة؟" },
              { label: "الإغلاق الاحترافي", desc: "اختم الجالا بشيء يبقى في الذاكرة ويشعر الحضور بالامتنان" },
            ]
          : [
              { label: "Comprehensive rehearsal the day before", desc: "Practice every segment of the Gala fully with all involved parties" },
              { label: "Field task distribution", desc: "Every person knows where they are, when, and what they do" },
              { label: "Central control point", desc: "A person or small group managing the Gala in real time" },
              { label: "Emergency protocol", desc: "What if a speaker is late? Or equipment breaks down? Do you have a plan?" },
              { label: "Professional closing", desc: "End the Gala with something that stays in memory and makes attendees feel grateful" },
            ],
      },
      note: ar
        ? "الجالا الجيدة تُحسّ بها — الحضور لا يرون التنظيم، لكنهم يشعرون بنتيجته في كل لحظة."
        : "A good Gala is felt — attendees don't see the organization, but they feel its result in every moment.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>,
      title: ar ? "تخطيط الجالا" : "Gala Planning",
      desc: ar ? "تحديد الرؤية والبرنامج والتنسيق مع جميع الجهات المعنية." : "Defining the vision, program, and coordination with all relevant parties.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>,
      title: ar ? "التنظيم الاحترافي" : "Professional Organization",
      desc: ar ? "ترجمة خطة الجالا إلى ترتيبات ميدانية دقيقة وموزعة." : "Translating the Gala plan into precise and distributed field arrangements.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
      title: ar ? "التنفيذ بامتياز" : "Execution with Excellence",
      desc: ar ? "تسليم تجربة حفل ختام لا تُنسى بأعلى معايير الاحترافية." : "Delivering an unforgettable closing ceremony at the highest professional standards.",
    },
  ];
}

export default function Chapter57() {
  return (
    <ChapterPage
      chapterNum={5}
      sectionId="5.7"
      badge="الفصل الخامس — Chapter 5"
      title="لجنة الجالا / Gala Committee"
      subtitle="تخطيط وتنظيم وتنفيذ حفل الختام بأعلى معايير الاحترافية والضيافة."
      chapterLabel="الفصل الخامس — مسؤوليات الفريق"
      backPath="/guidebook/chapter-5/gala"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-5/technology", label: "5.6 التكنولوجيا / Technology" }}
      nextChapter={{ path: "/guidebook/chapter-5/finance-sponsorships", label: "5.8 التمويل والرعاية / Finance & Sponsorships" }}
    />
  );
}
