import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "لجنة العلاقات العامة — صورة الحدث أمام الجمهور" : "Public Relations Committee — Event Image Before the Audience",
      paragraphs: ar
        ? [
            "العلاقات العامة هي الجهة التي تحافظ على صورة الحدث أمام الجمهور، وتساعد على بناء الانطباع الصحيح عنه.",
            "قائد هذه اللجنة يحتاج أن يكون واعياً بأن أي تواصل خارجي قد يؤثر مباشرة على سمعة المشروع.",
          ]
        : [
            "Public Relations is the body that maintains the event's image before the audience and helps build the right impression about it.",
            "The leader of this committee needs to be aware that any external communication can directly affect the project's reputation.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "🌟", label: "الصورة والسمعة", desc: "بناء انطباع إيجابي ومستدام عن الحدث", palIdx: 0 },
              { icon: "📰", label: "العلاقات الإعلامية", desc: "التواصل المنظم مع وسائل الإعلام", palIdx: 1 },
              { icon: "📄", label: "المواد الصحفية", desc: "تقديم الحدث بشكل رسمي وواضح", palIdx: 2 },
              { icon: "🎤", label: "شؤون المتحدثين", desc: "إدارة ضيوف الحدث والمتحدثين", palIdx: 3 },
            ]
          : [
              { icon: "🌟", label: "Image & Reputation", desc: "Building a positive and lasting impression of the event", palIdx: 0 },
              { icon: "📰", label: "Media Relations", desc: "Organized communication with media outlets", palIdx: 1 },
              { icon: "📄", label: "Press Materials", desc: "Presenting the event officially and clearly", palIdx: 2 },
              { icon: "🎤", label: "Speakers Affairs", desc: "Managing event guests and speakers", palIdx: 3 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "صورة الحدث وسمعته" : "Event Image and Reputation",
      paragraphs: ar
        ? [
            "صورة الحدث وسمعته من أهم الأمور التي تعمل عليها العلاقات العامة.",
            "حين تكون الصورة العامة جيدة، يصبح من الأسهل كسب الثقة والاهتمام والدعم من الجمهور.",
          ]
        : [
            "The event's image and reputation are among the most important things public relations works on.",
            "When the general image is good, it becomes easier to gain trust, interest, and support from the audience.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "الاتساق في الرسائل", desc: "كل ما يُقال عن الحدث يجب أن يكون متسقاً ومتوافقاً", palIdx: 0 },
              { label: "الاستجابة السريعة", desc: "أي سؤال أو شكوى يجب أن يُجاب عليها بسرعة واحترافية", palIdx: 1 },
              { label: "الحضور الرقمي المنظم", desc: "صفحات الحدث على منصات التواصل تعكس احترافية الفريق", palIdx: 2 },
              { label: "قصص النجاح", desc: "شارك قصص الأثر الإيجابي للمبادرات السابقة لبناء الثقة", palIdx: 3 },
            ]
          : [
              { label: "Message Consistency", desc: "Everything said about the event must be consistent and aligned", palIdx: 0 },
              { label: "Quick Response", desc: "Any question or complaint must be answered quickly and professionally", palIdx: 1 },
              { label: "Organized Digital Presence", desc: "Event pages on social media platforms reflect team professionalism", palIdx: 2 },
              { label: "Success Stories", desc: "Share positive impact stories from previous initiatives to build trust", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "العلاقات الإعلامية والبيانات الصحفية" : "Media Relations and Press Releases",
      paragraphs: ar
        ? [
            "العلاقات الإعلامية والتغطية الصحفية تساعد على إيصال الحدث إلى خارج نطاق الفريق المباشر.",
            "البيانات الصحفية والمواد الإعلامية هي الأدوات التي تساعد في تقديم الحدث بشكل رسمي وواضح.",
          ]
        : [
            "Media relations and press coverage help deliver the event beyond the direct team's reach.",
            "Press releases and media materials are the tools that help present the event formally and clearly.",
          ],
      visual: {
        kind: "stepper",
        items: ar
          ? [
              { label: "تحديد الجهات الإعلامية المستهدفة", desc: "من هي وسائل الإعلام التي تصل لجمهورك المستهدف؟" },
              { label: "كتابة بيان صحفي واضح", desc: "من هو؟ ماذا؟ متى؟ أين؟ لماذا؟ — كل التفاصيل في فقرة واحدة" },
              { label: "إرسال الدعوات الإعلامية", desc: "ادعُ وسائل الإعلام مبكراً مع جدول واضح للتغطية" },
              { label: "توفير مواد الصحفيين", desc: "حزمة مكتوبة: صور، بيانات، معلومات الفريق، وإنجازات سابقة" },
            ]
          : [
              { label: "Identify target media outlets", desc: "Which media outlets reach your target audience?" },
              { label: "Write a clear press release", desc: "Who? What? When? Where? Why? — all details in one paragraph" },
              { label: "Send media invitations", desc: "Invite media outlets early with a clear coverage schedule" },
              { label: "Provide journalist materials", desc: "Written kit: photos, data, team information, and past achievements" },
            ],
      },
    },
    {
      num: 4,
      title: ar ? "شؤون المتحدثين" : "Speakers Affairs",
      paragraphs: ar
        ? [
            "شؤون المتحدثين جزء مهم من العلاقات العامة، لأن المتحدث يمثل جزءاً من رسالة الحدث أمام الآخرين.",
            "وجود تنظيم جيد في هذا الجزء يساعد على إبراز الحدث بشكل أقوى ويمنع أي تضارب في الرسائل أو الانطباعات.",
          ]
        : [
            "Speakers affairs is an important part of public relations, because the speaker represents part of the event's message before others.",
            "Good organization in this area helps highlight the event more strongly and prevents any conflict in messages or impressions.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "📝", label: "اختيار المتحدثين", desc: "من يتوافق مع رسالة الحدث ويضيف قيمة حقيقية للحضور", palIdx: 0 },
              { icon: "📬", label: "التواصل الرسمي", desc: "دعوة رسمية واضحة تتضمن كل التفاصيل اللوجستية", palIdx: 1 },
              { icon: "🎯", label: "تنسيق المحتوى", desc: "التأكد من أن رسائل المتحدثين تتكامل ولا تتعارض", palIdx: 2 },
              { icon: "🤝", label: "استضافة المتحدثين", desc: "الاستقبال الجيد يترك أثراً إيجابياً يمتد لمبادرات قادمة", palIdx: 3 },
            ]
          : [
              { icon: "📝", label: "Speaker Selection", desc: "Who aligns with the event's message and adds real value to attendees", palIdx: 0 },
              { icon: "📬", label: "Formal Communication", desc: "Clear official invitation including all logistical details", palIdx: 1 },
              { icon: "🎯", label: "Content Coordination", desc: "Ensuring speakers' messages complement rather than conflict", palIdx: 2 },
              { icon: "🤝", label: "Speaker Hospitality", desc: "Good reception leaves a positive impression that extends to future initiatives", palIdx: 3 },
            ],
      },
      note: ar
        ? "العلاقات العامة الجيدة تعمل قبل الحدث وأثناءه وبعده — ليست مجرد نشاط يوم الحدث."
        : "Good public relations works before, during, and after the event — it's not just a day-of-event activity.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
      title: ar ? "صورة الحدث" : "Event Image",
      desc: ar ? "بناء انطباع إيجابي ومتسق عن الحدث لدى الجمهور." : "Building a positive and consistent impression of the event for the audience.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" /><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z" /></svg>,
      title: ar ? "البيانات الصحفية" : "Press Releases",
      desc: ar ? "تقديم الحدث رسمياً لوسائل الإعلام بأسلوب واضح ومؤثر." : "Formally presenting the event to media outlets in a clear and impactful way.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="4" /><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" /></svg>,
      title: ar ? "شؤون المتحدثين" : "Speakers Affairs",
      desc: ar ? "إدارة ضيوف الحدث والمتحدثين بأسلوب احترافي يعكس جودة المبادرة." : "Managing event guests and speakers professionally to reflect initiative quality.",
    },
  ];
}

export default function Chapter55() {
  return (
    <ChapterPage
      chapterNum={5}
      sectionId="5.5"
      badge="الفصل الخامس — Chapter 5"
      title="لجنة العلاقات العامة / Public Relations Committee"
      subtitle="إدارة صورة الحدث وعلاقاته الإعلامية وضمان تغطية إعلامية واسعة وإيجابية."
      chapterLabel="الفصل الخامس — مسؤوليات الفريق"
      backPath="/guidebook/chapter-5/public-relations"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-5/marketing", label: "5.4 التسويق / Marketing" }}
      nextChapter={{ path: "/guidebook/chapter-5/technology", label: "5.6 التكنولوجيا / Technology" }}
    />
  );
}
