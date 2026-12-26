import { db, usersTable, initiativesTable, evaluationsTable } from "./index";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

/**
 * Sample data for local development. All people and numbers here are made up.
 * Every sample account gets the password in SEED_PASSWORD.
 */
async function seed() {
  if (process.env.NODE_ENV === "production") throw new Error("The seed is for local development only.");
  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword) throw new Error("Set SEED_PASSWORD to choose the password of the sample accounts.");

  console.log("Starting seed...");

  const adminAccounts = [
    {
      email: "admin1@example.test",
      firstName: "مدير",
      lastName: "تجريبي",
      phone: "0501234567",
      role: "admin" as const,
      studentId: null,
      major: null,
    },
    {
      email: "admin2@example.test",
      firstName: "المدير",
      lastName: "العام",
      phone: "0502345678",
      role: "admin" as const,
      studentId: null,
      major: null,
    },
    {
      email: "user1@example.test",
      firstName: "مقيّم",
      lastName: "تجريبي",
      phone: "0503456789",
      role: "user" as const,
      studentId: "202012345",
      major: "Computer Science",
    },
    {
      email: "user2@example.test",
      firstName: "عمر",
      lastName: "الشمري",
      phone: "0504567890",
      role: "user" as const,
      studentId: "202012346",
      major: "Engineering",
    },
    {
      email: "user3@example.test",
      firstName: "سارة",
      lastName: "القحطاني",
      phone: "0505678901",
      role: "user" as const,
      studentId: "202012347",
      major: "Business",
    },
  ];

  const createdAdmins: { id: number; email: string }[] = [];
  for (const acc of adminAccounts) {
    const hashedPassword = await bcrypt.hash(seedPassword, 12);
    const existing = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, acc.email));
    if (existing.length > 0) {
      await db.update(usersTable).set({ role: acc.role, password: hashedPassword }).where(eq(usersTable.email, acc.email));
      createdAdmins.push({ id: existing[0].id, email: acc.email });
      console.log(`Updated existing user: ${acc.email}`);
    } else {
      const [inserted] = await db.insert(usersTable).values({
        email: acc.email,
        firstName: acc.firstName,
        lastName: acc.lastName,
        phone: acc.phone,
        password: hashedPassword,
        role: acc.role,
        studentId: acc.studentId,
        major: acc.major,
      }).returning({ id: usersTable.id });
      createdAdmins.push({ id: inserted.id, email: acc.email });
      console.log(`Created user: ${acc.email}`);
    }
  }

  const evaluatorIds = createdAdmins.filter((_, i) => i >= 2).map(a => a.id);

  const placeholderInitiatives = [
    { name: "مبادرة التعليم الرقمي", description: "تطوير منصة تعليمية تفاعلية لطلاب جامعة الملك فهد", category: "educational", status: "مقترحة", budget: "15000", teamSize: "5", submitterName: "محمد العلي", submitterPhone: "0511111111", submitterStudentId: "201910001" },
    { name: "مبادرة الطاقة الشمسية", description: "تركيب ألواح شمسية على أسطح المباني الجامعية لتوليد الطاقة النظيفة", category: "environment", status: "قيد الدراسة", budget: "50000", teamSize: "8", submitterName: "عبدالرحمن الغامدي", submitterPhone: "0512222222", submitterStudentId: "201910002" },
    { name: "ملتقى ريادة الأعمال", description: "تنظيم ملتقى سنوي لروّاد الأعمال الشباب في المملكة", category: "business", status: "مقبولة", budget: "30000", teamSize: "10", submitterName: "فاطمة الزهراني", submitterPhone: "0513333333", submitterStudentId: "201910003" },
    { name: "بطولة كرة القدم الجامعية", description: "إقامة دوري كرة قدم بين كليات الجامعة المختلفة", category: "sports", status: "مرفوضة", budget: "8000", teamSize: "3", submitterName: "خالد الدوسري", submitterPhone: "0514444444", submitterStudentId: "201910004" },
    { name: "نادي البرمجة والذكاء الاصطناعي", description: "إنشاء نادي متخصص في تعليم البرمجة والذكاء الاصطناعي لطلاب الجامعة", category: "tech", status: "قيد الدراسة", budget: "12000", teamSize: "6", submitterName: "أحمد المطيري", submitterPhone: "0515555555", submitterStudentId: "201910005" },
    { name: "مبادرة القراءة للجميع", description: "توزيع الكتب المجانية وتنظيم نوادي القراءة في أحياء الدمام", category: "cultural", status: "مقترحة", budget: "5000", teamSize: "4", submitterName: "نورة العتيبي", submitterPhone: "0516666666", submitterStudentId: "201910006" },
    { name: "مشروع المطبخ المجتمعي", description: "إعداد وجبات ساخنة للأسر المحتاجة في المنطقة الشرقية", category: "social", status: "مقبولة", budget: "20000", teamSize: "12", submitterName: "سلمى الحربي", submitterPhone: "0517777777", submitterStudentId: "201910007" },
    { name: "مسابقة الابتكار التقني", description: "مسابقة سنوية لأفضل الابتكارات التقنية من طلاب الجامعة", category: "competition", status: "قيد الدراسة", budget: "25000", teamSize: "7", submitterName: "ياسر الشهري", submitterPhone: "0518888888", submitterStudentId: "201910008" },
    { name: "مبادرة التطوع للبيئة", description: "تنظيم حملات تشجير وتنظيف في المناطق المحيطة بالجامعة", category: "voluntary", status: "مقبولة", budget: "7000", teamSize: "20", submitterName: "ريم السلمان", submitterPhone: "0519999999", submitterStudentId: "201910009" },
    { name: "برنامج الإرشاد الطلابي", description: "ربط الطلاب الجدد بالطلاب المتقدمين للحصول على الإرشاد الأكاديمي", category: "academic", status: "مقترحة", budget: "3000", teamSize: "15", submitterName: "بدر الخالدي", submitterPhone: "0521111111", submitterStudentId: "201910010" },
    { name: "معرض الفنون الجامعي", description: "إقامة معرض سنوي لأعمال الطلاب الفنية والإبداعية", category: "cultural", status: "مرفوضة", budget: "10000", teamSize: "5", submitterName: "دانا الراشد", submitterPhone: "0522222222", submitterStudentId: "201910011" },
    { name: "مبادرة التعلم التفاعلي", description: "تطوير ألعاب تعليمية لمساعدة الطلاب في الفهم الأعمق للمواد الدراسية", category: "interactive", status: "قيد الدراسة", budget: "18000", teamSize: "6", submitterName: "عمر الحسن", submitterPhone: "0523333333", submitterStudentId: "201910012" },
    { name: "حملة التبرع بالدم", description: "تنظيم حملة دورية للتبرع بالدم بالتعاون مع وزارة الصحة", category: "voluntary", status: "مقبولة", budget: "4000", teamSize: "8", submitterName: "أميرة التويجري", submitterPhone: "0524444444", submitterStudentId: "201910013" },
    { name: "استوديو البودكاست الجامعي", description: "إنشاء استوديو متخصص لإنتاج بودكاست يناقش قضايا الشباب السعودي", category: "community", status: "مقترحة", budget: "22000", teamSize: "4", submitterName: "فيصل الصقر", submitterPhone: "0525555555", submitterStudentId: "201910014" },
    { name: "مبادرة تحسين اللغة الإنجليزية", description: "تنظيم ورش عمل أسبوعية لتحسين مستوى اللغة الإنجليزية لطلاب الجامعة", category: "educational", status: "قيد الدراسة", budget: "6000", teamSize: "3", submitterName: "لمى العمر", submitterPhone: "0526666666", submitterStudentId: "201910015" },
    { name: "دوري كرة السلة النسائية", description: "تأسيس أول دوري لكرة السلة النسائية على مستوى جامعات المنطقة الشرقية", category: "sports", status: "مقترحة", budget: "9000", teamSize: "5", submitterName: "هيا المنيع", submitterPhone: "0527777777", submitterStudentId: "201910016" },
    { name: "مشروع صناديق الطوارئ", description: "إنشاء صناديق دعم مالي طارئ للطلاب المحتاجين داخل الجامعة", category: "social", status: "مقبولة", budget: "35000", teamSize: "10", submitterName: "سعود العبدالله", submitterPhone: "0528888888", submitterStudentId: "201910017" },
    { name: "هاكاثون حلول المدن الذكية", description: "تنظيم هاكاثون لإيجاد حلول تقنية لمشكلات المدن السعودية الكبرى", category: "tech", status: "قيد الدراسة", budget: "40000", teamSize: "9", submitterName: "ماجد الجهني", submitterPhone: "0529999999", submitterStudentId: "201910018" },
    { name: "مبادرة المسرح الجامعي", description: "إحياء نشاط المسرح في الجامعة وتقديم عروض مسرحية توعوية", category: "cultural", status: "مقترحة", budget: "13000", teamSize: "14", submitterName: "شروق الفهد", submitterPhone: "0531111111", submitterStudentId: "201910019" },
    { name: "برنامج التدريب الصيفي", description: "ربط طلاب الجامعة بفرص تدريب صيفية في شركات المنطقة الشرقية", category: "academic", status: "مقبولة", budget: "8000", teamSize: "5", submitterName: "طارق البدر", submitterPhone: "0532222222", submitterStudentId: "201910020" },
    { name: "مبادرة إدارة النفايات الإلكترونية", description: "تأسيس نظام لجمع وإعادة تدوير الأجهزة الإلكترونية القديمة في الجامعة", category: "environment", status: "مقترحة", budget: "11000", teamSize: "6", submitterName: "وليد السعيد", submitterPhone: "0533333333", submitterStudentId: "201910021" },
    { name: "ملتقى الثقافات الجامعي", description: "إقامة فعالية سنوية للتعريف بثقافات الطلاب الدوليين داخل الجامعة", category: "community", status: "قيد الدراسة", budget: "16000", teamSize: "20", submitterName: "مريم الحجري", submitterPhone: "0534444444", submitterStudentId: "201910022" },
    { name: "تطبيق خدمات الجامعة", description: "تطوير تطبيق جوال يجمع كافة خدمات الجامعة في منصة واحدة", category: "tech", status: "مقبولة", budget: "28000", teamSize: "8", submitterName: "رائد الجابر", submitterPhone: "0535555555", submitterStudentId: "201910023" },
    { name: "مبادرة صحتك تهمنا", description: "تنظيم أيام صحية دورية تشمل فحوصات مجانية وورش توعوية", category: "social", status: "مرفوضة", budget: "7500", teamSize: "7", submitterName: "هند الشمري", submitterPhone: "0536666666", submitterStudentId: "201910024" },
    { name: "برنامج الإنتاجية وإدارة الوقت", description: "سلسلة ورش عمل لتعليم مهارات إدارة الوقت والإنتاجية للطلاب", category: "educational", status: "قيد الدراسة", budget: "4500", teamSize: "3", submitterName: "يوسف المحمد", submitterPhone: "0537777777", submitterStudentId: "201910025" },
  ];

  const insertedInitiatives: { id: number }[] = [];
  for (const init of placeholderInitiatives) {
    const answers = JSON.stringify({
      q1: { label: "ما هي أهداف المبادرة؟", value: "تحسين جودة الحياة الطلابية وتطوير المهارات" },
      q2: { label: "كيف ستقيس نجاح المبادرة؟", value: "عدد المشاركين ومستوى الرضا وتحقيق الأهداف" },
      q3: { label: "ما هي الفئة المستهدفة؟", value: "طلاب الجامعة وأعضاء هيئة التدريس" },
    });

    const [ins] = await db.insert(initiativesTable).values({
      name: init.name,
      description: init.description,
      category: init.category,
      status: init.status,
      budget: init.budget,
      teamSize: init.teamSize,
      audience: "طلاب الجامعة",
      submitterName: init.submitterName,
      submitterPhone: init.submitterPhone,
      submitterStudentId: init.submitterStudentId,
      answers,
    }).returning({ id: initiativesTable.id });

    insertedInitiatives.push(ins);
    console.log(`Created initiative: ${init.name}`);
  }

  const QUESTIONS = [
    { key: "q_innovation", label: "مستوى الابتكار والأصالة" },
    { key: "q_impact", label: "الأثر المتوقع على المجتمع" },
    { key: "q_feasibility", label: "جدوى التنفيذ وقابليته" },
    { key: "q_team", label: "قدرة الفريق وكفاءته" },
    { key: "q_budget", label: "ملاءمة الميزانية وكفاءة الإنفاق" },
  ];

  const comments = [
    "مبادرة ممتازة تستحق الدعم الكامل",
    "فكرة رائعة لكن تحتاج المزيد من التفاصيل",
    "جيد جداً مع بعض التحفظات",
    "يمكن تطوير الفكرة أكثر",
    "مقبول ويحتاج متابعة",
    "تنفيذ ممتاز وواضح",
    "أتمنى مزيداً من التوضيح",
    "مبادرة قوية ومدروسة",
  ];

  let evalCount = 0;
  for (let i = 0; i < Math.min(15, insertedInitiatives.length); i++) {
    const initiative = insertedInitiatives[i];
    const numEvaluators = Math.floor(Math.random() * 3) + 1;
    const shuffled = [...evaluatorIds].sort(() => Math.random() - 0.5).slice(0, numEvaluators);

    for (const evalId of shuffled) {
      for (const q of QUESTIONS) {
        const score = Math.floor(Math.random() * 5) + 5;
        const comment = comments[Math.floor(Math.random() * comments.length)];
        await db.insert(evaluationsTable).values({
          initiativeId: initiative.id,
          evaluatorId: evalId,
          questionKey: q.key,
          score,
          comment,
        }).onConflictDoNothing();
        evalCount++;
      }
    }
  }

  console.log(`Seed complete! Created ${insertedInitiatives.length} initiatives, ${evalCount} evaluations`);
  console.log("Sample accounts: admin1, admin2, user1, user2, user3 @example.test (password: SEED_PASSWORD)");
}

seed().then(() => {
  process.exit(0);
}).catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
