// =============================================================================
// Track display catalog. Counts, progress, status, and task lists are
// computed from real database data — this file only carries stable display
// metadata (name, icon, color, purpose blurb, suggested internal teams).
// =============================================================================

export interface TrackData {
  key: string;
  nameAr: string;
  nameEn: string;
  icon: string;
  color: string;
  purposeAr: string;
  purposeEn: string;
  internalTeamsAr: string[];
  internalTeamsEn: string[];
}

export const TRACK_PLACEHOLDER_DATA: Record<string, TrackData> = {
  marketing: {
    key: "marketing",
    nameAr: "التسويق",
    nameEn: "Marketing",
    icon: "📣",
    color: "#e87c3e",
    purposeAr: "يُعنى مسار التسويق بالترويج للمبادرة وبناء هويتها البصرية وزيادة وصولها إلى الجمهور المستهدف عبر القنوات الرقمية والتقليدية.",
    purposeEn: "The marketing track promotes the initiative, builds its visual identity, and expands its reach to the target audience through digital and traditional channels.",
    internalTeamsAr: ["فريق التصميم الجرافيكي", "فريق وسائل التواصل الاجتماعي", "فريق الإعلانات والترويج", "فريق تجربة المستخدم"],
    internalTeamsEn: ["Graphic Design Team", "Social Media Team", "Advertising & Promotion Team", "User Experience Team"],
  },
  operations: {
    key: "operations",
    nameAr: "العمليات",
    nameEn: "Operations",
    icon: "⚙️",
    color: "#4c8ef7",
    purposeAr: "يُشرف مسار العمليات على التنسيق اليومي بين المسارات المختلفة وضمان سير العمل بانسيابية، ومتابعة الجداول الزمنية وحل العقبات التشغيلية.",
    purposeEn: "The operations track oversees daily coordination between different tracks, ensures smooth workflow, follows up on timelines, and resolves operational obstacles.",
    internalTeamsAr: ["فريق التنسيق الداخلي", "فريق إدارة المخاطر", "فريق ضمان الجودة", "فريق التوثيق"],
    internalTeamsEn: ["Internal Coordination Team", "Risk Management Team", "Quality Assurance Team", "Documentation Team"],
  },
  logistics: {
    key: "logistics",
    nameAr: "اللوجستيات",
    nameEn: "Logistics",
    icon: "🚚",
    color: "#2ecc71",
    purposeAr: "يتولى مسار اللوجستيات تأمين المكان والمعدات والخدمات اللازمة لتنفيذ الفعالية، بما في ذلك الترتيبات العملية ومتابعة الموردين.",
    purposeEn: "The logistics track secures the venue, equipment, and services needed for the event, including practical arrangements and vendor follow-up.",
    internalTeamsAr: ["فريق الحجوزات والمكان", "فريق المعدات والتجهيزات", "فريق الضيافة والاستقبال", "فريق التنقلات"],
    internalTeamsEn: ["Venue & Bookings Team", "Equipment & Setup Team", "Hospitality & Reception Team", "Transportation Team"],
  },
  finance: {
    key: "finance",
    nameAr: "المالية",
    nameEn: "Finance",
    icon: "💰",
    color: "#f39c12",
    purposeAr: "يتولى مسار المالية إعداد الميزانية ومتابعة الإنفاق وضمان الشفافية المالية، إضافةً إلى معالجة طلبات الصرف وإعداد التقارير المالية.",
    purposeEn: "The finance track manages budget preparation, spending follow-up, and financial transparency, in addition to processing disbursement requests and preparing financial reports.",
    internalTeamsAr: ["فريق الميزانية والتخطيط", "فريق المشتريات", "فريق التقارير المالية"],
    internalTeamsEn: ["Budget & Planning Team", "Procurement Team", "Financial Reporting Team"],
  },
  public_relations: {
    key: "public_relations",
    nameAr: "العلاقات العامة",
    nameEn: "Public Relations",
    icon: "🤝",
    color: "#9b59b6",
    purposeAr: "يُعنى مسار العلاقات العامة ببناء علاقات مثمرة مع الجهات الخارجية والإعلام، والتواصل مع الجمهور، وإدارة صورة المبادرة لدى المجتمع.",
    purposeEn: "The public relations track builds productive relationships with external entities and media, communicates with the public, and manages the initiative's community image.",
    internalTeamsAr: ["فريق الإعلام والصحافة", "فريق العلاقات الخارجية", "فريق المجتمع والمستفيدين"],
    internalTeamsEn: ["Media & Press Team", "External Relations Team", "Community & Beneficiaries Team"],
  },
  tech: {
    key: "tech",
    nameAr: "التقنية",
    nameEn: "Tech",
    icon: "💻",
    color: "#1abc9c",
    purposeAr: "يتولى مسار التقنية توفير الحلول التقنية اللازمة للمبادرة، من تطوير منصات التسجيل والمواقع، إلى إدارة البنية التحتية التقنية للفعالية.",
    purposeEn: "The tech track provides necessary technical solutions for the initiative, from developing registration platforms and websites to managing the technical infrastructure of the event.",
    internalTeamsAr: ["فريق تطوير الويب", "فريق الشبكات والبنية التحتية", "فريق دعم تقنية المعلومات"],
    internalTeamsEn: ["Web Development Team", "Network & Infrastructure Team", "IT Support Team"],
  },
  event_design: {
    key: "event_design",
    nameAr: "تصميم الفعاليات",
    nameEn: "Event Design",
    icon: "🎨",
    color: "#e74c3c",
    purposeAr: "يُشرف مسار تصميم الفعاليات على التخطيط الإبداعي للتجربة الشاملة، من تصميم الفضاء وتدفق الحضور إلى تنظيم البرنامج وتجارب المشاركين.",
    purposeEn: "The event design track oversees the creative planning of the overall experience, from space design and attendee flow to program organization and participant experiences.",
    internalTeamsAr: ["فريق تصميم المكان", "فريق تجربة المشاركين", "فريق البرنامج والأجندة"],
    internalTeamsEn: ["Venue Design Team", "Participant Experience Team", "Program & Agenda Team"],
  },
  sponsorship: {
    key: "sponsorship",
    nameAr: "الرعاية",
    nameEn: "Sponsorship",
    icon: "🏆",
    color: "#f1c40f",
    purposeAr: "يُعنى مسار الرعاية باستقطاب الداعمين والرعاة من القطاع الخاص والحكومي، وإعداد حزم الرعاية وإدارة علاقات الرعاة طوال دورة حياة المبادرة.",
    purposeEn: "The sponsorship track attracts supporters and sponsors from the private and government sectors, prepares sponsorship packages, and manages sponsor relationships throughout the initiative lifecycle.",
    internalTeamsAr: ["فريق استقطاب الرعاة", "فريق إدارة علاقات الرعاة", "فريق الحزم والعروض"],
    internalTeamsEn: ["Sponsor Acquisition Team", "Sponsor Relations Team", "Packages & Proposals Team"],
  },
  ticketing: {
    key: "ticketing",
    nameAr: "التذاكر",
    nameEn: "Ticketing",
    icon: "🎫",
    color: "#3498db",
    purposeAr: "يُدير مسار التذاكر عملية التسجيل وإصدار التذاكر وإدارة الحضور، بما يشمل أنظمة التحقق والتذاكر الإلكترونية وتجربة الدخول.",
    purposeEn: "The ticketing track manages registration, ticket issuance, and attendance management, including verification systems, digital tickets, and entry experience.",
    internalTeamsAr: ["فريق التسجيل الإلكتروني", "فريق التحقق والدخول", "فريق خدمة الحضور"],
    internalTeamsEn: ["Online Registration Team", "Verification & Entry Team", "Attendee Service Team"],
  },
  volunteer_management: {
    key: "volunteer_management",
    nameAr: "إدارة المتطوعين",
    nameEn: "Volunteer Management",
    icon: "🙋",
    color: "#27ae60",
    purposeAr: "يُنظّم مسار إدارة المتطوعين استقطاب المتطوعين وتدريبهم وتوزيعهم على المهام، ومتابعة أدائهم وتقديم الشكر والتقدير لجهودهم.",
    purposeEn: "The volunteer management track organizes volunteer recruitment, training, and task assignment, while monitoring performance and recognizing their efforts.",
    internalTeamsAr: ["فريق استقطاب المتطوعين", "فريق التدريب والتأهيل", "فريق جدولة الشيفتات", "فريق تكريم المتطوعين"],
    internalTeamsEn: ["Volunteer Recruitment Team", "Training & Onboarding Team", "Shift Scheduling Team", "Volunteer Recognition Team"],
  },
  media: {
    key: "media",
    nameAr: "الإعلام",
    nameEn: "Media",
    icon: "📷",
    color: "#e67e22",
    purposeAr: "يتولى مسار الإعلام توثيق الفعالية عبر التصوير والتصوير المرئي، وإنتاج المحتوى الإعلامي، وتغطية الفعاليات بشكل احترافي.",
    purposeEn: "The media track documents the event through photography and videography, produces media content, and covers events professionally.",
    internalTeamsAr: ["فريق التصوير الفوتوغرافي", "فريق التصوير المرئي والإنتاج", "فريق البث المباشر"],
    internalTeamsEn: ["Photography Team", "Videography & Production Team", "Live Streaming Team"],
  },
  content: {
    key: "content",
    nameAr: "المحتوى",
    nameEn: "Content",
    icon: "✍️",
    color: "#8e44ad",
    purposeAr: "يُنشئ مسار المحتوى المواد الكتابية والمرئية للمبادرة، من المنشورات والمقالات إلى النصوص الإعلانية وسيناريوهات الفيديو.",
    purposeEn: "The content track creates written and visual materials for the initiative, from posts and articles to advertising copy and video scripts.",
    internalTeamsAr: ["فريق الكتابة والتحرير", "فريق إنشاء المحتوى الرقمي", "فريق الترجمة والتوطين"],
    internalTeamsEn: ["Writing & Editing Team", "Digital Content Creation Team", "Translation & Localization Team"],
  },
  partnerships: {
    key: "partnerships",
    nameAr: "الشراكات",
    nameEn: "Partnerships",
    icon: "🌐",
    color: "#16a085",
    purposeAr: "يُركّز مسار الشراكات على بناء تحالفات استراتيجية مع المنظمات والجهات الجامعية والخارجية لتعزيز أثر المبادرة وتوسيع نطاقها.",
    purposeEn: "The partnerships track focuses on building strategic alliances with organizations and university and external entities to enhance the initiative's impact and expand its reach.",
    internalTeamsAr: ["فريق الشراكات الجامعية", "فريق الشراكات الخارجية", "فريق إدارة الاتفاقيات"],
    internalTeamsEn: ["University Partnerships Team", "External Partnerships Team", "Agreement Management Team"],
  },
  other: {
    key: "other",
    nameAr: "أخرى",
    nameEn: "Other",
    icon: "📋",
    color: "#7f8c8d",
    purposeAr: "يشمل هذا المسار المهام والأنشطة المتنوعة التي لا تندرج ضمن المسارات الأخرى، ويتم تخصيصه بحسب طبيعة المبادرة.",
    purposeEn: "This track encompasses diverse tasks and activities that don't fall under other tracks, customized according to the initiative's nature.",
    internalTeamsAr: ["فريق الدعم العام", "فريق المهام المتنوعة"],
    internalTeamsEn: ["General Support Team", "Miscellaneous Tasks Team"],
  },
};
