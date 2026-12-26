import React, { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { useUserInitiativeContext } from "@/contexts/UserInitiativeContext";
import { userUpdateInitiative, SessionExpiredError, getAuthHeaders } from "@/lib/api";
import { useLanguage } from "@/lib/i18n";
import { useUpload } from "@workspace/object-storage-web";

// ─── Status palette ───────────────────────────────────────────────────────────

const STATUS_PAL: Record<string, { c: string; bg: string; b: string }> = {
  "مقترحة":      { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  "قيد الدراسة": { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  "مقبولة":      { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  "مرفوضة":      { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  "مؤجلة":       { c: "var(--k-fg-faint)", bg: "var(--k-bg-2)",        b: "var(--k-divider)"          },
};

const STATUS_KEYS: Record<string, string> = {
  "مقترحة":      "status.proposed",
  "قيد الدراسة": "status.underReview",
  "مقبولة":      "status.accepted",
  "مرفوضة":      "status.rejected",
  "مؤجلة":       "status.deferred",
};

const ANSWER_LABEL_KEYS: Record<string, string> = {
  q0: "submit.q0.q", q1: "submit.q1.q", q2: "submit.q2.q",
  q4: "submit.q4.q", q8: "submit.q8.q",
  q9: "submit.q9.q", q10: "submit.q10.q",
  q11: "submit.q11.q", q12: "submit.q12.q",
  q13: "submit.q13.q", q14: "submit.q14.q",
  q15: "submit.q15.q", q16: "submit.q16.q",
};

const PAL_COLORS = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
];

// ─── MCQ option data (static, both AR and EN) ─────────────────────────────────

type MCQOpt = { value: string; ar: string; en: string };

const MCQ_OPTIONS: Record<"q0" | "q1" | "q2", MCQOpt[]> = {
  q0: [
    { value: "sports",      ar: "رياضية",                              en: "Sports" },
    { value: "business",    ar: "ريادة أعمال",                         en: "Business" },
    { value: "interactive", ar: "تفاعلية",                             en: "Interactive" },
    { value: "competition", ar: "مسابقات",                             en: "Competitions" },
    { value: "educational", ar: "تعليمية",                             en: "Educational" },
    { value: "cultural",    ar: "ثقافية",                              en: "Cultural" },
    { value: "social",      ar: "اجتماعية",                            en: "Social" },
    { value: "voluntary",   ar: "تطوعية",                              en: "Voluntary" },
    { value: "tech",        ar: "تقنية",                               en: "Technology" },
    { value: "other",       ar: "أخرى",                                en: "Other" },
  ],
  q1: [
    { value: "ongoing", ar: "مُبادرة مستمرة",          en: "Ongoing Initiative" },
    { value: "event",   ar: "مُبادرة بشكل حدث",         en: "Event-Based Initiative" },
    { value: "local",   ar: "مُبادرة بشراكة محلية",     en: "Local Partnership Initiative" },
    { value: "global",  ar: "مُبادرة بشراكة عالمية",    en: "Global Partnership Initiative" },
    { value: "other",   ar: "أخرى",                      en: "Other" },
  ],
  q2: [
    { value: "new",      ar: "مُبادرة جديدة",                    en: "New Initiative" },
    { value: "inspired", ar: "مُبادرة مستلهمة من حدث",            en: "Event-Inspired Initiative" },
    { value: "renewal",  ar: "مُبادرة لحدث سابق بنسخة جديدة",    en: "Renewed Previous Event Initiative" },
    { value: "other",    ar: "أخرى",                               en: "Other" },
  ],
};

function findMCQKey(qId: "q0" | "q1" | "q2", storedValue: string): string {
  if (!storedValue) return "";
  const opts = MCQ_OPTIONS[qId];
  const match = opts.find(o =>
    o.ar === storedValue || o.en === storedValue || o.value === storedValue
  );
  return match?.value ?? "";
}

function getMCQLabel(qId: "q0" | "q1" | "q2", key: string, lang: "ar" | "en"): string {
  const match = MCQ_OPTIONS[qId].find(o => o.value === key);
  return match ? match[lang] : key;
}

// ─── Question definitions ─────────────────────────────────────────────────────

interface EditQuestion {
  id: string;
  num: number;
  labelKey: string;
  type: "mcq" | "text" | "number" | "textarea" | "date" | "file";
  descKey?: string;
  placeholderKey?: string;
  hintDetailKey?: string;
  required: boolean;
  min?: number;
}

const EDIT_QUESTIONS: EditQuestion[] = [
  { id: "q0",  num: 1,  labelKey: "submit.q0.q",  type: "mcq",      required: true },
  { id: "q1",  num: 2,  labelKey: "submit.q1.q",  type: "mcq",      required: true },
  { id: "q2",  num: 3,  labelKey: "submit.q2.q",  type: "mcq",      required: true },
  { id: "q4",  num: 4,  labelKey: "submit.q4.q",  type: "text",     required: true, placeholderKey: "submit.q4.placeholder" },
  { id: "q8",  num: 5,  labelKey: "submit.q8.q",  type: "number",   required: true, descKey: "submit.q8.desc", placeholderKey: "submit.q8.placeholder", min: 10 },
  { id: "q9",  num: 6,  labelKey: "submit.q9.q",  type: "textarea", required: true, descKey: "submit.q9.desc",  placeholderKey: "submit.q9.placeholder",  hintDetailKey: "submit.q9.hintDetail" },
  { id: "q10", num: 7,  labelKey: "submit.q10.q", type: "textarea", required: true, descKey: "submit.q10.desc", placeholderKey: "submit.q10.placeholder", hintDetailKey: "submit.q10.hintDetail" },
  { id: "q11", num: 8,  labelKey: "submit.q11.q", type: "textarea", required: true, descKey: "submit.q11.desc", placeholderKey: "submit.q11.placeholder", hintDetailKey: "submit.q11.hintDetail" },
  { id: "q12", num: 9,  labelKey: "submit.q12.q", type: "textarea", required: true, placeholderKey: "submit.q12.placeholder", hintDetailKey: "submit.q12.hintDetail" },
  { id: "q13", num: 10, labelKey: "submit.q13.q", type: "textarea", required: true, descKey: "submit.q13.desc", placeholderKey: "submit.q13.placeholder", hintDetailKey: "submit.q13.hintDetail" },
  { id: "q14", num: 11, labelKey: "submit.q14.q", type: "textarea", required: true, descKey: "submit.q14.desc", placeholderKey: "submit.q14.placeholder", hintDetailKey: "submit.q14.hintDetail" },
  { id: "q15", num: 12, labelKey: "submit.q15.q", type: "date",     required: true },
  { id: "q16", num: 13, labelKey: "submit.q16.q", type: "file",     required: false, descKey: "submit.q16.desc" },
];

// ─── Controlled date input component ─────────────────────────────────────────

function DateInputEdit({ value, onChange, hasError }: {
  value: string;
  onChange: (v: string) => void;
  hasError: boolean;
}) {
  const { lang } = useLanguage();
  const parts = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const [day,   setDay]   = useState(parts?.[3] ?? "");
  const [month, setMonth] = useState(parts?.[2] ?? "");
  const [year,  setYear]  = useState(parts?.[1] ?? "");

  const bc = hasError ? "rgba(239,68,68,0.5)" : "var(--k-border)";
  const numSt: React.CSSProperties = {
    width: 72, padding: "0.6rem 0.5rem", textAlign: "center", direction: "ltr",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "1rem", color: "var(--k-fg)",
    background: "var(--k-bg)", border: `1.5px solid ${bc}`, borderRadius: "0.65rem",
    outline: "none", boxSizing: "border-box", transition: "border-color 0.15s",
  };

  const emit = (d: string, m: string, y: string) => {
    if (d && m && y) {
      onChange(`${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`);
    } else {
      onChange("");
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", direction: "ltr" }}>
      <input
        type="number" min={1} max={31} value={day}
        placeholder={lang === "ar" ? "يوم" : "Day"} style={numSt}
        onChange={e => { setDay(e.target.value); emit(e.target.value, month, year); }}
        onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
        onBlur={e => { e.currentTarget.style.borderColor = bc; }}
      />
      <span style={{ color: "var(--k-fg-faint)", fontSize: "1.1rem" }}>/</span>
      <input
        type="number" min={1} max={12} value={month}
        placeholder={lang === "ar" ? "شهر" : "Month"} style={numSt}
        onChange={e => { setMonth(e.target.value); emit(day, e.target.value, year); }}
        onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
        onBlur={e => { e.currentTarget.style.borderColor = bc; }}
      />
      <span style={{ color: "var(--k-fg-faint)", fontSize: "1.1rem" }}>/</span>
      <input
        type="number" min={2024} max={2030} value={year}
        placeholder={lang === "ar" ? "سنة" : "Year"} style={{ ...numSt, width: 100 }}
        onChange={e => { setYear(e.target.value); emit(day, month, e.target.value); }}
        onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
        onBlur={e => { e.currentTarget.style.borderColor = bc; }}
      />
    </div>
  );
}

// ─── Shared input styles ──────────────────────────────────────────────────────

const inputBase: React.CSSProperties = {
  width: "100%", boxSizing: "border-box",
  padding: "0.75rem 1rem",
  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
  fontSize: "0.92rem", color: "var(--k-fg)",
  background: "var(--k-bg)",
  border: "1.5px solid var(--k-border)",
  borderRadius: "0.65rem",
  outline: "none",
  transition: "border-color 0.15s, background 0.15s",
  direction: "rtl",
};

// ─── Main component ───────────────────────────────────────────────────────────

export default function UserInitiativePage() {
  const [, setLocation] = useLocation();
  const { initiative, loading, reload } = useUserInitiativeContext();
  const { t, dir, lang } = useLanguage();

  // ── view state ──
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // ── edit state ──
  const [editMode, setEditMode] = useState(false);
  const [editAnswers, setEditAnswers] = useState<Record<string, string>>({});
  const [editFileObj, setEditFileObj] = useState<File | null>(null);
  const [editFileUrl, setEditFileUrl] = useState<string | null>(null);
  const [editFileDisplayName, setEditFileDisplayName] = useState("");
  const [fileError, setFileError] = useState("");
  const [fileUploading, setFileUploading] = useState(false);
  const [fileUploadError, setFileUploadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [q8Error, setQ8Error] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadFile: uploadEditFile } = useUpload({ getHeaders: getAuthHeaders });

  const pal = initiative
    ? (STATUS_PAL[initiative.status] ?? { c: "var(--k-fg-muted)", bg: "var(--k-bg-2)", b: "var(--k-divider)" })
    : null;
  const statusLabel = initiative ? t(STATUS_KEYS[initiative.status] ?? "status.proposed") : null;
  const canEdit = initiative?.status === "مقترحة";

  function parseAnswers(): Record<string, { label: string; value: string }> {
    if (!initiative?.answers) return {};
    try { return JSON.parse(initiative.answers); } catch { return {}; }
  }

  function handleEditClick() {
    if (!canEdit) { setShowLockedModal(true); return; }
    const stored = parseAnswers();

    const init: Record<string, string> = {};
    for (const q of EDIT_QUESTIONS) {
      const raw = stored[q.id]?.value ?? "";
      if (q.type === "mcq" && ["q0", "q1", "q2"].includes(q.id)) {
        init[q.id] = findMCQKey(q.id as "q0" | "q1" | "q2", raw);
      } else {
        init[q.id] = raw;
      }
    }
    setEditAnswers(init);
    setEditFileObj(null);
    setEditFileUrl(null);
    setEditFileDisplayName("");
    setFileError("");
    setFileUploading(false);
    setFileUploadError("");
    setSaveError("");
    setSessionExpired(false);
    setValidationErrors([]);
    setQ8Error("");
    setEditMode(true);
  }

  async function handleFileChange(file: File) {
    const MAX = 10 * 1024 * 1024;
    if (file.size > MAX) {
      setFileError(t("userInit.fileSizeError"));
      return;
    }
    setFileError("");
    setFileUploadError("");
    setEditFileObj(file);
    setEditFileDisplayName(file.name);
    setEditFileUrl(null);
    setFileUploading(true);
    const result = await uploadEditFile(file);
    setFileUploading(false);
    if (result) {
      setEditFileUrl(result.objectPath);
      setEditAnswers(prev => ({ ...prev, q16: file.name }));
    } else {
      setEditFileDisplayName("");
      setEditFileObj(null);
      setFileUploadError(lang === "ar" ? "فشل رفع الملف. حاول مرة أخرى." : "Upload failed. Please try again.");
    }
  }

  function validate(): string[] {
    const missing: string[] = [];
    for (const q of EDIT_QUESTIONS) {
      if (!q.required) continue;
      const val = (editAnswers[q.id] ?? "").trim();
      if (!val) missing.push(q.id);
    }
    const ts = parseInt(editAnswers["q8"] ?? "0", 10);
    if (!missing.includes("q8") && (isNaN(ts) || ts < 10)) {
      missing.push("q8_min");
    }
    const dateStr = (editAnswers["q15"] ?? "").trim();
    if (!missing.includes("q15") && dateStr) {
      const [yStr, mStr, dStr] = dateStr.split("-");
      const yearNum  = parseInt(yStr  ?? "", 10);
      const monthNum = parseInt(mStr  ?? "", 10);
      const dayNum   = parseInt(dStr  ?? "", 10);
      let dateInvalid = isNaN(yearNum) || yearNum < 2024 || yearNum > 2030;
      if (!dateInvalid) {
        const check = new Date(yearNum, monthNum - 1, dayNum);
        dateInvalid =
          check.getFullYear() !== yearNum ||
          check.getMonth() !== monthNum - 1 ||
          check.getDate() !== dayNum;
      }
      if (dateInvalid) missing.push("q15_range");
    }
    const fileObj = editFileObj;
    if (fileObj && fileObj.size > 10 * 1024 * 1024) {
      missing.push("q16_size");
    }
    return missing;
  }

  async function handleSave() {
    const errors = validate();
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    setValidationErrors([]);
    setSaving(true);
    setSaveError("");
    setSessionExpired(false);
    try {
      const answersJson: Record<string, { label: string; value: string }> = {};
      for (const q of EDIT_QUESTIONS) {
        let value = editAnswers[q.id] ?? "";
        if (q.type === "mcq" && ["q0", "q1", "q2"].includes(q.id)) {
          value = getMCQLabel(q.id as "q0" | "q1" | "q2", value, "ar");
        }
        answersJson[q.id] = { label: q.id, value };
      }

      const getStr = (id: string) => editAnswers[id] ?? "";
      const mcqVal = (id: "q0" | "q1" | "q2") =>
        getMCQLabel(id, editAnswers[id] ?? "", "ar");

      await userUpdateInitiative(initiative!.id, {
        answers:     JSON.stringify(answersJson),
        name:        getStr("q4") || (lang === "ar" ? "بدون اسم" : "Untitled"),
        description: getStr("q9"),
        category:    mcqVal("q0") || mcqVal("q1") || "other",
        teamSize:    getStr("q8") || (lang === "ar" ? "غير محدد" : "Unspecified"),
        budget:      getStr("q10") || (lang === "ar" ? "غير محدد" : "Unspecified"),
        ...(editFileUrl ? { fileUrl: editFileUrl } : {}),
      });
      await reload();
      setEditMode(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } catch (e) {
      if (e instanceof SessionExpiredError) {
        setSessionExpired(true);
      } else {
        setSaveError(t("userInit.saveFailed"));
      }
    } finally {
      setSaving(false);
    }
  }

  function formatDateLocale(dateStr: string) {
    try {
      return new Date(dateStr).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-US", {
        year: "numeric", month: "long", day: "numeric",
      });
    } catch { return dateStr; }
  }

  const answers = parseAnswers();
  const answerEntries = Object.entries(answers);

  // ─── Question input renderer ─────────────────────────────────────────────
  function renderInput(q: EditQuestion) {
    const value = editAnswers[q.id] ?? "";
    const hasError = validationErrors.includes(q.id)
      || (q.id === "q8" && validationErrors.includes("q8_min"))
      || (q.id === "q15" && validationErrors.includes("q15_range"))
      || (q.id === "q16" && validationErrors.includes("q16_size"));
    const borderColor = hasError ? "var(--k-c-orange)" : "var(--k-border)";
    const focusBorder = hasError ? "var(--k-c-orange)" : "var(--k-teal)";

    if (q.type === "mcq") {
      const qId = q.id as "q0" | "q1" | "q2";
      const opts = MCQ_OPTIONS[qId];
      return (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {opts.map(opt => {
            const selected = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setEditAnswers(prev => ({ ...prev, [q.id]: opt.value }));
                  setValidationErrors(prev => prev.filter(e => e !== q.id));
                }}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "999px",
                  border: selected ? "1.5px solid var(--k-teal)" : `1.5px solid ${borderColor}`,
                  background: selected ? "rgba(26,171,181,0.14)" : "var(--k-bg)",
                  color: selected ? "var(--k-teal)" : "var(--k-fg)",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.85rem", fontWeight: selected ? 700 : 400,
                  cursor: "pointer",
                  transition: "all 0.15s",
                  whiteSpace: "nowrap",
                }}
              >
                {opt[lang]}
              </button>
            );
          })}
        </div>
      );
    }

    if (q.type === "text") {
      return (
        <input
          type="text"
          value={value}
          placeholder={q.placeholderKey ? t(q.placeholderKey) : ""}
          onChange={e => {
            setEditAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
            if (e.target.value.trim()) setValidationErrors(prev => prev.filter(x => x !== q.id));
          }}
          style={{ ...inputBase, borderColor, resize: undefined }}
          onFocus={e => { e.currentTarget.style.borderColor = focusBorder; }}
          onBlur={e => { e.currentTarget.style.borderColor = (editAnswers[q.id] ?? "").trim() ? "var(--k-border)" : borderColor; }}
        />
      );
    }

    if (q.type === "number") {
      return (
        <>
          <input
            type="number"
            value={value}
            min={q.min}
            placeholder={q.placeholderKey ? t(q.placeholderKey) : ""}
            onChange={e => {
              setEditAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
              setValidationErrors(prev => prev.filter(x => x !== q.id && x !== "q8_min"));
              setQ8Error("");
            }}
            onBlur={() => {
              const ts = parseInt(editAnswers["q8"] ?? "", 10);
              if (!isNaN(ts) && ts < 10) {
                setQ8Error(t("submit.minTeam"));
              } else {
                setQ8Error("");
              }
            }}
            style={{ ...inputBase, width: 160, direction: "ltr", textAlign: "center", borderColor, resize: undefined }}
            onFocus={e => { e.currentTarget.style.borderColor = focusBorder; }}
          />
          {q8Error && (
            <div style={{ fontSize: "0.8rem", color: "var(--k-c-orange)", marginTop: "0.3rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
              {q8Error}
            </div>
          )}
        </>
      );
    }

    if (q.type === "textarea") {
      return (
        <textarea
          rows={4}
          value={value}
          placeholder={q.placeholderKey ? t(q.placeholderKey) : ""}
          onChange={e => {
            setEditAnswers(prev => ({ ...prev, [q.id]: e.target.value }));
            if (e.target.value.trim()) setValidationErrors(prev => prev.filter(x => x !== q.id));
          }}
          style={{ ...inputBase, resize: "vertical", borderColor }}
          onFocus={e => { e.currentTarget.style.borderColor = focusBorder; }}
          onBlur={e => { e.currentTarget.style.borderColor = (editAnswers[q.id] ?? "").trim() ? "var(--k-border)" : borderColor; }}
        />
      );
    }

    if (q.type === "date") {
      return (
        <DateInputEdit
          value={value}
          hasError={hasError}
          onChange={v => {
            setEditAnswers(prev => ({ ...prev, [q.id]: v }));
            setValidationErrors(prev => prev.filter(x => x !== q.id && x !== "q15_range"));
          }}
        />
      );
    }

    if (q.type === "file") {
      const storedFilename = editAnswers["q16"] ?? "";
      const displayName = editFileDisplayName || (storedFilename && !storedFilename.startsWith("/objects/") ? storedFilename : (storedFilename.startsWith("/objects/") ? (lang === "ar" ? "الملف الحالي" : "Current file") : ""));
      const currentFileUrl = editFileUrl
        ? `/api/storage${editFileUrl}`
        : (initiative?.fileUrl ? `/api/storage${initiative.fileUrl}` : null);
      return (
        <div>
          {(displayName || storedFilename) && (
            <div style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              padding: "0.6rem 0.9rem", marginBottom: "0.75rem",
              background: "var(--k-c-teal-bg)", border: "1px solid var(--k-c-teal-border)",
              borderRadius: "0.65rem", fontSize: "0.84rem", color: "var(--k-c-teal)",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            }}>
              <span>📄</span>
              {currentFileUrl ? (
                <a
                  href={currentFileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ flex: 1, wordBreak: "break-all", color: "var(--k-teal)", textDecoration: "underline", textDecorationStyle: "dotted" }}
                >
                  {displayName || storedFilename}
                </a>
              ) : (
                <span style={{ flex: 1, wordBreak: "break-all" }}>{displayName || storedFilename}</span>
              )}
              {fileUploading && (
                <span style={{ fontSize: "0.75rem", color: "var(--k-fg-faint)", flexShrink: 0 }}>
                  {lang === "ar" ? "جارٍ الرفع…" : "Uploading…"}
                </span>
              )}
              {!fileUploading && editFileUrl && (
                <span style={{ fontSize: "0.75rem", color: "var(--k-teal)", flexShrink: 0 }}>✓</span>
              )}
              {!fileUploading && !editFileUrl && storedFilename && (
                <span style={{ fontSize: "0.75rem", opacity: 0.7, flexShrink: 0 }}>{t("userInit.currentFile")}</span>
              )}
            </div>
          )}
          <div
            onClick={() => !fileUploading && fileInputRef.current?.click()}
            onDragOver={e => { e.preventDefault(); }}
            onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) void handleFileChange(f); }}
            style={{
              padding: "1.25rem", border: `1.5px dashed ${fileError ? "var(--k-c-orange)" : "var(--k-border)"}`,
              borderRadius: "0.75rem", cursor: fileUploading ? "wait" : "pointer", textAlign: "center",
              background: "var(--k-bg-2)", transition: "border-color 0.15s",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              opacity: fileUploading ? 0.65 : 1,
            }}
          >
            <div style={{ fontSize: "1.5rem", marginBottom: "0.35rem" }}>{fileUploading ? "⏳" : "📎"}</div>
            <div style={{ fontSize: "0.85rem", color: "var(--k-fg-muted)" }}>
              {fileUploading ? (
                <span style={{ color: "var(--k-teal)", fontWeight: 600 }}>
                  {lang === "ar" ? "جارٍ رفع الملف…" : "Uploading…"}
                </span>
              ) : (
                <>
                  <span style={{ color: "var(--k-teal)", fontWeight: 600 }}>
                    {t("submit.fileChoose")}
                  </span>
                  {" "}{t("submit.fileDrag")}
                </>
              )}
            </div>
            <div style={{ fontSize: "0.74rem", color: "var(--k-fg-faint)", marginTop: "0.25rem" }}>
              {t("submit.maxFileSize")} · .pdf, .doc, .docx, .pptx, .ppt
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx,.pptx,.ppt"
            style={{ display: "none" }}
            onChange={e => { const f = e.target.files?.[0]; if (f) void handleFileChange(f); }}
          />
          {fileError && (
            <div style={{ fontSize: "0.8rem", color: "var(--k-c-orange)", marginTop: "0.4rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
              {fileError}
            </div>
          )}
          {fileUploadError && (
            <div style={{ fontSize: "0.8rem", color: "var(--k-c-orange)", marginTop: "0.4rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
              ⚠ {fileUploadError}
            </div>
          )}
        </div>
      );
    }

    return null;
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "var(--k-bg)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", display: "flex", flexDirection: "column" }}>
      <Navbar />

      {/* Success banner */}
      {saveSuccess && (
        <div style={{
          position: "fixed", top: "4.5rem", left: "50%", transform: "translateX(-50%)",
          zIndex: 300, padding: "0.75rem 1.5rem",
          background: "var(--k-c-teal-bg)", border: "1px solid var(--k-c-teal-border)",
          borderRadius: "999px", fontSize: "0.88rem", fontWeight: 600,
          color: "var(--k-c-teal)", boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          display: "flex", alignItems: "center", gap: "0.5rem",
          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
          whiteSpace: "nowrap",
        }}>
          ✓ {t("userInit.saveSuccess")}
        </div>
      )}

      <div style={{ flex: 1, maxWidth: 760, width: "100%", margin: "0 auto", padding: "2.5rem 1.25rem 5rem", direction: dir }}>
        <button
          onClick={() => setLocation("/user")}
          style={{ background: "none", border: "none", color: "var(--k-fg-muted)", fontFamily: "'IBM Plex Sans Arabic', sans-serif", fontSize: "0.84rem", cursor: "pointer", padding: 0, marginBottom: "1.5rem" }}
        >
          ← {t("userInit.dashboard")}
        </button>

        {loading ? (
          <div style={{ color: "var(--k-fg-faint)", textAlign: "center", padding: "4rem" }}>{lang === "ar" ? "جارٍ التحميل…" : "Loading…"}</div>
        ) : !initiative ? (
          <div style={{
            textAlign: "center", padding: "4rem 2rem",
            background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
            borderRadius: "1.25rem",
          }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🚀</div>
            <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1.3rem", color: "var(--k-fg)", margin: "0 0 0.75rem" }}>
              {t("userInit.noInit")}
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", margin: "0 0 1.5rem", lineHeight: 1.7 }}>
              {t("user.noInitiative")}
            </p>
            <button
              onClick={() => setLocation("/apply")}
              style={{
                padding: "0.75rem 2rem", background: "var(--k-teal)", color: "#fff",
                border: "none", borderRadius: "999px",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.95rem", fontWeight: 700, cursor: "pointer",
                boxShadow: "0 4px 16px rgba(26,171,181,0.3)",
              }}
            >
              {t("userInit.submitNow")}
            </button>
          </div>
        ) : (
          <>
            {/* Initiative header */}
            <div style={{ marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
                <h1 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--k-fg)", margin: 0 }}>
                  {initiative.name}
                </h1>
                {pal && (
                  <span style={{
                    display: "inline-block", padding: "0.25rem 0.85rem",
                    background: pal.bg, border: `1px solid ${pal.b}`,
                    borderRadius: "999px", fontSize: "0.76rem", fontWeight: 700, color: pal.c,
                  }}>
                    {statusLabel}
                  </span>
                )}
              </div>
              <p style={{ fontSize: "0.82rem", color: "var(--k-fg-faint)", margin: 0 }}>
                {lang === "ar" ? "تاريخ التقديم:" : "Submitted:"} {formatDateLocale(initiative.createdAt)}
              </p>
            </div>

            {/* Answers card */}
            {answerEntries.length > 0 ? (
              <div style={{
                background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
                borderRadius: "1.25rem", overflow: "hidden", marginBottom: "1.5rem",
                boxShadow: "0 4px 24px rgba(0,0,0,0.1)",
              }}>
                <div style={{
                  padding: "0.85rem 1.5rem",
                  background: "linear-gradient(90deg, rgba(26,171,181,0.12), rgba(26,171,181,0.04))",
                  borderBottom: "1px solid var(--k-border)",
                  fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em",
                  color: "var(--k-teal)", textTransform: "uppercase" as const,
                }}>
                  {t("userInit.answers")} — {answerEntries.length} {lang === "ar" ? "سؤال" : "questions"}
                </div>
                {answerEntries.map(([key, item], idx) => {
                  const color = PAL_COLORS[idx % PAL_COLORS.length];
                  const labelKey = ANSWER_LABEL_KEYS[key];
                  const displayLabel = labelKey ? t(labelKey) : (item.label ?? key);
                  return (
                    <div key={key} style={{
                      display: "flex", alignItems: "flex-start", gap: "1rem",
                      padding: "1rem 1.5rem",
                      borderBottom: idx < answerEntries.length - 1 ? "1px solid var(--k-divider)" : "none",
                    }}>
                      <span style={{
                        flexShrink: 0, width: 28, height: 28, borderRadius: "50%",
                        background: color.bg, border: `1.5px solid ${color.b}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "0.72rem", fontWeight: 700, color: color.c, marginTop: "0.1rem",
                      }}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--k-fg-faint)", marginBottom: "0.25rem" }}>
                          {displayLabel}
                        </div>
                        <div style={{ fontSize: "0.9rem", color: "var(--k-fg)", lineHeight: 1.6, wordBreak: "break-word" }}>
                          {key === "q16" && initiative?.fileUrl ? (
                            <a
                              href={`/api/storage${initiative.fileUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ color: "var(--k-teal)", textDecoration: "underline", textDecorationStyle: "dotted" }}
                            >
                              {lang === "ar" ? "📄 عرض الملف / تحميله" : "📄 View / Download File"}
                            </a>
                          ) : (
                            item.value || "—"
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{
                padding: "1.5rem", background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
                borderRadius: "1rem", marginBottom: "1.5rem", color: "var(--k-fg-faint)", fontSize: "0.88rem",
              }}>
                {lang === "ar" ? "لا توجد تفاصيل إجابات محفوظة لهذه المبادرة." : "No saved answer details for this initiative."}
              </div>
            )}

            <button
              onClick={handleEditClick}
              style={{
                padding: "0.75rem 2rem",
                background: canEdit ? "var(--k-teal)" : "var(--k-bg-2)",
                color: canEdit ? "#fff" : "var(--k-fg-muted)",
                border: canEdit ? "none" : "1px solid var(--k-border)",
                borderRadius: "999px",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.95rem", fontWeight: 700, cursor: "pointer",
                boxShadow: canEdit ? "0 4px 16px rgba(26,171,181,0.3)" : "none",
                transition: "all 150ms",
              }}
            >
              {t("userInit.edit")}
            </button>
          </>
        )}
      </div>

      {/* ── Full Edit Modal ────────────────────────────────────────────────────── */}
      {editMode && initiative && (
        <div
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 200, padding: "1rem",
          }}
        >
          <div
            style={{
              background: "var(--k-bg)", border: "1px solid var(--k-border)",
              borderRadius: "1.25rem",
              maxWidth: 680, width: "100%",
              maxHeight: "92vh", display: "flex", flexDirection: "column",
              boxShadow: "0 20px 80px rgba(0,0,0,0.5)",
              direction: dir,
            }}
          >
            {/* Modal header */}
            <div style={{
              padding: "1.1rem 1.5rem",
              borderBottom: "1px solid var(--k-border)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexShrink: 0,
            }}>
              <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1.05rem", color: "var(--k-fg)", margin: 0 }}>
                ✏️ {t("userInit.editMode")}
              </h2>
              <button
                onClick={() => { if (!saving) setEditMode(false); }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-fg-muted)", fontSize: "1.3rem", padding: "0.2rem", lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {/* Scrollable body */}
            <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem 1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {EDIT_QUESTIONS.map((q, idx) => {
                const hasError = validationErrors.includes(q.id)
                  || (q.id === "q8" && validationErrors.includes("q8_min"))
                  || (q.id === "q15" && validationErrors.includes("q15_range"))
                  || (q.id === "q16" && validationErrors.includes("q16_size"));
                return (
                  <div key={q.id}>
                    {/* Question label */}
                    <div style={{ marginBottom: "0.5rem" }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginBottom: q.descKey ? "0.2rem" : 0 }}>
                        <span style={{
                          flexShrink: 0, width: 22, height: 22, borderRadius: "50%",
                          background: hasError ? "rgba(239,68,68,0.12)" : PAL_COLORS[idx % PAL_COLORS.length].bg,
                          border: `1.5px solid ${hasError ? "rgba(239,68,68,0.4)" : PAL_COLORS[idx % PAL_COLORS.length].b}`,
                          display: "inline-flex", alignItems: "center", justifyContent: "center",
                          fontSize: "0.65rem", fontWeight: 700,
                          color: hasError ? "rgba(239,68,68,0.85)" : PAL_COLORS[idx % PAL_COLORS.length].c,
                          lineHeight: 1,
                        }}>
                          {String(q.num).padStart(2, "0")}
                        </span>
                        <label style={{
                          fontSize: "0.85rem", fontWeight: 700,
                          color: hasError ? "rgba(239,68,68,0.85)" : "var(--k-fg)",
                          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                          cursor: "default",
                        }}>
                          {t(q.labelKey)}
                          {q.required && (
                            <span style={{ color: "var(--k-c-orange)", marginRight: "0.25rem", fontWeight: 400, fontSize: "0.75rem" }}>
                              *
                            </span>
                          )}
                        </label>
                      </div>
                      {q.descKey && (
                        <p style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", margin: "0.2rem 0 0 2rem", lineHeight: 1.5, fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
                          {t(q.descKey)}
                        </p>
                      )}
                      {hasError && q.id !== "q8" && (
                        <p style={{ fontSize: "0.76rem", color: "rgba(239,68,68,0.85)", margin: "0.2rem 0 0 2rem", fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
                          ← {t("userInit.required")}
                        </p>
                      )}
                    </div>

                    {/* Input */}
                    {renderInput(q)}

                    {/* Submit-parity hint detail for textareas */}
                    {q.hintDetailKey && (
                      <div style={{
                        marginTop: "0.5rem",
                        padding: "0.5rem 0.75rem",
                        background: "rgba(26,171,181,0.06)",
                        border: "1px solid rgba(26,171,181,0.18)",
                        borderRadius: "0.5rem",
                        fontSize: "0.76rem",
                        color: "var(--k-fg-muted)",
                        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                        lineHeight: 1.5,
                        display: "flex", gap: "0.4rem", alignItems: "flex-start",
                      }}>
                        <span style={{ color: "var(--k-teal)", flexShrink: 0 }}>💡</span>
                        <span>{t(q.hintDetailKey)}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Modal footer */}
            <div style={{
              padding: "1rem 1.5rem",
              borderTop: "1px solid var(--k-border)",
              flexShrink: 0,
            }}>
              {/* Session expired */}
              {sessionExpired && (
                <div style={{
                  padding: "0.65rem 1rem", marginBottom: "0.75rem",
                  background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)",
                  borderRadius: "0.65rem", fontSize: "0.84rem", color: "var(--k-c-orange)",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap",
                }}>
                  <span>{t("userInit.sessionExpired")}</span>
                  <button
                    onClick={() => setLocation("/sign-in?returnTo=/user/initiative")}
                    style={{
                      padding: "0.3rem 1rem", background: "var(--k-c-orange)", color: "#fff",
                      border: "none", borderRadius: "999px",
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      fontSize: "0.82rem", fontWeight: 700, cursor: "pointer",
                    }}
                  >
                    {t("userInit.signIn")}
                  </button>
                </div>
              )}

              {/* Generic error */}
              {saveError && !sessionExpired && (
                <div style={{
                  padding: "0.6rem 1rem", marginBottom: "0.75rem",
                  background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)",
                  borderRadius: "0.65rem", fontSize: "0.84rem", color: "var(--k-c-orange)",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                }}>
                  {saveError}
                </div>
              )}

              {/* Validation error summary */}
              {validationErrors.length > 0 && (
                <div style={{
                  padding: "0.6rem 1rem", marginBottom: "0.75rem",
                  background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.3)",
                  borderRadius: "0.65rem", fontSize: "0.84rem", color: "rgba(239,68,68,0.9)",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                }}>
                  {t("userInit.validationError")}
                </div>
              )}

              {/* Buttons */}
              <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
                <button
                  onClick={() => setEditMode(false)}
                  disabled={saving}
                  style={{
                    padding: "0.65rem 1.5rem", background: "none",
                    border: "1px solid var(--k-border)", borderRadius: "999px",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.9rem", color: "var(--k-fg-muted)", cursor: "pointer", fontWeight: 500,
                  }}
                >
                  {t("userInit.cancel")}
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  style={{
                    padding: "0.65rem 1.75rem",
                    background: saving ? "rgba(26,171,181,0.3)" : "var(--k-teal)",
                    color: saving ? "var(--k-teal)" : "#fff",
                    border: "none", borderRadius: "999px",
                    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                    fontSize: "0.9rem", fontWeight: 700,
                    cursor: saving ? "wait" : "pointer",
                    transition: "all 150ms",
                    minWidth: 120,
                  }}
                >
                  {saving ? (lang === "ar" ? "جارٍ الحفظ…" : "Saving…") : t("userInit.save")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Locked Modal ─────────────────────────────────────────────────────── */}
      {showLockedModal && initiative && pal && (
        <div
          onClick={() => setShowLockedModal(false)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: 200, padding: "1.5rem",
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "var(--k-bg-2)", border: "1px solid var(--k-border)",
              borderRadius: "1.25rem", padding: "2rem", maxWidth: 420, width: "100%",
              direction: dir, textAlign: "center",
            }}
          >
            <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🔒</div>
            <h2 style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1.2rem", color: "var(--k-fg)", margin: "0 0 0.75rem" }}>
              {t("user.cannotEdit")}
            </h2>
            <p style={{ fontSize: "0.88rem", color: "var(--k-fg-muted)", lineHeight: 1.7, margin: "0 0 0.75rem" }}>
              {lang === "ar" ? "انتقل طلبك إلى مرحلة:" : "Your request has moved to:"}
            </p>
            <span style={{
              display: "inline-block", padding: "0.3rem 1rem",
              background: pal.bg, border: `1px solid ${pal.b}`,
              borderRadius: "999px", fontSize: "0.82rem", fontWeight: 700, color: pal.c,
              marginBottom: "1rem",
            }}>
              {statusLabel}
            </span>
            <p style={{ fontSize: "0.82rem", color: "var(--k-fg-muted)", lineHeight: 1.6, margin: "0 0 1.5rem" }}>
              {t("user.cannotEditDesc")}
            </p>
            <button
              onClick={() => setShowLockedModal(false)}
              style={{
                padding: "0.6rem 1.75rem", background: "var(--k-teal)", color: "#fff",
                border: "none", borderRadius: "999px",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.9rem", fontWeight: 700, cursor: "pointer",
              }}
            >
              {t("user.ok")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
