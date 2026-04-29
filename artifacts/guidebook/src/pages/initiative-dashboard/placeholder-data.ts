// =============================================================================
// PLACEHOLDER DATA — for development/demo purposes only
// Replace with real API data once the backend supports it
// =============================================================================

export interface SampleTask {
  id: string;
  titleAr: string;
  titleEn: string;
  status: "pending" | "in_progress" | "done";
  roleAr: string;
  roleEn: string;
}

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
  sampleTasks: SampleTask[];
  taskCount: number;
  progress: number;
  status: "active" | "setting_up";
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
    sampleTasks: [
      { id: "m1", titleAr: "إعداد خطة التسويق", titleEn: "Prepare marketing plan", status: "done", roleAr: "قائد مسار التسويق", roleEn: "Marketing Track Lead" },
      { id: "m2", titleAr: "تصميم الهوية البصرية", titleEn: "Design visual identity", status: "in_progress", roleAr: "مصمم جرافيك", roleEn: "Graphic Designer" },
      { id: "m3", titleAr: "جدولة منشورات السوشال ميديا", titleEn: "Schedule social media posts", status: "pending", roleAr: "مدير وسائل التواصل", roleEn: "Social Media Manager" },
      { id: "m4", titleAr: "إطلاق الحملة الترويجية", titleEn: "Launch promotional campaign", status: "pending", roleAr: "قائد مسار التسويق", roleEn: "Marketing Track Lead" },
    ],
    taskCount: 12,
    progress: 35,
    status: "active",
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
    sampleTasks: [
      { id: "o1", titleAr: "إعداد خطة العمليات الشاملة", titleEn: "Prepare comprehensive operations plan", status: "done", roleAr: "قائد العمليات", roleEn: "Operations Lead" },
      { id: "o2", titleAr: "تحديد نقاط التنسيق بين الفرق", titleEn: "Define inter-team coordination points", status: "in_progress", roleAr: "منسق العمليات", roleEn: "Operations Coordinator" },
      { id: "o3", titleAr: "إعداد تقرير المتابعة الأسبوعي", titleEn: "Prepare weekly progress report", status: "pending", roleAr: "منسق العمليات", roleEn: "Operations Coordinator" },
    ],
    taskCount: 9,
    progress: 55,
    status: "active",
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
    sampleTasks: [
      { id: "l1", titleAr: "حجز قاعة الفعالية", titleEn: "Book event venue", status: "done", roleAr: "قائد اللوجستيات", roleEn: "Logistics Lead" },
      { id: "l2", titleAr: "تأمين معدات الصوت والإضاءة", titleEn: "Secure audio and lighting equipment", status: "in_progress", roleAr: "مسؤول التجهيزات", roleEn: "Equipment Officer" },
      { id: "l3", titleAr: "تنسيق خدمات الضيافة", titleEn: "Coordinate hospitality services", status: "pending", roleAr: "مسؤول الضيافة", roleEn: "Hospitality Officer" },
    ],
    taskCount: 14,
    progress: 40,
    status: "active",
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
    sampleTasks: [
      { id: "f1", titleAr: "إعداد الميزانية التفصيلية", titleEn: "Prepare detailed budget", status: "done", roleAr: "قائد المالية", roleEn: "Finance Lead" },
      { id: "f2", titleAr: "رفع طلبات الصرف المعلقة", titleEn: "Submit pending disbursement requests", status: "in_progress", roleAr: "مسؤول المشتريات", roleEn: "Procurement Officer" },
      { id: "f3", titleAr: "مراجعة الفواتير والمستلزمات", titleEn: "Review invoices and supplies", status: "pending", roleAr: "محاسب المبادرة", roleEn: "Initiative Accountant" },
    ],
    taskCount: 8,
    progress: 60,
    status: "active",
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
    sampleTasks: [
      { id: "pr1", titleAr: "إعداد البيان الصحفي للمبادرة", titleEn: "Prepare initiative press release", status: "in_progress", roleAr: "قائد العلاقات العامة", roleEn: "PR Lead" },
      { id: "pr2", titleAr: "التنسيق مع وسائل الإعلام الجامعية", titleEn: "Coordinate with university media", status: "pending", roleAr: "مسؤول الإعلام", roleEn: "Media Officer" },
      { id: "pr3", titleAr: "بناء قاعدة بيانات الجهات الخارجية", titleEn: "Build external entities database", status: "pending", roleAr: "مسؤول العلاقات", roleEn: "Relations Officer" },
    ],
    taskCount: 7,
    progress: 25,
    status: "setting_up",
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
    sampleTasks: [
      { id: "t1", titleAr: "تطوير موقع التسجيل", titleEn: "Develop registration website", status: "in_progress", roleAr: "مطور ويب", roleEn: "Web Developer" },
      { id: "t2", titleAr: "إعداد بنية تحتية الشبكة للفعالية", titleEn: "Set up event network infrastructure", status: "pending", roleAr: "مهندس شبكات", roleEn: "Network Engineer" },
      { id: "t3", titleAr: "اختبار الأنظمة قبل الإطلاق", titleEn: "Test systems before launch", status: "pending", roleAr: "مهندس جودة", roleEn: "QA Engineer" },
    ],
    taskCount: 10,
    progress: 30,
    status: "setting_up",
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
    sampleTasks: [
      { id: "ed1", titleAr: "وضع مخطط تدفق الحضور", titleEn: "Create attendee flow diagram", status: "done", roleAr: "مصمم الفعاليات", roleEn: "Event Designer" },
      { id: "ed2", titleAr: "تصميم تجربة المشاركين", titleEn: "Design participant experience", status: "in_progress", roleAr: "مصمم تجربة", roleEn: "Experience Designer" },
      { id: "ed3", titleAr: "تطوير الأجندة التفصيلية", titleEn: "Develop detailed agenda", status: "pending", roleAr: "منسق البرنامج", roleEn: "Program Coordinator" },
    ],
    taskCount: 11,
    progress: 45,
    status: "active",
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
    sampleTasks: [
      { id: "s1", titleAr: "إعداد حزم الرعاية", titleEn: "Prepare sponsorship packages", status: "done", roleAr: "قائد الرعاية", roleEn: "Sponsorship Lead" },
      { id: "s2", titleAr: "التواصل مع الرعاة المحتملين", titleEn: "Contact potential sponsors", status: "in_progress", roleAr: "مسؤول استقطاب الرعاة", roleEn: "Sponsor Acquisition Officer" },
      { id: "s3", titleAr: "متابعة الاتفاقيات الموقعة", titleEn: "Follow up on signed agreements", status: "pending", roleAr: "مسؤول علاقات الرعاة", roleEn: "Sponsor Relations Officer" },
    ],
    taskCount: 6,
    progress: 50,
    status: "active",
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
    sampleTasks: [
      { id: "tk1", titleAr: "إطلاق منصة التسجيل", titleEn: "Launch registration platform", status: "in_progress", roleAr: "قائد التذاكر", roleEn: "Ticketing Lead" },
      { id: "tk2", titleAr: "إعداد نظام التحقق عند الدخول", titleEn: "Set up entry verification system", status: "pending", roleAr: "مسؤول التقنية", roleEn: "Tech Officer" },
    ],
    taskCount: 5,
    progress: 20,
    status: "setting_up",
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
    sampleTasks: [
      { id: "v1", titleAr: "نشر إعلان التطوع", titleEn: "Post volunteer announcement", status: "done", roleAr: "قائد المتطوعين", roleEn: "Volunteer Lead" },
      { id: "v2", titleAr: "مراجعة طلبات التطوع", titleEn: "Review volunteer applications", status: "in_progress", roleAr: "منسق المتطوعين", roleEn: "Volunteer Coordinator" },
      { id: "v3", titleAr: "جدولة شيفتات المتطوعين", titleEn: "Schedule volunteer shifts", status: "pending", roleAr: "منسق الجداول", roleEn: "Schedule Coordinator" },
      { id: "v4", titleAr: "إعداد برنامج التدريب", titleEn: "Prepare training program", status: "pending", roleAr: "مدرب المتطوعين", roleEn: "Volunteer Trainer" },
    ],
    taskCount: 13,
    progress: 40,
    status: "active",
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
    sampleTasks: [
      { id: "me1", titleAr: "تجهيز معدات التصوير", titleEn: "Prepare photography equipment", status: "in_progress", roleAr: "مدير الإعلام", roleEn: "Media Manager" },
      { id: "me2", titleAr: "إعداد خطة التغطية الإعلامية", titleEn: "Prepare media coverage plan", status: "pending", roleAr: "منسق الإعلام", roleEn: "Media Coordinator" },
      { id: "me3", titleAr: "إنتاج فيلم قصير عن المبادرة", titleEn: "Produce a short film about the initiative", status: "pending", roleAr: "منتج مرئي", roleEn: "Video Producer" },
    ],
    taskCount: 8,
    progress: 20,
    status: "setting_up",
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
    sampleTasks: [
      { id: "c1", titleAr: "كتابة نصوص المنشورات", titleEn: "Write post copy", status: "in_progress", roleAr: "كاتب محتوى", roleEn: "Content Writer" },
      { id: "c2", titleAr: "إعداد سيناريو فيديو ترويجي", titleEn: "Prepare promotional video script", status: "pending", roleAr: "كاتب سيناريو", roleEn: "Script Writer" },
    ],
    taskCount: 9,
    progress: 30,
    status: "setting_up",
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
    sampleTasks: [
      { id: "p1", titleAr: "رصد الشركاء المحتملين", titleEn: "Identify potential partners", status: "done", roleAr: "قائد الشراكات", roleEn: "Partnerships Lead" },
      { id: "p2", titleAr: "التواصل مع الأندية الجامعية", titleEn: "Reach out to university clubs", status: "in_progress", roleAr: "مسؤول الشراكات الجامعية", roleEn: "University Partnerships Officer" },
      { id: "p3", titleAr: "إعداد مذكرة تفاهم", titleEn: "Prepare memorandum of understanding", status: "pending", roleAr: "مسؤول الاتفاقيات", roleEn: "Agreement Officer" },
    ],
    taskCount: 6,
    progress: 45,
    status: "active",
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
    sampleTasks: [
      { id: "ot1", titleAr: "تنسيق المهام المتنوعة", titleEn: "Coordinate miscellaneous tasks", status: "pending", roleAr: "منسق عام", roleEn: "General Coordinator" },
    ],
    taskCount: 4,
    progress: 10,
    status: "setting_up",
  },
};

// Sample initiative data for Overview placeholder
export const SAMPLE_INITIATIVE = {
  nameAr: "مبادرة رواد التقنية",
  nameEn: "Tech Pioneers Initiative",
  statusAr: "مقبولة",
  statusEn: "Accepted",
  createdAt: "١٢ مارس ٢٠٢٥",
};

// Finance placeholder data
export const FINANCE_PLACEHOLDER = {
  estimatedAr: "٢٥,٠٠٠ ريال",
  estimatedEn: "SAR 25,000",
  spentAr: "٨,٤٠٠ ريال",
  spentEn: "SAR 8,400",
  remainingAr: "١٦,٦٠٠ ريال",
  remainingEn: "SAR 16,600",
  spentPercent: 34,
};

// Timeline placeholder data
export const TIMELINE_PLACEHOLDER = {
  currentPhaseAr: "مرحلة التخطيط",
  currentPhaseEn: "Planning Phase",
  deadlineAr: "١ مايو ٢٠٢٥",
  deadlineEn: "May 1, 2025",
  nextPhaseAr: "مرحلة التنفيذ",
  nextPhaseEn: "Execution Phase",
};

// Sample alerts
export const SAMPLE_ALERTS = [
  {
    id: "a1",
    type: "warning" as const,
    titleAr: "طلب صرف معلق",
    titleEn: "Pending Finance Request",
    bodyAr: "يوجد طلب صرف بانتظار موافقة الإدارة بقيمة ٣,٢٠٠ ريال",
    bodyEn: "There is a pending disbursement request of SAR 3,200 awaiting admin approval",
  },
  {
    id: "a2",
    type: "info" as const,
    titleAr: "قائد غير معيّن",
    titleEn: "Unassigned Lead",
    bodyAr: "مسار التسويق لا يزال بدون قائد معيّن — يُرجى تعيين قائد",
    bodyEn: "Marketing track still has no assigned lead — please assign a lead",
  },
];

// Sample log entries
export const SAMPLE_LOGS = [
  {
    id: "log1",
    actionAr: "تم إطلاق لوحة التحكم",
    actionEn: "Dashboard launched",
    actorAr: "عبدالله القحطاني",
    actorEn: "Abdullah Al-Qahtani",
    timestampAr: "اليوم، ٩:١٤ ص",
    timestampEn: "Today, 9:14 AM",
  },
  {
    id: "log2",
    actionAr: "تم تفعيل مسار العمليات",
    actionEn: "Operations track activated",
    actorAr: "سارة العتيبي",
    actorEn: "Sarah Al-Otaibi",
    timestampAr: "اليوم، ٩:٠٥ ص",
    timestampEn: "Today, 9:05 AM",
  },
  {
    id: "log3",
    actionAr: "تمت الموافقة على الميزانية الأولية",
    actionEn: "Initial budget approved",
    actorAr: "النظام",
    actorEn: "System",
    timestampAr: "أمس، ٤:٣٠ م",
    timestampEn: "Yesterday, 4:30 PM",
  },
  {
    id: "log4",
    actionAr: "تم رفع ملف المبادرة",
    actionEn: "Initiative file uploaded",
    actorAr: "عبدالله القحطاني",
    actorEn: "Abdullah Al-Qahtani",
    timestampAr: "١٢ مارس، ٢:١٥ م",
    timestampEn: "Mar 12, 2:15 PM",
  },
  {
    id: "log5",
    actionAr: "تمت الموافقة على المبادرة",
    actionEn: "Initiative accepted",
    actorAr: "إدارة المبادرات",
    actorEn: "Initiatives Admin",
    timestampAr: "١٠ مارس، ١١:٠٠ ص",
    timestampEn: "Mar 10, 11:00 AM",
  },
];
