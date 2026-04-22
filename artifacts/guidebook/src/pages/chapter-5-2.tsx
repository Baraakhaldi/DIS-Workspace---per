import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "لجنة العمليات — الجسر بين الخطة والواقع" : "Operations Committee — The Bridge Between Plan and Reality",
      paragraphs: ar
        ? [
            "لجنة العمليات هي الجهة التي تضمن أن تنفيذ الحدث يتم بشكل سلس ومنظم في يوم الفعالية وما حوله من إجراءات تشغيلية.",
            "هذه اللجنة مهمة جداً لأنها تمثل نقطة الاتصال بين الخطة المكتوبة وبين التنفيذ الفعلي على أرض الواقع.",
          ]
        : [
            "The Operations Committee is the body that ensures event execution runs smoothly and in an organized manner on event day and surrounding operational procedures.",
            "This committee is very important because it represents the connection point between the written plan and actual field execution.",
          ],
      visual: {
        kind: "three-cards",
        items: ar
          ? [
              { icon: "📅", label: "ما قبل الحدث", desc: "التحضير الميداني والتأكد من جاهزية كل شيء", palIdx: 0 },
              { icon: "⚡", label: "يوم الحدث", desc: "تنفيذ البرنامج لحظة بلحظة وحل المشكلات الطارئة", palIdx: 1 },
              { icon: "✅", label: "ما بعد الحدث", desc: "الإغلاق المنظم وتسليم الموارد وتقرير العمليات", palIdx: 2 },
            ]
          : [
              { icon: "📅", label: "Pre-Event", desc: "Field preparation and confirming everything is ready", palIdx: 0 },
              { icon: "⚡", label: "Event Day", desc: "Executing the program moment by moment and resolving emergencies", palIdx: 1 },
              { icon: "✅", label: "Post-Event", desc: "Organized closure, resource return, and operations report", palIdx: 2 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "تنفيذ يوم الحدث" : "Event Day Execution",
      paragraphs: ar
        ? [
            "تنفيذ يوم الحدث يعني التأكد من أن كل شيء يعمل كما يجب في الوقت المناسب.",
            "وجود لجنة عمليات قوية يجعل يوم الحدث أكثر استقراراً — الفريق يعرف أن هناك جهة تتابع التنفيذ بشكل مباشر.",
          ]
        : [
            "Event day execution means ensuring everything works as it should at the right time.",
            "Having a strong operations committee makes event day more stable — the team knows there's a body directly monitoring execution.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "خريطة التوزيع الميداني", desc: "من يكون أين ومتى طوال يوم الحدث", palIdx: 0 },
              { label: "بروتوكول الطوارئ", desc: "ماذا نفعل إذا حدث شيء غير متوقع؟", palIdx: 1 },
              { label: "نقطة تحكم مركزية", desc: "شخص أو مجموعة تتلقى التحديثات من جميع النقاط", palIdx: 2 },
              { label: "جدول زمني دقيق بالدقيقة", desc: "وقت بداية ونهاية كل جلسة وكل نشاط", palIdx: 3 },
            ]
          : [
              { label: "Field Distribution Map", desc: "Who is where and when throughout the event day", palIdx: 0 },
              { label: "Emergency Protocol", desc: "What do we do if something unexpected happens?", palIdx: 1 },
              { label: "Central Control Point", desc: "A person or group receiving updates from all points", palIdx: 2 },
              { label: "Minute-by-Minute Schedule", desc: "Start and end time of every session and every activity", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "إدارة سير الحدث" : "Event Flow Management",
      paragraphs: ar
        ? [
            "إدارة سير الحدث تعني متابعة الحركة العامة للفعالية من البداية إلى النهاية.",
            "حين يتم إدارة سير الحدث بشكل جيد، يشعر الحضور بأن الفعالية منظمة، ويشعر الفريق بأن العمل يسير وفق خطة واضحة.",
          ]
        : [
            "Event flow management means monitoring the general movement of the event from beginning to end.",
            "When event flow is well managed, attendees feel the event is organized, and the team feels work is progressing according to a clear plan.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "الاستقبال والتسجيل", desc: "أول انطباع الحضور — يجب أن يكون سلساً وسريعاً" },
              { label: "افتتاح الفعالية", desc: "بداية قوية تضبط أجواء الفعالية وتجذب الانتباه" },
              { label: "تنفيذ البرنامج الرئيسي", desc: "متابعة كل جلسة ومرحلة وفق الجدول المحدد" },
              { label: "إدارة الفترات الانتقالية", desc: "الفترات بين الجلسات فرص للفوضى — أدرها بدقة" },
              { label: "الختام والإغلاق", desc: "نهاية مميزة تترك انطباعاً إيجابياً دائماً" },
            ]
          : [
              { label: "Reception and Registration", desc: "Attendees' first impression — must be smooth and quick" },
              { label: "Event Opening", desc: "A strong start that sets the event atmosphere and attracts attention" },
              { label: "Main Program Execution", desc: "Monitoring each session and phase according to the defined schedule" },
              { label: "Managing Transition Periods", desc: "Periods between sessions are opportunities for chaos — manage them precisely" },
              { label: "Closing and Wrap-up", desc: "A distinctive ending that always leaves a positive impression" },
            ],
      },
      note: ar
        ? "لجنة العمليات هي الوجه الظاهر للتنظيم في يوم الحدث — احرص على أن تعكس جهد الفريق كاملاً."
        : "The operations committee is the visible face of organization on event day — ensure it reflects the team's full effort.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
      title: ar ? "تنفيذ يوم الحدث" : "Event Day Execution",
      desc: ar ? "التأكد من تنفيذ كل خطوة في الوقت الصحيح وبالشكل الصحيح." : "Ensuring every step is executed at the right time in the right way.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>,
      title: ar ? "إدارة سير الحدث" : "Event Flow Management",
      desc: ar ? "متابعة الحركة العامة للفعالية لضمان تجربة سلسة للحضور." : "Monitoring overall event flow to ensure a smooth experience for attendees.",
    },
  ];
}

export default function Chapter52() {
  return (
    <ChapterPage
      chapterNum={5}
      sectionId="5.2"
      badge="الفصل الخامس — Chapter 5"
      title="لجنة العمليات / Operations Committee"
      subtitle="تنفيذ يوم الحدث وإدارة سيره الميداني بما يضمن تجربة سلسة لجميع المشاركين."
      chapterLabel="الفصل الخامس — مسؤوليات الفريق"
      backPath="/guidebook/chapter-5/operations"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-5/leaders-managers", label: "5.1 القادة والمدراء / Leaders & Managers" }}
      nextChapter={{ path: "/guidebook/chapter-5/logistics", label: "5.3 اللوجستيات / Logistics" }}
    />
  );
}
