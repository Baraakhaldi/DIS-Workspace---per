import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "لجنة التقنية — العمود الفقري التقني للحدث" : "Technology Committee — The Technical Backbone of the Event",
      paragraphs: ar
        ? [
            "لجنة التقنية هي المسؤولة عن ضمان أن كل ما يتعلق بالجانب التقني يعمل بشكل صحيح وسلس أثناء الحدث.",
            "قائد هذه اللجنة يحتاج أن يكون دقيقاً ومنظماً وأن يسبق المشكلات بخطوات استباقية بدلاً من انتظار ظهورها.",
          ]
        : [
            "The Technology Committee is responsible for ensuring everything related to the technical side works correctly and smoothly during the event.",
            "The leader of this committee needs to be precise and organized, and to get ahead of problems with proactive steps rather than waiting for them to appear.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "🔊", label: "الصوت والإضاءة", desc: "جودة الصوت والإضاءة تحدد احترافية الحدث", palIdx: 0 },
              { icon: "📡", label: "البث المباشر", desc: "توسيع نطاق الحدث إلى أبعد من القاعة", palIdx: 1 },
              { icon: "💻", label: "دعم تقنية المعلومات", desc: "ضمان عمل الأجهزة والشبكات بشكل متصل", palIdx: 2 },
              { icon: "🖥️", label: "العروض التقديمية", desc: "تنسيق محتوى العروض وعرضها بشكل صحيح", palIdx: 3 },
            ]
          : [
              { icon: "🔊", label: "Sound & Lighting", desc: "Sound and lighting quality defines event professionalism", palIdx: 0 },
              { icon: "📡", label: "Live Streaming", desc: "Extending the event's reach beyond the hall", palIdx: 1 },
              { icon: "💻", label: "IT Support", desc: "Ensuring devices and networks work in a connected manner", palIdx: 2 },
              { icon: "🖥️", label: "Presentations", desc: "Coordinating presentation content and displaying it correctly", palIdx: 3 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "الصوت والإضاءة" : "Sound and Lighting",
      paragraphs: ar
        ? [
            "الصوت والإضاءة من العناصر الأساسية التي تؤثر على وضوح الحدث وجودته.",
            "حين تكون الإضاءة والصوت مضبوطَين بشكل جيد، يصبح الحضور أكثر ارتياحاً ويبدو الحدث أكثر احترافية.",
          ]
        : [
            "Sound and lighting are fundamental elements that affect the clarity and quality of the event.",
            "When lighting and sound are well calibrated, attendees become more comfortable and the event appears more professional.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "فحص الصوت قبل 2 ساعة على الأقل", desc: "اختبر الميكروفونات والسماعات في القاعة الفعلية", palIdx: 0 },
              { label: "خريطة الإضاءة لكل مرحلة", desc: "إضاءة الافتتاح تختلف عن إضاءة الجلسات", palIdx: 1 },
              { label: "مسؤول صوت وإضاءة طوال الحدث", desc: "شخص متفرغ لمتابعة الصوت والإضاءة لحظة بلحظة", palIdx: 2 },
              { label: "خطة بديلة عند التعطل", desc: "ماذا تفعل إذا تعطل جهاز الصوت فجأة؟", palIdx: 4 },
            ]
          : [
              { label: "Sound check at least 2 hours early", desc: "Test microphones and speakers in the actual hall", palIdx: 0 },
              { label: "Lighting map for each phase", desc: "Opening lighting differs from session lighting", palIdx: 1 },
              { label: "Dedicated sound & lighting officer throughout", desc: "A person dedicated to monitoring sound and lighting moment by moment", palIdx: 2 },
              { label: "Contingency plan for failure", desc: "What do you do if the sound system suddenly breaks down?", palIdx: 4 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "البث المباشر والتسجيل" : "Live Streaming and Recording",
      paragraphs: ar
        ? [
            "البث المباشر والتسجيل يوسعان نطاق الحدث ويجعلان محتواه متاحاً لأشخاص أكثر من الموجودين في القاعة فقط.",
            "وجود هذا الجانب بشكل منظم يضيف قيمة كبيرة للحدث — يوثق العمل ويزيد من تأثيره بعد انتهائه أيضاً.",
          ]
        : [
            "Live streaming and recording expand the event's reach and make its content available to more people than just those in the hall.",
            "Having this aspect organized adds great value to the event — it documents the work and increases its impact even after it ends.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "📹", label: "اختبار الاتصال قبل البث", desc: "تأكد من سرعة الإنترنت والبث قبل ساعتين من الحدث", palIdx: 0 },
              { icon: "🎬", label: "إعداد نقاط تصوير", desc: "حدد أين ستضع الكاميرا لأفضل زاوية لكل جلسة", palIdx: 1 },
              { icon: "💾", label: "النسخ الاحتياطية", desc: "احفظ التسجيلات على أكثر من منصة", palIdx: 2 },
              { icon: "🔗", label: "مشاركة الرابط مسبقاً", desc: "وزّع رابط البث المباشر قبل يوم واحد على الأقل", palIdx: 3 },
            ]
          : [
              { icon: "📹", label: "Test connection before streaming", desc: "Confirm internet speed and stream two hours before event", palIdx: 0 },
              { icon: "🎬", label: "Set up camera positions", desc: "Identify where to place camera for best angle for each session", palIdx: 1 },
              { icon: "💾", label: "Backup copies", desc: "Save recordings on more than one platform", palIdx: 2 },
              { icon: "🔗", label: "Share link in advance", desc: "Distribute the live stream link at least one day before", palIdx: 3 },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "دعم تقنية المعلومات وإدارة العروض" : "IT Support and Presentation Management",
      paragraphs: ar
        ? [
            "دعم تقنية المعلومات يضمن أن الأجهزة والأنظمة المستخدمة داخل الحدث تعمل بشكل متصل وسليم.",
            "إدارة العروض التقديمية تعني التأكد من أن المحتوى يُعرض في الوقت المناسب وبالشكل الصحيح.",
          ]
        : [
            "IT support ensures that devices and systems used within the event work in a connected and sound manner.",
            "Presentation management means ensuring content is displayed at the right time and in the right way.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "💻 دعم IT" : "💻 IT Support",
        leftItems: ar
          ? [
              "شبكة إنترنت مخصصة ومستقلة للحدث",
              "فني تقنية متوفر طوال الحدث",
              "قائمة كل الأجهزة مع حالتها",
              "اختبار شامل قبل بدء الحدث بساعة",
            ]
          : [
              "Dedicated independent internet network for the event",
              "Technical engineer available throughout the event",
              "List of all devices with their status",
              "Comprehensive test one hour before event starts",
            ],
        rightTitle: ar ? "🖥️ إدارة العروض" : "🖥️ Presentation Mgmt",
        rightItems: ar
          ? [
              "جمع كل ملفات العروض يوم قبل الحدث",
              "توحيد صيغ الملفات (PDF + PowerPoint)",
              "ترتيب العروض وفق جدول الجلسات",
              "مراجعة كل عرض على جهاز العرض الفعلي",
            ]
          : [
              "Collect all presentation files the day before",
              "Standardize file formats (PDF + PowerPoint)",
              "Order presentations according to session schedule",
              "Review each presentation on the actual display device",
            ],
      },
      note: ar
        ? "التقنية تعمل في الخلفية — لكن حين تتعطل، تصبح هي كل شيء. استبق المشكلات دائماً."
        : "Technology works in the background — but when it fails, it becomes everything. Always get ahead of problems.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" /></svg>,
      title: ar ? "الصوت والإضاءة" : "Sound & Lighting",
      desc: ar ? "ضبط العناصر التقنية الأساسية لتجربة احترافية ومريحة." : "Calibrating fundamental technical elements for a professional and comfortable experience.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>,
      title: ar ? "البث والتسجيل" : "Streaming & Recording",
      desc: ar ? "توسيع نطاق الحدث وتوثيقه لجمهور أوسع بعد انتهائه." : "Expanding the event's reach and documenting it for a wider audience after it ends.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>,
      title: ar ? "إدارة العروض" : "Presentation Management",
      desc: ar ? "ضمان عرض المحتوى في الوقت والشكل الصحيحَين لكل جلسة." : "Ensuring content is displayed at the right time and in the right form for each session.",
    },
  ];
}

export default function Chapter56() {
  return (
    <ChapterPage
      chapterNum={5}
      sectionId="5.6"
      badge="الفصل الخامس — Chapter 5"
      title="لجنة التقنية / Technology Committee"
      subtitle="توفير البنية التقنية للحدث من صوت وإضاءة وبث مباشر ودعم تقنية المعلومات."
      chapterLabel="الفصل الخامس — مسؤوليات الفريق"
      backPath="/guidebook/chapter-5/technology"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-5/public-relations", label: "5.5 العلاقات العامة / Public Relations" }}
      nextChapter={{ path: "/guidebook/chapter-5/gala", label: "5.7 حفل التخرج / Gala" }}
    />
  );
}
