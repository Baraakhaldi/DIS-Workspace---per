import ChapterPage, { Slide, IntroCard } from "./chapter-page";

function getSlides(lang: string): Slide[] {
  const ar = lang === "ar";
  return [
    {
      num: 1,
      title: ar ? "لجنة التسويق — منح الحدث حضوره" : "Marketing Committee — Giving the Event Its Presence",
      paragraphs: ar
        ? [
            "التسويق هو الجهة التي تمنح الحدث حضوره وتساعد على إيصاله للجمهور بالشكل الصحيح.",
            "التسويق ليس مجرد شكل خارجي — بل جزء أساسي من نجاح الفكرة وانتشارها.",
          ]
        : [
            "Marketing is the body that gives the event its presence and helps deliver it to the audience in the right way.",
            "Marketing is not just an external appearance — it's a fundamental part of the idea's success and spread.",
          ],
      visual: {
        kind: "cards",
        items: ar
          ? [
              { icon: "📢", label: "الترويج", desc: "إيصال فكرة الحدث للجمهور المستهدف", palIdx: 0 },
              { icon: "🎨", label: "الهوية البصرية", desc: "شخصية الحدث البصرية المميزة والمتسقة", palIdx: 1 },
              { icon: "✏️", label: "التصميم الإبداعي", desc: "تحويل الفكرة إلى محتوى بصري جذاب", palIdx: 2 },
              { icon: "🏃", label: "التسويق الميداني", desc: "الوصول المباشر للجمهور في الواقع", palIdx: 3 },
            ]
          : [
              { icon: "📢", label: "Promotion", desc: "Delivering the event idea to the target audience", palIdx: 0 },
              { icon: "🎨", label: "Visual Identity", desc: "Distinctive and consistent visual personality for the event", palIdx: 1 },
              { icon: "✏️", label: "Creative Design", desc: "Converting the idea into attractive visual content", palIdx: 2 },
              { icon: "🏃", label: "Field Marketing", desc: "Direct reach to the audience in reality", palIdx: 3 },
            ],
      },
    },
    {
      num: 2,
      title: ar ? "الترويج للفعالية — الوصول إلى الجمهور" : "Event Promotion — Reaching the Audience",
      paragraphs: ar
        ? [
            "الترويج للفعالية يعني إيصال فكرة الحدث للناس بطريقة تجعلهم يفهمون قيمته ويهتمون به.",
            "كلما كان الترويج أقوى وأكثر وضوحاً، زادت فرصة وصول الحدث إلى الفئة الصحيحة من الجمهور.",
          ]
        : [
            "Event promotion means delivering the event idea to people in a way that makes them understand its value and care about it.",
            "The stronger and clearer the promotion, the greater the chance the event reaches the right audience segment.",
          ],
      visual: {
        kind: "bullets",
        items: ar
          ? [
              { label: "تحديد الجمهور المستهدف بدقة", desc: "من هو الشخص الذي تريد أن يحضر وما الذي يهمه؟", palIdx: 0 },
              { label: "اختيار القنوات المناسبة", desc: "أين يتواجد جمهورك؟ اجتمع معهم هناك", palIdx: 1 },
              { label: "رسالة واضحة ومقنعة", desc: "لماذا يجب أن يأتوا؟ اجعل الإجابة واضحة في أول 3 ثوانٍ", palIdx: 2 },
              { label: "التوقيت الصحيح للإعلان", desc: "ابدأ الترويج مبكراً وأنهِه بذروة قبيل الحدث مباشرة", palIdx: 3 },
            ]
          : [
              { label: "Precisely identify the target audience", desc: "Who is the person you want to attend and what matters to them?", palIdx: 0 },
              { label: "Choose the right channels", desc: "Where is your audience? Meet them there", palIdx: 1 },
              { label: "Clear and compelling message", desc: "Why should they come? Make the answer clear in the first 3 seconds", palIdx: 2 },
              { label: "Right announcement timing", desc: "Start promotion early and peak just before the event", palIdx: 3 },
            ],
      },
    },
    {
      num: 3,
      title: ar ? "الهوية البصرية والعلامة التجارية" : "Visual Identity and Branding",
      paragraphs: ar
        ? [
            "الهوية البصرية هي ما يجعل الحدث مميزاً ومفهوماً من أول نظرة.",
            "وجود هوية واضحة يساعد الجمهور على التعرف على الحدث بسهولة، ويمنح المشروع طابعاً احترافياً ومتسقاً.",
          ]
        : [
            "Visual identity is what makes the event distinctive and understood at first glance.",
            "Having a clear identity helps the audience easily recognize the event and gives the project a professional and consistent character.",
          ],
      visual: {
        kind: "info-box",
        items: ar
          ? [
              { icon: "🎨", label: "الألوان الرئيسية", desc: "لوح ألوان محدد يُستخدم في جميع المواد دون استثناء", palIdx: 0 },
              { icon: "🖋️", label: "الخطوط والتايبوغرافي", desc: "خط رئيسي وثانوي متسقان في كل المنشورات", palIdx: 1 },
              { icon: "🏷️", label: "الشعار ورسالة الحدث", desc: "يجب أن يظهر بنفس الشكل في كل مكان", palIdx: 2 },
              { icon: "📐", label: "قوالب التصميم", desc: "إنشاء قوالب لكل نوع منشور يضمن الاتساق", palIdx: 3 },
            ]
          : [
              { icon: "🎨", label: "Primary Colors", desc: "A defined color palette used in all materials without exception", palIdx: 0 },
              { icon: "🖋️", label: "Fonts and Typography", desc: "Consistent primary and secondary fonts across all publications", palIdx: 1 },
              { icon: "🏷️", label: "Logo and Event Message", desc: "Must appear in the same form everywhere", palIdx: 2 },
              { icon: "📐", label: "Design Templates", desc: "Creating templates for each post type ensures consistency", palIdx: 3 },
            ],
        },
    },
    {
      num: 4,
      title: ar ? "التصميم الإبداعي والتسويق الميداني" : "Creative Design and Field Marketing",
      paragraphs: ar
        ? [
            "الإبداع في التسويق لا يعني الشكل المختلف فقط — بل يعني الوصول إلى صيَغ تجعل الجمهور يتفاعل مع المحتوى ويفهمه بسرعة.",
            "التسويق الميداني هو الجانب الذي يظهر فيه الحدث في الواقع وليس فقط عبر المنصات الرقمية.",
          ]
        : [
            "Creativity in marketing doesn't just mean different appearance — it means reaching formats that make the audience engage with content and understand it quickly.",
            "Field marketing is the aspect where the event appears in reality, not just through digital platforms.",
          ],
      visual: {
        kind: "comparison",
        leftTitle: ar ? "🎨 التصميم الإبداعي" : "🎨 Creative Design",
        leftItems: ar
          ? [
              "بوسترات تجذب الانتباه في ثانية",
              "فيديوهات قصيرة تشرح الفكرة بسرعة",
              "محتوى تفاعلي يشجع على المشاركة",
              "إنفوجرافيك يبسّط المعلومات المعقدة",
            ]
          : [
              "Posters that attract attention in one second",
              "Short videos that explain the idea quickly",
              "Interactive content that encourages participation",
              "Infographics that simplify complex information",
            ],
        rightTitle: ar ? "🏃 التسويق الميداني" : "🏃 Field Marketing",
        rightItems: ar
          ? [
              "طاولات ترويجية في الأماكن المزدحمة",
              "توزيع مواد مطبوعة في الأوقات المناسبة",
              "حضور في الفعاليات الأخرى للترويج",
              "التنسيق مع الأصدقاء والشبكات الشخصية",
            ]
          : [
              "Promotional tables in crowded places",
              "Distributing printed materials at appropriate times",
              "Presence at other events for promotion",
              "Coordination with friends and personal networks",
            ],
      },
      note: ar
        ? "التسويق الجيد ينسجم بين رسالته الرقمية ورسالته الميدانية — الاثنان يكملان بعضهما."
        : "Good marketing harmonizes between its digital and field message — the two complement each other.",
    },
  ];
}

function getIntroCards(lang: string): IntroCard[] {
  const ar = lang === "ar";
  return [
    {
      palIdx: 0,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>,
      title: ar ? "الترويج الفعّال" : "Effective Promotion",
      desc: ar ? "إيصال رسالة الحدث للجمهور المستهدف بالطريقة والوقت الصحيحَين." : "Delivering the event message to the target audience at the right time and way.",
    },
    {
      palIdx: 1,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10" /><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32" /></svg>,
      title: ar ? "الهوية البصرية" : "Visual Identity",
      desc: ar ? "بناء شخصية بصرية مميزة ومتسقة تجعل الحدث لا يُنسى." : "Building a distinctive and consistent visual character that makes the event unforgettable.",
    },
    {
      palIdx: 2,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 19l7-7 3 3-7 7-3-3z" /><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /><path d="M2 2l7.586 7.586" /><circle cx="11" cy="11" r="2" /></svg>,
      title: ar ? "التصميم الإبداعي" : "Creative Design",
      desc: ar ? "تحويل الأفكار إلى محتوى بصري يجذب ويُقنع ويُشجع على المشاركة." : "Transforming ideas into visual content that attracts, convinces, and encourages participation.",
    },
    {
      palIdx: 3,
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3" /><path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" /></svg>,
      title: ar ? "التسويق الميداني" : "Field Marketing",
      desc: ar ? "الوصول المباشر للجمهور في بيئتهم الحقيقية خارج الفضاء الرقمي." : "Directly reaching the audience in their real environment outside the digital space.",
    },
  ];
}

export default function Chapter54() {
  return (
    <ChapterPage
      chapterNum={5}
      sectionId="5.4"
      badge="الفصل الخامس — Chapter 5"
      title="لجنة التسويق / Marketing Committee"
      subtitle="الترويج للحدث وبناء هويته البصرية وتنفيذ الحملات التسويقية الميدانية والرقمية."
      chapterLabel="الفصل الخامس — مسؤوليات الفريق"
      backPath="/guidebook/chapter-5/marketing"
      getSlides={getSlides}
      getIntroCards={getIntroCards}
      prevChapter={{ path: "/guidebook/chapter-5/logistics", label: "5.3 اللوجستيات / Logistics" }}
      nextChapter={{ path: "/guidebook/chapter-5/public-relations", label: "5.5 العلاقات العامة / Public Relations" }}
    />
  );
}
