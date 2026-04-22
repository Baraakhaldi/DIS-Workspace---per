import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { useLanguage } from "@/lib/i18n";

const PAL = [
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
] as const;

type Section = {
  id: string;
  title: string;
  icon: string;
  content: React.ReactNode;
};

function BulletList({ items }: { items: string[] }) {
  return (
    <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "0.6rem" }}>
      {items.map((item, i) => (
        <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "0.65rem", fontSize: "0.92rem", color: "var(--k-fg-82)", lineHeight: 1.75 }}>
          <span style={{ color: "var(--k-teal)", marginTop: "0.35rem", flexShrink: 0, fontSize: "0.55rem" }}>◆</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function NumberedList({ items }: { items: (string | { main: string; sub?: string[] })[] }) {
  return (
    <ol style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "0.75rem", counterReset: "reg-counter" }}>
      {items.map((item, i) => (
        <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: "0.9rem" }}>
          <span style={{
            minWidth: "1.7rem", height: "1.7rem",
            borderRadius: "50%",
            background: "var(--k-teal-18)",
            color: "var(--k-teal)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.72rem", fontWeight: 800,
            flexShrink: 0, marginTop: "0.12rem",
            fontFamily: "'KFUPM Display', sans-serif",
          }}>{i + 1}</span>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.92rem", color: "var(--k-fg-82)", lineHeight: 1.75 }}>
              {typeof item === "string" ? item : item.main}
            </span>
            {typeof item !== "string" && item.sub && (
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                {item.sub.map((s, j) => (
                  <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: "0.55rem", fontSize: "0.87rem", color: "var(--k-fg-60)", lineHeight: 1.7 }}>
                    <span style={{ color: "var(--k-teal)", marginTop: "0.3rem", flexShrink: 0, fontSize: "0.45rem" }}>●</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

function ArticleBlock({ num, title, items }: { num: string; title: string; items: string[] }) {
  return (
    <div style={{ marginBottom: "1.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.75rem" }}>
        <span style={{
          padding: "0.15rem 0.65rem",
          background: "var(--k-teal-18)", color: "var(--k-teal)",
          borderRadius: "999px", fontSize: "0.72rem", fontWeight: 700,
          fontFamily: "'KFUPM Display', sans-serif",
        }}>{num}</span>
        <span style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--k-fg)" }}>{title}</span>
      </div>
      <BulletList items={items} />
    </div>
  );
}

function getSections(lang: string): Section[] {
  const ar = lang === "ar";
  return [
  {
    id: "characteristics",
    title: ar ? "الخصائص الواجب توفرها في المبادرات" : "Required Initiative Characteristics",
    icon: "✦",
    content: (
      <BulletList items={[
        ar ? "تقديم قيمة مضافة" : "Deliver added value",
        ar ? "أن تكون حلاً لقضية أو مشكلة" : "Address a real issue or problem",
        ar ? "أن تستهدف إحداث تغيير بطريقة مبتكرة" : "Aim to create change through innovative means",
        ar ? "وجود شركاء نجاح من القطاعات الحكومية والخاصة وغير الربحية" : "Engage success partners from government, private, and non-profit sectors",
        ar ? "إمكانية أن تكون تطبيقاً لنموذج أو برنامج عالمي معتمد في جامعات مرموقة" : "Potentially model a globally recognized program adopted by prestigious universities",
        ar ? "أن تسهم في تحقيق رؤية الجامعة أو رؤية أوسع كرؤية المملكة 2030" : "Contribute to the university's vision or a broader vision such as Vision 2030",
        ar ? "أن تشمل شريحة واسعة من الطلاب ولا تقتصر على فئة محدودة" : "Target a wide student audience, not limited to a specific group",
      ]} />
    ),
  },
  {
    id: "idea-conditions",
    title: ar ? "شروط خاصة بفكرة المبادرة" : "Initiative Idea Requirements",
    icon: "◈",
    content: (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        {(ar ? [
          { label: "التفرد", desc: "أن تكون الفكرة جديدة لم يتم تداولها مسبقاً على نطاق واسع" },
          { label: "الأثر", desc: "أن تقدم الفكرة حلاً مبتكراً لتحدٍّ حالي أو مستقبلي" },
          { label: "الجدوى", desc: "أن تمتلك الفكرة جدوى وقابلية للتنفيذ" },
          { label: "التواصل", desc: "سهولة توضيح الفكرة وأهميتها وإيصالها للجمهور" },
        ] : [
          { label: "Uniqueness", desc: "The idea must be novel and not previously circulated on a wide scale" },
          { label: "Impact", desc: "The idea must offer an innovative solution to a current or future challenge" },
          { label: "Feasibility", desc: "The idea must be practical and implementable" },
          { label: "Communication", desc: "The idea and its importance must be easy to explain and convey to the audience" },
        ]).map(({ label, desc }) => (
          <div key={label} style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
            <span style={{
              padding: "0.2rem 0.7rem",
              background: "var(--k-teal-18)", color: "var(--k-teal)",
              borderRadius: "999px", fontSize: "0.75rem", fontWeight: 800,
              flexShrink: 0, marginTop: "0.1rem",
            }}>{label}</span>
            <span style={{ fontSize: "0.92rem", color: "var(--k-fg-82)", lineHeight: 1.75 }}>{desc}</span>
          </div>
        ))}
        <div style={{
          marginTop: "0.4rem",
          padding: "0.8rem 1rem",
          background: "var(--k-c-amber-bg)", border: "1px solid var(--k-c-amber-border)",
          borderRadius: "0.7rem", fontSize: "0.88rem", color: "var(--k-fg-82)", lineHeight: 1.7,
        }}>
          {ar
            ? <>يشترط وجود فريق عمل يتكون من <strong style={{ color: "var(--k-c-amber)" }}>5 طلاب</strong> في الفريق القيادي.</>
            : <>A leadership team of <strong style={{ color: "var(--k-c-amber)" }}>5 students</strong> is required.</>}
        </div>
      </div>
    ),
  },
  {
    id: "leader-conditions",
    title: ar ? "شروط عامة لقادة المبادرة" : "General Requirements for Initiative Leaders",
    icon: "◉",
    content: (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <BulletList items={ar ? [
          "أن يكون المرشح حسن السيرة والسلوك.",
          "أن يكون طالباً منتظماً دراسياً، على ألا يقل معدله الدراسي عن (2.25)، ويكون من طلاب المرحلة الجامعية (بكالوريوس) باستثناء طلاب السنة التحضيرية، أو من طلاب الدراسات العليا.",
          "اجتياز اللقاء بعد التقييم الأولي للمبادرة مع لجنة المبادرات الطلابية، حيث يتم عرض فكرة المبادرة ومناقشتها بشكل تفصيلي (الأهداف، الرؤية المستقبلية، الأنشطة، الابتكار في التنفيذ).",
          "في حال وجود مخالفة مسبقة على القائد في أي نطاق، يتم الاطلاع عليها ودراستها من لجنة المبادرات.",
          "يتم استبعاد طلاب النطاق الأحمر للمخالفات من الترشح.",
        ] : [
          "The candidate must be of good conduct and character.",
          "Must be a regular enrolled student with a GPA of at least 2.25, at the undergraduate level (excluding preparatory year students) or graduate level.",
          "Must pass the review meeting with the Student Initiatives Committee after initial evaluation, presenting the initiative idea in detail (objectives, future vision, activities, execution innovation).",
          "Any prior violations by the leader will be reviewed and assessed by the committee.",
          "Students in the red-zone violations category are excluded from candidacy.",
        ]} />
        <div style={{
          padding: "0.85rem 1rem",
          background: "var(--k-c-teal-bg)", border: "1px solid var(--k-c-teal-border)",
          borderRadius: "0.7rem", fontSize: "0.88rem", color: "var(--k-fg-82)", lineHeight: 1.7,
        }}>
          <strong style={{ color: "var(--k-teal)", display: "block", marginBottom: "0.3rem" }}>
            {ar ? "شرط إلزامي" : "Mandatory Requirement"}
          </strong>
          {ar
            ? "أن يقود الطالب مبادرة واحدة فقط خلال السنة الأكاديمية، ولم يسبق له قيادة مبادرة، وذلك لإتاحة الفرصة لشريحة أكبر من الطلاب."
            : "A student may lead only one initiative per academic year and must not have previously led one, to allow broader student participation."}
        </div>
        <BulletList items={ar ? [
          "يُسمح لقائد المبادرة أن يكون عضواً في مبادرة أخرى خلال نفس العام الأكاديمي.",
          "شرط تفضيلي: أن يكون القائد عضواً/قائداً سابقاً في أحد الأندية الطلابية.",
        ] : [
          "The initiative leader may be a member of another initiative in the same academic year.",
          "Preferred: the leader has previously been a member or leader in a student club.",
        ]} />
        <div style={{
          padding: "0.7rem 1rem",
          background: "var(--k-bg-2)", border: "1px solid var(--k-divider)",
          borderRadius: "0.7rem", fontSize: "0.83rem", color: "var(--k-fg-60)", lineHeight: 1.7,
        }}>
          <strong style={{ color: "var(--k-fg-82)" }}>{ar ? "ملاحظة:" : "Note:"}</strong>{" "}
          {ar
            ? "تنطبق الشروط على الفريق القيادي للمبادرة ويجب أن يكونوا أكثر من 5 أشخاص، غير قائد المبادرة. اللجنة توثق وتشارك سبب القبول أو الرفض بشكل رسمي وشفاف."
            : "These conditions apply to the leadership team, which must exceed 5 members excluding the initiative leader. The committee formally and transparently documents and shares acceptance/rejection reasons."}
        </div>
      </div>
    ),
  },
  {
    id: "team-rules",
    title: ar ? "ضوابط فرق العمل" : "Team Work Rules",
    icon: "⬡",
    content: (
      <NumberedList items={[
        ar ? "أن يتكون الفريق من 10 طلاب كحد أدنى، مع إمكانية إضافة متطوعين إضافيين حسب الحاجة." : "The team must consist of at least 10 students, with additional volunteers added as needed.",
        ar ? "جميع الأعضاء يجب أن يكونوا من طلاب الجامعة المنتظمين دراسياً." : "All members must be regularly enrolled university students.",
        ar ? "تُفتح عمادة شؤون الطلاب المشاركة في فرق العمل بشكل علني وشفاف لجميع الطلاب دون استثناء." : "The Student Affairs Deanship opens team participation publicly and transparently to all students without exception.",
        {
          main: ar ? "يتم اختيار الأعضاء وفق معايير واضحة تُشارك مع الطلاب في نموذج التقديم:" : "Members are selected based on clear criteria shared with students in the application form:",
          sub: ar ? [
            "الجدية والالتزام.",
            "الوقت المتاح.",
            "الحماس والطاقة الإيجابية.",
            "الانسجام مع الفريق.",
            "الجدارة (الكفاءة والقيمة المضافة).",
            "يُشترط تنوع التخصصات الأكاديمية داخل الفريق لتعزيز الابتكار.",
          ] : [
            "Seriousness and commitment.",
            "Availability.",
            "Enthusiasm and positive energy.",
            "Team cohesion.",
            "Merit (competence and added value).",
            "Diversity of academic majors within the team is required to foster innovation.",
          ],
        },
        ar ? "توثيق أسباب القبول أو الرفض لكل عضو في ملف رسمي يوضح القرار (لضمان الشفافية عند الاستفسار)." : "Acceptance or rejection reasons for each member must be documented in an official file (to ensure transparency upon inquiry).",
        {
          main: ar ? "العمل في المباني الأكاديمية:" : "Working in academic buildings:",
          sub: [ar ? "يتم عمل الفرق داخل المباني الأكاديمية خلال ساعات الدوام الرسمي وحتى الساعة 10 مساءً كحد أقصى، مع الالتزام بالحفاظ على النظام والهدوء كما هو معمول به في بيئة الجامعة." : "Teams work inside academic buildings during official hours and until 10 PM maximum, maintaining order and quiet in accordance with university environment norms."],
        },
        {
          main: ar ? "التعامل بين الجنسين:" : "Mixed-gender interaction:",
          sub: [ar ? "يكون التواصل والتعامل بين الجنسين في الفريق مهنياً ولأغراض العمل فقط، مع الالتزام بأعلى درجات الاحترام والانضباط. وأي مخالفة لذلك تُطبق بحقها الضوابط والإجراءات المنصوص عليها في لائحة شؤون الطلاب للانضباط والسلوك." : "All mixed-gender communication in the team must be professional and work-related only, maintaining the highest standards of respect and discipline. Violations are subject to Student Affairs conduct regulations."],
        },
        {
          main: ar ? "جوهر العمل الجماعي:" : "Core purpose of teamwork:",
          sub: [ar ? "الغرض الرئيس من العمل ضمن الفريق هو تعظيم الفائدة المتبادلة والتعلم والتطوير؛ لذا لا يجوز الإخلال بهذا الجوهر أو تحويل العمل إلى ما يتعارض مع أهدافه الأكاديمية والتنموية." : "The primary purpose of team collaboration is mutual benefit, learning, and development. This purpose must not be compromised or redirected toward anything contrary to academic and developmental goals."],
        },
        {
          main: ar ? "يُستبعد طلاب الخطر الأكاديمي والمخالفات ذات النطاق الأحمر:" : "Students on academic probation or with red-zone violations are excluded:",
          sub: [ar ? "يُمنع انضمام الطلاب في مرحلة الخطر الأكاديمي (معدل أقل من 1.75) أو الطلاب ذوي المخالفات في النطاق الأحمر، وعلى الفريق مشاركة قائمة المرشحين للتحقق وضمان الالتزام بهذا الشرط." : "Students in academic danger (GPA below 1.75) or with red-zone violations may not join. The team must share the candidate list for verification to ensure compliance."],
        },
        {
          main: ar ? "معالجة الخلافات:" : "Dispute resolution:",
          sub: ar ? [
            "في حال وقوع خلاف بين الطلاب، يُثمَّن دور القائد وفريقه القيادي في حل اختلاف الآراء والخلافات بالأسلوب الأمثل.",
            "في حال تعذر الوصول إلى حل داخلي، تكون عمادة شؤون الطلاب ولجنة المبادرات المرجعية لحفظ الحقوق وتقدير الجهود المبذولة.",
            "يحق لكل عضو أو قائد مراجعة عمادة شؤون الطلاب ولجنة المبادرات عند وقوع أي خلاف أو انتقاص من حقه.",
            "تُؤكَّد حقوق الطلاب وتُثمَّن جهودهم، ويُضمن عدم استنقاصها في بيئة العمل الطلابي التطوعي.",
          ] : [
            "When a dispute arises, the leader and leadership team are valued for resolving disagreements in the best manner.",
            "If an internal resolution cannot be reached, the Student Affairs Deanship and Initiatives Committee serve as the reference authority to protect rights and appreciate efforts.",
            "Every member or leader has the right to appeal to the Deanship or committee upon any dispute or infringement of their rights.",
            "Student rights are affirmed and their efforts appreciated, ensuring they are not diminished in the volunteer student work environment.",
          ],
        },
      ]} />
    ),
  },
  {
    id: "speakers",
    title: ar ? "ضوابط اختيار المتحدثين" : "Speaker Selection Rules",
    icon: "◎",
    content: (
      <NumberedList items={ar ? [
        "أن يكون المتحدث ذو خبرة مثبتة أو سمعة مهنية عالية في مجال المبادرة.",
        "أن يكون سجله متماشياً مع قيم الجامعة وقيم المملكة، وتجنب أصحاب المواقف المخالفة للقوانين أو الأعراف.",
        "أن يكون حضوره مُلهِماً ومؤثراً للطلاب (كاريزما، خبرة تفاعلية، قدرة على إيصال الفكرة).",
        "يُفضل أن يكون قد شارك في فعاليات أكاديمية أو مجتمعية مرموقة، محلية كانت أو عالمية.",
        "يجب تقديم ملف تعريف (Bio) وسجل المتحدث لمراجعته قبل الموافقة (يحتوي على دراسته، مسيرته المهنية، ارتباطه بالحدث والقيمة المضافة، المشاركات السابقة).",
        "المشاركة تطوعية بدون مقابل مالي، ويستثنى من ذلك الدورات المتخصصة وورش العمل المتقدمة، والتي تخضع لتقييم خاص من اللجنة أو المشرف.",
        "موافقة الجامعة ممثلةً في عمادة شؤون الطلاب والعلاقات العامة شرط أساسي قبل أي إعلان أو استضافة.",
      ] : [
        "The speaker must have proven expertise or a high professional reputation in the initiative's field.",
        "Their record must align with the university's and kingdom's values; those with views contrary to laws or norms should be avoided.",
        "Their presence must be inspiring and impactful for students (charisma, interactive experience, ability to convey ideas).",
        "Preference is given to those who have participated in prestigious academic or community events, locally or internationally.",
        "A bio and speaker record must be submitted for review before approval (including education, career, event relevance, added value, and previous participations).",
        "Participation is voluntary without financial compensation, except for specialized courses and advanced workshops, which are subject to special evaluation by the committee or supervisor.",
        "University approval through the Student Affairs Deanship and Public Relations is a prerequisite before any announcement or hosting.",
      ]} />
    ),
  },
  {
    id: "partnerships",
    title: ar ? "ضوابط الشراكات والرعايات" : "Partnership & Sponsorship Rules",
    icon: "◇",
    content: (
      <NumberedList items={[
        ar ? "أن تكون الجهة الراعية أو الشريكة مرخصة رسمياً ومعتمدة في أنظمة المملكة." : "The sponsoring or partnering entity must be officially licensed and registered under Saudi regulations.",
        ar ? "أن تقدم الجهة دعماً مالياً أو خدمياً أو معرفياً يخدم أنشطة المبادرة." : "The entity must provide financial, in-kind, or knowledge-based support that serves the initiative's activities.",
        ar ? "الالتزام بالفئات المعتمدة في باقات الرعاية والشراكة، وأي تصعيد لفئة أعلى يستلزم موافقة الجامعة." : "Adherence to the approved sponsorship and partnership tiers is required; any upgrade requires university approval.",
        {
          main: ar ? "توقيع اتفاق رسمي بين الطرفين، إما:" : "A formal agreement must be signed between both parties, either:",
          sub: ar ? ["عقد ثنائي رسمي.", "خطاب التزام من الجهة."] : ["A formal bilateral contract.", "A commitment letter from the entity."],
        },
        ar ? "يجب الالتزام بنماذج العقود المعتمدة من عمادة شؤون الطلاب." : "Contracts must follow the approved templates from the Student Affairs Deanship.",
        ar ? "تُرفع العقود لمراجعة ومصادقة عمادة شؤون الطلاب قبل التنفيذ." : "Contracts must be submitted for review and endorsement by the Deanship before execution.",
        ar ? "يمنع استلام أي مبالغ أو هبات مباشرة من الشركات من قبل الطلاب (الاستلام يتم حصراً عبر صندوق الطلاب)." : "Students are prohibited from directly receiving any amounts or gifts from companies (all receipts go exclusively through the Student Fund).",
      ]} />
    ),
  },
  {
    id: "marketing",
    title: ar ? "ضوابط التسويق والترويج" : "Marketing & Promotion Rules",
    icon: "◈",
    content: (
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div>
          <div style={{
            fontSize: "0.85rem", fontWeight: 700, color: "var(--k-teal)",
            marginBottom: "0.85rem", letterSpacing: "0.04em", textTransform: "uppercase",
          }}>
            {ar ? "أولاً: الإعلانات والمواد الدعائية" : "Part One: Advertisements & Promotional Materials"}
          </div>
          <NumberedList items={[
            ar ? "الالتزام بلائحة النشر المعتمدة من إدارة العلاقات العامة بالجامعة وفريق التواصل في عمادة شؤون الطلاب." : "Compliance with the publishing regulations approved by the university's Public Relations department and Student Affairs communications team.",
            {
              main: ar ? "يجب أن يشمل أي إعلان أو مادة دعائية العناصر التالية:" : "Any advertisement or promotional material must include the following elements:",
              sub: ar ? ["اسم الفعالية.", "وقت وتاريخ التنفيذ.", "موقع التنفيذ.", "تصميم مطابق لمتطلبات الجامعة."] : ["Event name.", "Time and date.", "Venue.", "Design compliant with university requirements."],
            },
            ar ? "يمنع نشر أو إرسال أي إعلان عبر وسائل التواصل أو البريد الإلكتروني أو اللوحات الداخلية إلا بعد الحصول على موافقة رسمية مكتوبة على إطلاق المبادرة من عمادة شؤون الطلاب." : "No advertisement may be published or sent via social media, email, or internal boards without obtaining written official approval for the initiative launch from the Student Affairs Deanship.",
            ar ? "الالتزام باستخدام الهوية البصرية الرسمية للجامعة في جميع التصاميم." : "All designs must use the official university visual identity.",
            {
              main: ar ? "يُمنع استخدام:" : "The following are prohibited:",
              sub: ar ? ["شعارات الشركات أو الرعاة بدون إذن كتابي.", "صور أو مواد غير مرخصة.", "عبارات أو صور لا تتماشى مع قيم الجامعة أو القيم الوطنية."] : ["Company or sponsor logos without written permission.", "Unlicensed images or materials.", "Phrases or images that do not align with university or national values."],
            },
            ar ? "أي إعلان ممول أو دعائي لصالح شركاء أو رعاة يخضع لمراجعة إضافية من مشرف المبادرة واعتماد رسمي من العمادة." : "Any paid or promotional advertisement for partners or sponsors is subject to additional review by the initiative supervisor and official Deanship approval.",
            ar ? "إلزام القائد وفريق العمل بتوثيق تقارير الأداء الإعلامي." : "The leader and team must document media performance reports.",
          ]} />
        </div>
        <div style={{ borderTop: "1px solid var(--k-divider)", paddingTop: "1.25rem" }}>
          <div style={{
            fontSize: "0.85rem", fontWeight: 700, color: "var(--k-teal)",
            marginBottom: "0.85rem", letterSpacing: "0.04em",
          }}>
            {ar ? "ثانياً: المواقع الإلكترونية للمبادرات" : "Part Two: Initiative Websites"}
          </div>
          <NumberedList items={[
            {
              main: ar ? "لا يُسمح بإطلاق أي موقع إلكتروني مرتبط بالمبادرة إلا بعد:" : "No initiative-related website may be launched without:",
              sub: ar ? ["موافقة عمادة شؤون الطلاب على المبادرة.", "موافقة مسبقة على محتوى الموقع (نصوص، صور، تصميم)."] : ["Student Affairs Deanship approval of the initiative.", "Prior approval of the website content (text, images, design)."],
            },
            ar ? "يجب أن يُوضَّح في الموقع بشكل صريح أنه «مبادرة طلابية» أو «حدث طلابي» تابع للجامعة." : "The website must clearly state that it is a \"Student Initiative\" or \"Student Event\" affiliated with the university.",
            ar ? "يشترط أن يكون المحتوى والتصميم أصيلاً وغير منسوخ من جهات أخرى." : "Content and design must be original and not copied from other sources.",
            ar ? "يخضع الموقع الإلكتروني لمراجعة دورية من لجنة المبادرات الطلابية لضمان التزامه باللوائح." : "The website is subject to periodic review by the Student Initiatives Committee to ensure regulatory compliance.",
          ]} />
        </div>
      </div>
    ),
  },
  {
    id: "finance",
    title: ar ? "ضوابط الصرف والمالية" : "Financial Disbursement Rules",
    icon: "◆",
    content: (
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <ArticleBlock num={ar ? "المادة الأولى" : "Article 1"} title={ar ? "مصادر الصرف" : "Disbursement Sources"} items={ar ? [
          "يتم الصرف على المبادرات من صندوق الطلاب، وفقاً للوائح وأنظمة الصندوق المعتمدة.",
          "يشمل ذلك جميع إجراءات المشتريات، طلب العهد، تسليم الفواتير، وإغلاق العهد.",
          "يمنع استلام أو صرف أي مبالغ نقدية مباشرة من الشركات أو الجهات الخارجية إلا عبر صندوق الطلاب.",
        ] : [
          "Initiative expenditures are funded from the Student Fund in accordance with approved fund regulations.",
          "This includes all procurement procedures, custody requests, invoice submissions, and custody closure.",
          "Direct receipt or disbursement of cash from companies or external entities is prohibited except through the Student Fund.",
        ]} />
        <ArticleBlock num={ar ? "المادة الثانية" : "Article 2"} title={ar ? "أهداف الصرف" : "Disbursement Objectives"} items={ar ? [
          "يخصص صرف دعم الصندوق في تنفيذ المبادرة وتحقيق مستهدفاتها المتفق عليها.",
          "تُعتمد أولويات الصرف وفق الاتفاق بين قادة المبادرة والفريق التنفيذي لعمادة شؤون الطلاب.",
          "يُمنع استخدام المبالغ في أي بنود أو أنشطة غير مرتبطة بالمبادرة أو مخالفة للوائح الجامعة.",
        ] : [
          "Fund support is allocated to implementing the initiative and achieving its agreed-upon targets.",
          "Spending priorities are approved per agreement between initiative leaders and the Student Affairs execution team.",
          "Using funds for any items or activities unrelated to the initiative or contrary to university regulations is prohibited.",
        ]} />
        <ArticleBlock num={ar ? "المادة الثالثة" : "Article 3"} title={ar ? "أولويات الصرف" : "Spending Priorities"} items={ar ? [
          "الأولويات الأساسية: البنود الضرورية لضمان نجاح المبادرة مثل (المكان، المواد الأساسية، التجهيزات الفنية، الخدمات اللوجستية)، وتُحدد هذه البنود بالاتفاق بين قادة المبادرة وعمادة شؤون الطلاب وتعتمد مسبقاً.",
          "الأولويات النوعية والمميزة: ما يسهم في رفع جودة المبادرة وجعلها أكثر إبداعاً وتميزاً، ويتم الصرف عليها فقط بعد استيفاء جميع البنود الأساسية.",
        ] : [
          "Core priorities: essential items to ensure initiative success (venue, core materials, technical equipment, logistics), agreed upon and pre-approved between initiative leaders and the Deanship.",
          "Quality priorities: items that enhance initiative quality and creativity, spent on only after all core items are fulfilled.",
        ]} />
        <ArticleBlock num={ar ? "المادة الرابعة" : "Article 4"} title={ar ? "الإجراءات المالية" : "Financial Procedures"} items={ar ? [
          "لا يُعتمد أي صرف إلا بعد تقديم طلب رسمي مرفق بخطة صرف تفصيلية.",
          "يجب إغلاق جميع العهد المالية خلال المدة الزمنية التي يحددها صندوق الطلاب.",
          "في حال وجود فائض مالي بعد التنفيذ، تتم إعادته لصندوق الطلاب.",
        ] : [
          "No disbursement is approved without submitting a formal request with a detailed spending plan.",
          "All financial custodies must be closed within the timeframe specified by the Student Fund.",
          "Any financial surplus after execution must be returned to the Student Fund.",
        ]} />
        <ArticleBlock num={ar ? "المادة الخامسة" : "Article 5"} title={ar ? "أحكام عامة" : "General Provisions"} items={ar ? [
          "جميع عمليات الصرف تخضع لرقابة صندوق الطلاب وعمادة شؤون الطلاب.",
          "تلتزم المبادرات الطلابية بمبدأ الشفافية المالية، ويجوز للجنة المبادرات الاطلاع على تفاصيل الصرف عند الحاجة.",
          "يحق للجامعة وقف الصرف أو استرداد المبالغ في حال ثبوت مخالفة مالية أو إدارية.",
          "يُشترط أن تمتثل جميع الفواتير للائحة المعتمدة من «صندوق الطلاب».",
          "يجب تسليم جميع الأصول والمقتنيات العينية الملموسة إلى فريق «المستودعات – حفظ الأصول» في «صندوق الطلاب».",
        ] : [
          "All disbursement operations are subject to oversight by the Student Fund and Student Affairs Deanship.",
          "Student initiatives must adhere to financial transparency; the committee may review spending details when needed.",
          "The university has the right to suspend disbursement or recover funds if a financial or administrative violation is proven.",
          "All invoices must comply with the approved regulations of the Student Fund.",
          "All physical assets and tangible acquisitions must be delivered to the Warehousing – Asset Preservation team of the Student Fund.",
        ]} />
      </div>
    ),
  },
];
}

function AccordionSection({ section, index, open, onToggle }: {
  section: Section;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const { dir } = useLanguage();
  const pal = PAL[index % PAL.length];

  return (
    <div style={{
      borderRadius: "1rem",
      border: `1px solid ${open ? pal.b : "var(--k-divider)"}`,
      overflow: "hidden",
      transition: "border-color 0.2s ease",
      background: "var(--k-bg)",
    }}>
      <button
        onClick={onToggle}
        style={{
          width: "100%",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          gap: "1rem",
          padding: "1.25rem 1.5rem",
          background: open ? pal.bg : "transparent",
          border: "none", cursor: "pointer",
          textAlign: dir === "rtl" ? "right" : "left", direction: dir,
          transition: "background 0.2s ease",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
          <span style={{
            width: "2.2rem", height: "2.2rem",
            borderRadius: "50%",
            background: open ? pal.c : "var(--k-bg-2)",
            color: open ? "var(--k-bg)" : pal.c,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.85rem", fontWeight: 800,
            flexShrink: 0,
            transition: "all 0.2s ease",
            fontFamily: "'KFUPM Display', sans-serif",
          }}>{index + 1}</span>
          <span style={{
            fontSize: "1rem", fontWeight: 700,
            color: open ? pal.c : "var(--k-fg)",
            transition: "color 0.2s ease",
            fontFamily: "'KFUPM Display', sans-serif",
          }}>{section.title}</span>
        </div>
        <svg
          width="16" height="16" viewBox="0 0 16 16" fill="none"
          style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s ease", color: pal.c }}
        >
          <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div style={{
        maxHeight: open ? "9999px" : 0,
        overflow: "hidden",
        transition: open ? "max-height 0.45s ease" : "max-height 0.25s ease",
      }}>
        <div style={{ padding: "0 1.5rem 1.5rem" }}>
          <div style={{ height: "1px", background: "var(--k-divider)", marginBottom: "1.25rem" }} />
          {section.content}
        </div>
      </div>
    </div>
  );
}

export default function RegulationsPage() {
  const { t, lang, dir } = useLanguage();
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());
  const SECTIONS = getSections(lang);

  function toggle(id: string) {
    setOpenSections(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function openAll() {
    setOpenSections(new Set(SECTIONS.map(s => s.id)));
  }

  function closeAll() {
    setOpenSections(new Set());
  }

  const allOpen = openSections.size === SECTIONS.length;

  return (
    <div dir={dir} style={{
      minHeight: "100vh",
      background: "var(--k-bg)",
      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    }}>
      <Navbar />

      {/* ── Hero ── */}
      <div style={{
        padding: "clamp(3rem, 10vw, 5rem) 1.25rem clamp(2rem, 5vw, 3.5rem)",
        maxWidth: 800,
        margin: "0 auto",
        textAlign: "center",
      }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "0.5rem",
          padding: "0.3rem 1rem",
          background: "var(--k-teal-18)", border: "1px solid var(--k-teal-30)",
          borderRadius: "999px", marginBottom: "1.25rem",
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--k-teal)", display: "inline-block" }} />
          <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--k-teal)", letterSpacing: "0.05em" }}>
            {t("regs.badge")}
          </span>
        </div>
        <h1 style={{
          fontFamily: "'KFUPM Display', sans-serif",
          fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
          fontWeight: 900,
          color: "var(--k-fg)",
          margin: "0 0 1rem",
          lineHeight: 1.25,
        }}>
          {t("regs.title")}
        </h1>
        <p style={{
          fontSize: "1rem", color: "var(--k-fg-60)", lineHeight: 1.8,
          maxWidth: 580, margin: "0 auto",
        }}>
          {t("regs.subtitle")}
        </p>
      </div>

      {/* ── Controls ── */}
      <div style={{
        maxWidth: 800, margin: "0 auto",
        padding: "0 1.25rem 1rem",
        display: "flex", justifyContent: "flex-end", gap: "0.6rem",
      }}>
        <button
          onClick={allOpen ? closeAll : openAll}
          style={{
            padding: "0.4rem 1rem",
            background: "transparent", color: "var(--k-teal)",
            border: "1px solid var(--k-teal-30)", borderRadius: "999px",
            fontSize: "0.8rem", fontWeight: 600,
            cursor: "pointer", fontFamily: "'IBM Plex Sans Arabic', sans-serif",
          }}
        >
          {allOpen ? t("regs.collapseAll") : t("regs.expandAll")}
        </button>
      </div>

      {/* ── Accordion ── */}
      <div style={{
        maxWidth: 800, margin: "0 auto",
        padding: "0 1.25rem 6rem",
        display: "flex", flexDirection: "column", gap: "0.75rem",
      }}>
        {SECTIONS.map((section, i) => (
          <AccordionSection
            key={section.id}
            section={section}
            index={i}
            open={openSections.has(section.id)}
            onToggle={() => toggle(section.id)}
          />
        ))}
      </div>
    </div>
  );
}
