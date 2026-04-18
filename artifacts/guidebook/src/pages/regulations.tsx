import { useState } from "react";
import { Navbar } from "@/components/Navbar";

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

const SECTIONS: Section[] = [
  {
    id: "characteristics",
    title: "الخصائص الواجب توفرها في المبادرات",
    icon: "✦",
    content: (
      <BulletList items={[
        "تقديم قيمة مضافة",
        "أن تكون حلاً لقضية أو مشكلة",
        "أن تستهدف إحداث تغيير بطريقة مبتكرة",
        "وجود شركاء نجاح من القطاعات الحكومية والخاصة وغير الربحية",
        "إمكانية أن تكون تطبيقاً لنموذج أو برنامج عالمي معتمد في جامعات مرموقة",
        "أن تسهم في تحقيق رؤية الجامعة أو رؤية أوسع كرؤية المملكة 2030",
        "أن تشمل شريحة واسعة من الطلاب ولا تقتصر على فئة محدودة",
      ]} />
    ),
  },
  {
    id: "idea-conditions",
    title: "شروط خاصة بفكرة المبادرة",
    icon: "◈",
    content: (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        {[
          { label: "التفرد", desc: "أن تكون الفكرة جديدة لم يتم تداولها مسبقاً على نطاق واسع" },
          { label: "الأثر", desc: "أن تقدم الفكرة حلاً مبتكراً لتحدٍّ حالي أو مستقبلي" },
          { label: "الجدوى", desc: "أن تمتلك الفكرة جدوى وقابلية للتنفيذ" },
          { label: "التواصل", desc: "سهولة توضيح الفكرة وأهميتها وإيصالها للجمهور" },
        ].map(({ label, desc }) => (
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
          يشترط وجود فريق عمل يتكون من <strong style={{ color: "var(--k-c-amber)" }}>5 طلاب</strong> في الفريق القيادي.
        </div>
      </div>
    ),
  },
  {
    id: "leader-conditions",
    title: "شروط عامة لقادة المبادرة",
    icon: "◉",
    content: (
      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        <BulletList items={[
          "أن يكون المرشح حسن السيرة والسلوك.",
          "أن يكون طالباً منتظماً دراسياً، على ألا يقل معدله الدراسي عن (2.25)، ويكون من طلاب المرحلة الجامعية (بكالوريوس) باستثناء طلاب السنة التحضيرية، أو من طلاب الدراسات العليا.",
          "اجتياز اللقاء بعد التقييم الأولي للمبادرة مع لجنة المبادرات الطلابية، حيث يتم عرض فكرة المبادرة ومناقشتها بشكل تفصيلي (الأهداف، الرؤية المستقبلية، الأنشطة، الابتكار في التنفيذ).",
          "في حال وجود مخالفة مسبقة على القائد في أي نطاق، يتم الاطلاع عليها ودراستها من لجنة المبادرات.",
          "يتم استبعاد طلاب النطاق الأحمر للمخالفات من الترشح.",
        ]} />
        <div style={{
          padding: "0.85rem 1rem",
          background: "var(--k-c-teal-bg)", border: "1px solid var(--k-c-teal-border)",
          borderRadius: "0.7rem", fontSize: "0.88rem", color: "var(--k-fg-82)", lineHeight: 1.7,
        }}>
          <strong style={{ color: "var(--k-teal)", display: "block", marginBottom: "0.3rem" }}>شرط إلزامي</strong>
          أن يقود الطالب مبادرة واحدة فقط خلال السنة الأكاديمية، ولم يسبق له قيادة مبادرة، وذلك لإتاحة الفرصة لشريحة أكبر من الطلاب.
        </div>
        <BulletList items={[
          "يُسمح لقائد المبادرة أن يكون عضواً في مبادرة أخرى خلال نفس العام الأكاديمي.",
          "شرط تفضيلي: أن يكون القائد عضواً/قائداً سابقاً في أحد الأندية الطلابية.",
        ]} />
        <div style={{
          padding: "0.7rem 1rem",
          background: "var(--k-bg-2)", border: "1px solid var(--k-divider)",
          borderRadius: "0.7rem", fontSize: "0.83rem", color: "var(--k-fg-60)", lineHeight: 1.7,
        }}>
          <strong style={{ color: "var(--k-fg-82)" }}>ملاحظة:</strong> تنطبق الشروط على الفريق القيادي للمبادرة ويجب أن يكونوا أكثر من 5 أشخاص، غير قائد المبادرة. اللجنة توثق وتشارك سبب القبول أو الرفض بشكل رسمي وشفاف.
        </div>
      </div>
    ),
  },
  {
    id: "team-rules",
    title: "ضوابط فرق العمل",
    icon: "⬡",
    content: (
      <NumberedList items={[
        "أن يتكون الفريق من 10 طلاب كحد أدنى، مع إمكانية إضافة متطوعين إضافيين حسب الحاجة.",
        "جميع الأعضاء يجب أن يكونوا من طلاب الجامعة المنتظمين دراسياً.",
        "تُفتح عمادة شؤون الطلاب المشاركة في فرق العمل بشكل علني وشفاف لجميع الطلاب دون استثناء.",
        {
          main: "يتم اختيار الأعضاء وفق معايير واضحة تُشارك مع الطلاب في نموذج التقديم:",
          sub: [
            "الجدية والالتزام.",
            "الوقت المتاح.",
            "الحماس والطاقة الإيجابية.",
            "الانسجام مع الفريق.",
            "الجدارة (الكفاءة والقيمة المضافة).",
            "يُشترط تنوع التخصصات الأكاديمية داخل الفريق لتعزيز الابتكار.",
          ],
        },
        "توثيق أسباب القبول أو الرفض لكل عضو في ملف رسمي يوضح القرار (لضمان الشفافية عند الاستفسار).",
        {
          main: "العمل في المباني الأكاديمية:",
          sub: ["يتم عمل الفرق داخل المباني الأكاديمية خلال ساعات الدوام الرسمي وحتى الساعة 10 مساءً كحد أقصى، مع الالتزام بالحفاظ على النظام والهدوء كما هو معمول به في بيئة الجامعة."],
        },
        {
          main: "التعامل بين الجنسين:",
          sub: ["يكون التواصل والتعامل بين الجنسين في الفريق مهنياً ولأغراض العمل فقط، مع الالتزام بأعلى درجات الاحترام والانضباط. وأي مخالفة لذلك تُطبق بحقها الضوابط والإجراءات المنصوص عليها في لائحة شؤون الطلاب للانضباط والسلوك."],
        },
        {
          main: "جوهر العمل الجماعي:",
          sub: ["الغرض الرئيس من العمل ضمن الفريق هو تعظيم الفائدة المتبادلة والتعلم والتطوير؛ لذا لا يجوز الإخلال بهذا الجوهر أو تحويل العمل إلى ما يتعارض مع أهدافه الأكاديمية والتنموية."],
        },
        {
          main: "يُستبعد طلاب الخطر الأكاديمي والمخالفات ذات النطاق الأحمر:",
          sub: ["يُمنع انضمام الطلاب في مرحلة الخطر الأكاديمي (معدل أقل من 1.75) أو الطلاب ذوي المخالفات في النطاق الأحمر، وعلى الفريق مشاركة قائمة المرشحين للتحقق وضمان الالتزام بهذا الشرط."],
        },
        {
          main: "معالجة الخلافات:",
          sub: [
            "في حال وقوع خلاف بين الطلاب، يُثمَّن دور القائد وفريقه القيادي في حل اختلاف الآراء والخلافات بالأسلوب الأمثل.",
            "في حال تعذر الوصول إلى حل داخلي، تكون عمادة شؤون الطلاب ولجنة المبادرات المرجعية لحفظ الحقوق وتقدير الجهود المبذولة.",
            "يحق لكل عضو أو قائد مراجعة عمادة شؤون الطلاب ولجنة المبادرات عند وقوع أي خلاف أو انتقاص من حقه.",
            "تُؤكَّد حقوق الطلاب وتُثمَّن جهودهم، ويُضمن عدم استنقاصها في بيئة العمل الطلابي التطوعي.",
          ],
        },
      ]} />
    ),
  },
  {
    id: "speakers",
    title: "ضوابط اختيار المتحدثين",
    icon: "◎",
    content: (
      <NumberedList items={[
        "أن يكون المتحدث ذو خبرة مثبتة أو سمعة مهنية عالية في مجال المبادرة.",
        "أن يكون سجله متماشياً مع قيم الجامعة وقيم المملكة، وتجنب أصحاب المواقف المخالفة للقوانين أو الأعراف.",
        "أن يكون حضوره مُلهِماً ومؤثراً للطلاب (كاريزما، خبرة تفاعلية، قدرة على إيصال الفكرة).",
        "يُفضل أن يكون قد شارك في فعاليات أكاديمية أو مجتمعية مرموقة، محلية كانت أو عالمية.",
        "يجب تقديم ملف تعريف (Bio) وسجل المتحدث لمراجعته قبل الموافقة (يحتوي على دراسته، مسيرته المهنية، ارتباطه بالحدث والقيمة المضافة، المشاركات السابقة).",
        "المشاركة تطوعية بدون مقابل مالي، ويستثنى من ذلك الدورات المتخصصة وورش العمل المتقدمة، والتي تخضع لتقييم خاص من اللجنة أو المشرف.",
        "موافقة الجامعة ممثلةً في عمادة شؤون الطلاب والعلاقات العامة شرط أساسي قبل أي إعلان أو استضافة.",
      ]} />
    ),
  },
  {
    id: "partnerships",
    title: "ضوابط الشراكات والرعايات",
    icon: "◇",
    content: (
      <NumberedList items={[
        "أن تكون الجهة الراعية أو الشريكة مرخصة رسمياً ومعتمدة في أنظمة المملكة.",
        "أن تقدم الجهة دعماً مالياً أو خدمياً أو معرفياً يخدم أنشطة المبادرة.",
        "الالتزام بالفئات المعتمدة في باقات الرعاية والشراكة، وأي تصعيد لفئة أعلى يستلزم موافقة الجامعة.",
        {
          main: "توقيع اتفاق رسمي بين الطرفين، إما:",
          sub: ["عقد ثنائي رسمي.", "خطاب التزام من الجهة."],
        },
        "يجب الالتزام بنماذج العقود المعتمدة من عمادة شؤون الطلاب.",
        "تُرفع العقود لمراجعة ومصادقة عمادة شؤون الطلاب قبل التنفيذ.",
        "يمنع استلام أي مبالغ أو هبات مباشرة من الشركات من قبل الطلاب (الاستلام يتم حصراً عبر صندوق الطلاب).",
      ]} />
    ),
  },
  {
    id: "marketing",
    title: "ضوابط التسويق والترويج",
    icon: "◈",
    content: (
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div>
          <div style={{
            fontSize: "0.85rem", fontWeight: 700, color: "var(--k-teal)",
            marginBottom: "0.85rem", letterSpacing: "0.04em", textTransform: "uppercase",
          }}>
            أولاً: الإعلانات والمواد الدعائية
          </div>
          <NumberedList items={[
            "الالتزام بلائحة النشر المعتمدة من إدارة العلاقات العامة بالجامعة وفريق التواصل في عمادة شؤون الطلاب.",
            {
              main: "يجب أن يشمل أي إعلان أو مادة دعائية العناصر التالية:",
              sub: ["اسم الفعالية.", "وقت وتاريخ التنفيذ.", "موقع التنفيذ.", "تصميم مطابق لمتطلبات الجامعة."],
            },
            "يمنع نشر أو إرسال أي إعلان عبر وسائل التواصل أو البريد الإلكتروني أو اللوحات الداخلية إلا بعد الحصول على موافقة رسمية مكتوبة على إطلاق المبادرة من عمادة شؤون الطلاب.",
            "الالتزام باستخدام الهوية البصرية الرسمية للجامعة في جميع التصاميم.",
            {
              main: "يُمنع استخدام:",
              sub: ["شعارات الشركات أو الرعاة بدون إذن كتابي.", "صور أو مواد غير مرخصة.", "عبارات أو صور لا تتماشى مع قيم الجامعة أو القيم الوطنية."],
            },
            "أي إعلان ممول أو دعائي لصالح شركاء أو رعاة يخضع لمراجعة إضافية من مشرف المبادرة واعتماد رسمي من العمادة.",
            "إلزام القائد وفريق العمل بتوثيق تقارير الأداء الإعلامي.",
          ]} />
        </div>
        <div style={{ borderTop: "1px solid var(--k-divider)", paddingTop: "1.25rem" }}>
          <div style={{
            fontSize: "0.85rem", fontWeight: 700, color: "var(--k-teal)",
            marginBottom: "0.85rem", letterSpacing: "0.04em",
          }}>
            ثانياً: المواقع الإلكترونية للمبادرات
          </div>
          <NumberedList items={[
            {
              main: "لا يُسمح بإطلاق أي موقع إلكتروني مرتبط بالمبادرة إلا بعد:",
              sub: ["موافقة عمادة شؤون الطلاب على المبادرة.", "موافقة مسبقة على محتوى الموقع (نصوص، صور، تصميم)."],
            },
            "يجب أن يُوضَّح في الموقع بشكل صريح أنه «مبادرة طلابية» أو «حدث طلابي» تابع للجامعة.",
            "يشترط أن يكون المحتوى والتصميم أصيلاً وغير منسوخ من جهات أخرى.",
            "يخضع الموقع الإلكتروني لمراجعة دورية من لجنة المبادرات الطلابية لضمان التزامه باللوائح.",
          ]} />
        </div>
      </div>
    ),
  },
  {
    id: "finance",
    title: "ضوابط الصرف والمالية",
    icon: "◆",
    content: (
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <ArticleBlock num="المادة الأولى" title="مصادر الصرف" items={[
          "يتم الصرف على المبادرات من صندوق الطلاب، وفقاً للوائح وأنظمة الصندوق المعتمدة.",
          "يشمل ذلك جميع إجراءات المشتريات، طلب العهد، تسليم الفواتير، وإغلاق العهد.",
          "يمنع استلام أو صرف أي مبالغ نقدية مباشرة من الشركات أو الجهات الخارجية إلا عبر صندوق الطلاب.",
        ]} />
        <ArticleBlock num="المادة الثانية" title="أهداف الصرف" items={[
          "يخصص صرف دعم الصندوق في تنفيذ المبادرة وتحقيق مستهدفاتها المتفق عليها.",
          "تُعتمد أولويات الصرف وفق الاتفاق بين قادة المبادرة والفريق التنفيذي لعمادة شؤون الطلاب.",
          "يُمنع استخدام المبالغ في أي بنود أو أنشطة غير مرتبطة بالمبادرة أو مخالفة للوائح الجامعة.",
        ]} />
        <ArticleBlock num="المادة الثالثة" title="أولويات الصرف" items={[
          "الأولويات الأساسية: البنود الضرورية لضمان نجاح المبادرة مثل (المكان، المواد الأساسية، التجهيزات الفنية، الخدمات اللوجستية)، وتُحدد هذه البنود بالاتفاق بين قادة المبادرة وعمادة شؤون الطلاب وتعتمد مسبقاً.",
          "الأولويات النوعية والمميزة: ما يسهم في رفع جودة المبادرة وجعلها أكثر إبداعاً وتميزاً، ويتم الصرف عليها فقط بعد استيفاء جميع البنود الأساسية.",
        ]} />
        <ArticleBlock num="المادة الرابعة" title="الإجراءات المالية" items={[
          "لا يُعتمد أي صرف إلا بعد تقديم طلب رسمي مرفق بخطة صرف تفصيلية.",
          "يجب إغلاق جميع العهد المالية خلال المدة الزمنية التي يحددها صندوق الطلاب.",
          "في حال وجود فائض مالي بعد التنفيذ، تتم إعادته لصندوق الطلاب.",
        ]} />
        <ArticleBlock num="المادة الخامسة" title="أحكام عامة" items={[
          "جميع عمليات الصرف تخضع لرقابة صندوق الطلاب وعمادة شؤون الطلاب.",
          "تلتزم المبادرات الطلابية بمبدأ الشفافية المالية، ويجوز للجنة المبادرات الاطلاع على تفاصيل الصرف عند الحاجة.",
          "يحق للجامعة وقف الصرف أو استرداد المبالغ في حال ثبوت مخالفة مالية أو إدارية.",
          "يُشترط أن تمتثل جميع الفواتير للائحة المعتمدة من «صندوق الطلاب».",
          "يجب تسليم جميع الأصول والمقتنيات العينية الملموسة إلى فريق «المستودعات – حفظ الأصول» في «صندوق الطلاب».",
        ]} />
      </div>
    ),
  },
];

function AccordionSection({ section, index, open, onToggle }: {
  section: Section;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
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
          textAlign: "right", direction: "rtl",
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
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());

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
    <div dir="rtl" style={{
      minHeight: "100vh",
      background: "var(--k-bg)",
      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    }}>
      <Navbar />

      {/* ── Hero ── */}
      <div style={{
        padding: "5rem 2rem 3.5rem",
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
            لجنة المبادرات الطلابية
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
          لائحة وضوابط تنظيم المبادرات الطلابية
        </h1>
        <p style={{
          fontSize: "1rem", color: "var(--k-fg-60)", lineHeight: 1.8,
          maxWidth: 580, margin: "0 auto",
        }}>
          جامعة الملك فهد للبترول والمعادن — عمادة شؤون الطلاب
        </p>
      </div>

      {/* ── Controls ── */}
      <div style={{
        maxWidth: 800, margin: "0 auto",
        padding: "0 2rem 1rem",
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
          {allOpen ? "طي الكل" : "فتح الكل"}
        </button>
      </div>

      {/* ── Accordion ── */}
      <div style={{
        maxWidth: 800, margin: "0 auto",
        padding: "0 2rem 6rem",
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
