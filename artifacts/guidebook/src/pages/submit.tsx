import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Navbar } from "@/components/Navbar";
import { submitInitiative, checkUserSubmission } from "@/lib/api";
import { getUserSession } from "@/pages/sign-in-up";
import { DRAFT_KEY } from "@/pages/submit-edit";
import { useLanguage } from "@/lib/i18n";
import { useUpload } from "@workspace/object-storage-web";
import { useIsMobile } from "@/lib/useIsMobile";

// ─── 7-colour palette (matches index.css variables) ──────────────────────────

const PAL = [
  { c: "var(--k-c-blue)",   bg: "var(--k-c-blue-bg)",   b: "var(--k-c-blue-border)"   },
  { c: "var(--k-c-teal)",   bg: "var(--k-c-teal-bg)",   b: "var(--k-c-teal-border)"   },
  { c: "var(--k-c-purple)", bg: "var(--k-c-purple-bg)", b: "var(--k-c-purple-border)" },
  { c: "var(--k-c-amber)",  bg: "var(--k-c-amber-bg)",  b: "var(--k-c-amber-border)"  },
  { c: "var(--k-c-orange)", bg: "var(--k-c-orange-bg)", b: "var(--k-c-orange-border)" },
  { c: "var(--k-c-indigo)", bg: "var(--k-c-indigo-bg)", b: "var(--k-c-indigo-border)" },
  { c: "var(--k-c-pink)",   bg: "var(--k-c-pink-bg)",   b: "var(--k-c-pink-border)"   },
] as const;

// ─── Question types ─────────────────────────────────────────────────────────

type AnswerType = "text" | "textarea" | "mcq" | "file" | "checkboxes" | "number" | "date" | "contact";

interface MCQOption {
  value: string;
  label: string;
}

interface Question {
  id: string;
  num: number;
  section: string;
  question: string;
  description?: string;
  answerType: AnswerType;
  placeholder?: string;
  min?: number;
  options?: MCQOption[];
  hint: string;
  hintDetail: string;
}

// ─── Real questions from the initiative submission form ──────────────────────

function getQuestions(t: (k: string) => string): Question[] { return [
  {
    id: "q0",
    num: 1,
    section: t("submit.sec.classification"),
    question: t("submit.q0.q"),
    answerType: "mcq",
    options: [
      { value: "sports",      label: t("submit.q0.sports") },
      { value: "business",    label: t("submit.q0.business") },
      { value: "interactive", label: t("submit.q0.interactive") },
      { value: "competition", label: t("submit.q0.competition") },
      { value: "educational", label: t("submit.q0.educational") },
      { value: "cultural",    label: t("submit.q0.cultural") },
      { value: "social",      label: t("submit.q0.social") },
      { value: "voluntary",   label: t("submit.q0.voluntary") },
      { value: "tech",        label: t("submit.q0.tech") },
      { value: "other",       label: t("submit.q0.other") },
    ],
    hint: t("submit.q0.hint"),
    hintDetail: t("submit.q0.hintDetail"),
  },
  {
    id: "q1",
    num: 2,
    section: t("submit.sec.registration"),
    question: t("submit.q1.q"),
    answerType: "mcq",
    options: [
      { value: "ongoing", label: t("submit.q1.ongoing") },
      { value: "event",   label: t("submit.q1.event") },
      { value: "local",   label: t("submit.q1.local") },
      { value: "global",  label: t("submit.q1.global") },
      { value: "other",   label: t("submit.q0.other") },
    ],
    hint: t("submit.q1.hint"),
    hintDetail: t("submit.q1.hintDetail"),
  },
  {
    id: "q2",
    num: 3,
    section: t("submit.sec.registration"),
    question: t("submit.q2.q"),
    answerType: "mcq",
    options: [
      { value: "new",      label: t("submit.q2.new") },
      { value: "inspired", label: t("submit.q2.inspired") },
      { value: "renewal",  label: t("submit.q2.renewal") },
      { value: "other",    label: t("submit.q0.other") },
    ],
    hint: t("submit.q2.hint"),
    hintDetail: t("submit.q2.hintDetail"),
  },
  {
    id: "q4",
    num: 4,
    section: t("submit.sec.teamData"),
    question: t("submit.q4.q"),
    answerType: "text",
    placeholder: t("submit.q4.placeholder"),
    hint: t("submit.q4.hint"),
    hintDetail: t("submit.q4.hintDetail"),
  },
  {
    id: "q8",
    num: 5,
    section: t("submit.sec.teamData"),
    question: t("submit.q8.q"),
    description: t("submit.q8.desc"),
    answerType: "number",
    placeholder: t("submit.q8.placeholder"),
    min: 10,
    hint: t("submit.q8.hint"),
    hintDetail: t("submit.q8.hintDetail"),
  },
  {
    id: "q9",
    num: 6,
    section: t("submit.sec.details"),
    question: t("submit.q9.q"),
    description: t("submit.q9.desc"),
    answerType: "textarea",
    placeholder: t("submit.q9.placeholder"),
    hint: t("submit.q9.hint"),
    hintDetail: t("submit.q9.hintDetail"),
  },
  {
    id: "q10",
    num: 7,
    section: t("submit.sec.details"),
    question: t("submit.q10.q"),
    description: t("submit.q10.desc"),
    answerType: "textarea",
    placeholder: t("submit.q10.placeholder"),
    hint: t("submit.q10.hint"),
    hintDetail: t("submit.q10.hintDetail"),
  },
  {
    id: "q11",
    num: 8,
    section: t("submit.sec.details"),
    question: t("submit.q11.q"),
    description: t("submit.q11.desc"),
    answerType: "textarea",
    placeholder: t("submit.q11.placeholder"),
    hint: t("submit.q11.hint"),
    hintDetail: t("submit.q11.hintDetail"),
  },
  {
    id: "q12",
    num: 9,
    section: t("submit.sec.innovation"),
    question: t("submit.q12.q"),
    answerType: "textarea",
    placeholder: t("submit.q12.placeholder"),
    hint: t("submit.q12.hint"),
    hintDetail: t("submit.q12.hintDetail"),
  },
  {
    id: "q13",
    num: 10,
    section: t("submit.sec.innovation"),
    question: t("submit.q13.q"),
    description: t("submit.q13.desc"),
    answerType: "textarea",
    placeholder: t("submit.q13.placeholder"),
    hint: t("submit.q13.hint"),
    hintDetail: t("submit.q13.hintDetail"),
  },
  {
    id: "q14",
    num: 11,
    section: t("submit.sec.goals"),
    question: t("submit.q14.q"),
    description: t("submit.q14.desc"),
    answerType: "textarea",
    placeholder: t("submit.q14.placeholder"),
    hint: t("submit.q14.hint"),
    hintDetail: t("submit.q14.hintDetail"),
  },
  {
    id: "q15",
    num: 12,
    section: t("submit.sec.goals"),
    question: t("submit.q15.q"),
    answerType: "date",
    hint: t("submit.q15.hint"),
    hintDetail: t("submit.q15.hintDetail"),
  },
  {
    id: "q16",
    num: 13,
    section: t("submit.sec.docs"),
    question: t("submit.q16.q"),
    description: t("submit.q16.desc"),
    answerType: "file",
    hint: t("submit.q16.hint"),
    hintDetail: t("submit.q16.hintDetail"),
  },
]; }

// ─── Answer Input Components ─────────────────────────────────────────────────

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const { t, dir } = useLanguage();
  return (
    <input
      type="text"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder ?? t("submit.writeHere")}
      style={{
        width: "100%", boxSizing: "border-box",
        padding: "0.8rem 1rem",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        fontSize: "0.97rem", color: "var(--k-fg)",
        background: "rgba(17,95,102,0.08)",
        border: "1.5px solid rgba(17,95,102,0.22)",
        borderRadius: "0.65rem",
        outline: "none",
        transition: "border-color 0.18s ease, background 0.18s ease",
        direction: dir,
      }}
      onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; e.currentTarget.style.background = "rgba(17,95,102,0.14)"; }}
      onBlur={e => { e.currentTarget.style.borderColor = "var(--k-teal-20)"; e.currentTarget.style.background = "rgba(17,95,102,0.08)"; }}
    />
  );
}

function TextareaInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const { t, dir } = useLanguage();
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder ?? t("submit.writeHere")}
      rows={5}
      style={{
        width: "100%", boxSizing: "border-box",
        padding: "0.8rem 1rem",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        fontSize: "0.95rem", color: "var(--k-fg)", lineHeight: 1.75,
        background: "rgba(17,95,102,0.08)",
        border: "1.5px solid rgba(17,95,102,0.22)",
        borderRadius: "0.65rem",
        outline: "none", resize: "vertical",
        transition: "border-color 0.18s ease, background 0.18s ease",
        direction: dir,
      }}
      onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; e.currentTarget.style.background = "rgba(17,95,102,0.14)"; }}
      onBlur={e => { e.currentTarget.style.borderColor = "var(--k-teal-20)"; e.currentTarget.style.background = "rgba(17,95,102,0.08)"; }}
    />
  );
}

function MCQInput({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: MCQOption[] }) {
  const { dir } = useLanguage();
  const useGrid = options.length >= 6;
  return (
    <div style={{
      display: useGrid ? "grid" : "flex",
      gridTemplateColumns: useGrid ? "1fr 1fr" : undefined,
      flexDirection: useGrid ? undefined : "column",
      gap: "0.5rem",
    }}>
      {options.map(opt => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              display: "flex", alignItems: "center", gap: "0.6rem",
              padding: useGrid ? "0.6rem 0.85rem" : "0.75rem 1rem",
              textAlign: dir === "rtl" ? "right" : "left",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: useGrid ? "0.88rem" : "0.95rem",
              fontWeight: selected ? 700 : 400,
              color: selected ? "var(--k-fg)" : "var(--k-fg-muted)",
              background: selected
                ? "linear-gradient(135deg, rgba(26,171,181,0.18), rgba(26,171,181,0.08))"
                : "rgba(17,95,102,0.05)",
              border: `1.5px solid ${selected ? "rgba(26,171,181,0.55)" : "rgba(17,95,102,0.18)"}`,
              borderRadius: "0.7rem",
              cursor: "pointer", transition: "all 0.15s ease",
              width: "100%",
              boxShadow: selected ? "0 2px 8px rgba(26,171,181,0.12)" : "none",
            }}
            onMouseEnter={e => { if (!selected) { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(26,171,181,0.35)"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(17,95,102,0.09)"; } }}
            onMouseLeave={e => { if (!selected) { (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(17,95,102,0.18)"; (e.currentTarget as HTMLButtonElement).style.background = "rgba(17,95,102,0.05)"; } }}
          >
            <div style={{
              width: 16, height: 16, borderRadius: "50%", flexShrink: 0,
              border: `2px solid ${selected ? "var(--k-teal)" : "var(--k-fg-25)"}`,
              background: selected ? "var(--k-teal)" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s ease",
            }}>
              {selected && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--k-bg)" }} />}
            </div>
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function CheckboxesInput({ value, onChange, options }: { value: string[]; onChange: (v: string[]) => void; options: MCQOption[] }) {
  const { dir } = useLanguage();
  const toggle = (v: string) => {
    if (value.includes(v)) onChange(value.filter(x => x !== v));
    else onChange([...value, v]);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
      {options.map(opt => {
        const checked = value.includes(opt.value);
        return (
          <button
            key={opt.value}
            onClick={() => toggle(opt.value)}
            style={{
              display: "flex", alignItems: "center", gap: "0.75rem",
              padding: "0.75rem 1rem", textAlign: dir === "rtl" ? "right" : "left",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.95rem", fontWeight: checked ? 600 : 400,
              color: checked ? "var(--k-fg)" : "var(--k-fg-muted)",
              background: checked ? "var(--k-teal-10)" : "rgba(17,95,102,0.06)",
              border: `1.5px solid ${checked ? "rgba(26,171,181,0.45)" : "rgba(17,95,102,0.2)"}`,
              borderRadius: "0.65rem",
              cursor: "pointer", transition: "all 0.15s ease",
              width: "100%",
            }}
          >
            <div style={{
              width: 18, height: 18, borderRadius: 4, flexShrink: 0,
              border: `2px solid ${checked ? "var(--k-teal)" : "var(--k-fg-25)"}`,
              background: checked ? "var(--k-teal)" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.15s ease",
            }}>
              {checked && (
                <svg width="10" height="8" viewBox="0 0 11 9" fill="none">
                  <path d="M1 4.5L4 7.5L10 1" stroke="var(--k-bg)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// ─── Number input ─────────────────────────────────────────────────────────────

function NumberInput({ value, onChange, placeholder, min = 1 }: { value: string; onChange: (v: string) => void; placeholder?: string; min?: number }) {
  return (
    <input
      type="number"
      min={min}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder ?? "0"}
      style={{
        width: "100%", boxSizing: "border-box",
        padding: "0.8rem 1rem",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        fontSize: "1.15rem", color: "var(--k-fg)",
        background: "rgba(17,95,102,0.08)",
        border: "1.5px solid rgba(17,95,102,0.22)",
        borderRadius: "0.65rem",
        outline: "none", direction: "ltr",
        transition: "border-color 0.18s ease",
        maxWidth: 180,
      }}
      onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
      onBlur={e => { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; }}
    />
  );
}

// ─── Date input ───────────────────────────────────────────────────────────────

function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [day, setDay] = useState(value.split("-")[2] ?? "");
  const [month, setMonth] = useState(value.split("-")[1] ?? "");
  const [year, setYear] = useState(value.split("-")[0] ?? "");

  const emit = (d: string, m: string, y: string) => {
    if (d && m && y) onChange(`${y}-${m.padStart(2,"0")}-${d.padStart(2,"0")}`);
  };

  const numStyle: React.CSSProperties = {
    width: 80, padding: "0.75rem 0.6rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "1.05rem", color: "var(--k-fg)",
    background: "rgba(17,95,102,0.08)",
    border: "1.5px solid rgba(17,95,102,0.22)",
    borderRadius: "0.65rem",
    outline: "none", textAlign: "center", direction: "ltr",
    boxSizing: "border-box",
  };
  const yearStyle: React.CSSProperties = { ...numStyle, width: 110 };
  const sep = { fontSize: "1.2rem", color: "var(--k-fg-25)", fontWeight: 300, alignSelf: "center" };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", direction: "ltr" }}>
      <input
        type="number" min={1} max={31} placeholder="Day" value={day} style={numStyle}
        onChange={e => { setDay(e.target.value); emit(e.target.value, month, year); }}
        onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
        onBlur={e => { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; }}
      />
      <span style={sep}>/</span>
      <input
        type="number" min={1} max={12} placeholder="Month" value={month} style={numStyle}
        onChange={e => { setMonth(e.target.value); emit(day, e.target.value, year); }}
        onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
        onBlur={e => { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; }}
      />
      <span style={sep}>/</span>
      <input
        type="number" min={2024} max={2030} placeholder="Year" value={year} style={yearStyle}
        onChange={e => { setYear(e.target.value); emit(day, month, e.target.value); }}
        onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
        onBlur={e => { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; }}
      />
    </div>
  );
}

// ─── Contact input ────────────────────────────────────────────────────────────

function ContactInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { dir } = useLanguage();
  let parsed: { firstName: string; lastName: string; phone: string; email: string } = { firstName: "", lastName: "", phone: "", email: "" };
  try { parsed = JSON.parse(value || "{}"); } catch { /* empty */ }

  const update = (field: string, v: string) => {
    onChange(JSON.stringify({ ...parsed, [field]: v }));
  };

  const iStyle: React.CSSProperties = {
    width: "100%", boxSizing: "border-box",
    padding: "0.65rem 0.85rem",
    fontFamily: "'IBM Plex Sans Arabic', sans-serif",
    fontSize: "0.9rem", color: "var(--k-fg)",
    background: "rgba(17,95,102,0.08)",
    border: "1.5px solid rgba(17,95,102,0.22)",
    borderRadius: "0.6rem", outline: "none",
    transition: "border-color 0.15s ease",
    direction: dir,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.65rem" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-faint)", letterSpacing: "0.05em" }}>First name</label>
          <input type="text" value={parsed.firstName} placeholder="Jane" style={iStyle}
            onChange={e => update("firstName", e.target.value)}
            onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
            onBlur={e => { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-faint)", letterSpacing: "0.05em" }}>Last name</label>
          <input type="text" value={parsed.lastName} placeholder="Smith" style={iStyle}
            onChange={e => update("lastName", e.target.value)}
            onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
            onBlur={e => { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; }}
          />
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
        <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-faint)", letterSpacing: "0.05em" }}>Phone number</label>
        <input type="tel" value={parsed.phone} placeholder="051 234 5678" style={{ ...iStyle, direction: "ltr" }}
          onChange={e => update("phone", e.target.value)}
          onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
          onBlur={e => { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; }}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
        <label style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--k-fg-faint)", letterSpacing: "0.05em" }}>Email</label>
        <input type="email" value={parsed.email} placeholder="name@example.com" style={{ ...iStyle, direction: "ltr" }}
          onChange={e => update("email", e.target.value)}
          onFocus={e => { e.currentTarget.style.borderColor = "var(--k-teal)"; }}
          onBlur={e => { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; }}
        />
      </div>
    </div>
  );
}

// ─── File upload input ────────────────────────────────────────────────────────

function FileInput({
  value,
  onChange,
  onPathUploaded,
  alreadyUploaded,
}: {
  value: string;
  onChange: (v: string) => void;
  onPathUploaded?: (objectPath: string) => void;
  alreadyUploaded?: boolean;
}) {
  const { t, lang } = useLanguage();
  const [filename, setFilename] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [sizeError, setSizeError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const { uploadFile, isUploading } = useUpload();

  const MAX_FILE_BYTES = 10 * 1024 * 1024;

  const handleFile = async (file: File) => {
    if (file.size > MAX_FILE_BYTES) {
      setSizeError(t("submit.fileSizeError"));
      return;
    }
    setSizeError("");
    setUploadError("");
    setUploadSuccess(false);
    setFilename(file.name);
    onChange("");
    onPathUploaded?.("");
    const result = await uploadFile(file);
    if (result) {
      onChange(file.name);
      onPathUploaded?.(result.objectPath);
      setUploadSuccess(true);
    } else {
      setUploadError(lang === "ar" ? "فشل رفع الملف. حاول مرة أخرى." : "Upload failed. Please try again.");
      onChange("");
      setFilename("");
    }
  };

  const showSuccess = (uploadSuccess || alreadyUploaded) && !isUploading;
  const displayName = filename || value || "";

  return (
    <>
    <div
      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) void handleFile(f); }}
      style={{
        border: `2px dashed ${dragOver ? "var(--k-teal)" : "rgba(26,171,181,0.3)"}`,
        borderRadius: "0.85rem",
        background: dragOver ? "rgba(26,171,181,0.07)" : "rgba(17,95,102,0.04)",
        padding: "2rem 1.5rem",
        textAlign: "center",
        cursor: isUploading ? "wait" : "pointer",
        transition: "all 0.18s ease",
        display: "flex", flexDirection: "column", alignItems: "center", gap: "0.65rem",
        opacity: isUploading ? 0.75 : 1,
      }}
      onClick={() => !isUploading && document.getElementById("file-upload-q16")?.click()}
    >
      <input
        id="file-upload-q16" type="file" accept=".pdf,.doc,.docx,.pptx,.ppt"
        style={{ display: "none" }}
        onChange={e => { const f = e.target.files?.[0]; if (f) void handleFile(f); }}
      />
      {isUploading ? (
        <>
          <div style={{
            width: 44, height: 44, borderRadius: "0.65rem",
            background: "rgba(26,171,181,0.08)", border: "1.5px solid rgba(26,171,181,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" style={{ animation: "spin 1s linear infinite" }}>
              <circle cx="12" cy="12" r="10" stroke="rgba(26,171,181,0.25)" strokeWidth="2.5"/>
              <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--k-teal)" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </div>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--k-teal)", fontWeight: 600 }}>
            {lang === "ar" ? "جارٍ رفع الملف…" : "Uploading…"}
          </p>
          <p style={{ margin: 0, fontSize: "0.73rem", color: "var(--k-fg-faint)" }}>{displayName}</p>
        </>
      ) : displayName ? (
        <>
          <div style={{
            width: 44, height: 44, borderRadius: "0.65rem",
            background: "var(--k-c-teal-bg)", border: "1.5px solid var(--k-c-teal-border)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            {showSuccess ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M20 6L9 17l-5-5" stroke="var(--k-teal)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="var(--k-teal)" strokeWidth="1.5" strokeLinejoin="round"/>
                <path d="M14 2v6h6M9 13h6M9 17h4" stroke="var(--k-teal)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            )}
          </div>
          <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: 600, color: "var(--k-teal)" }}>{displayName}</p>
          <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--k-fg-faint)" }}>{t("submit.fileClickChange")}</p>
        </>
      ) : (
        <>
          <div style={{
            width: 44, height: 44, borderRadius: "0.65rem",
            background: "rgba(26,171,181,0.08)", border: "1.5px solid rgba(26,171,181,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12" stroke="rgba(26,171,181,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--k-fg-muted)" }}>
            <span style={{ color: "var(--k-teal)", fontWeight: 600 }}>{t("submit.fileChoose")}</span> {t("submit.fileDrag")}
          </p>
          <p style={{ margin: 0, fontSize: "0.73rem", color: "var(--k-fg-faint)" }}>{t("submit.maxFileSize")}</p>
        </>
      )}
    </div>
    {sizeError && (
      <p style={{ margin: "0.5rem 0 0", fontSize: "0.82rem", color: "var(--k-c-orange)", fontWeight: 600 }}>
        ⚠ {sizeError}
      </p>
    )}
    {uploadError && (
      <p style={{ margin: "0.5rem 0 0", fontSize: "0.82rem", color: "var(--k-c-orange)", fontWeight: 600 }}>
        ⚠ {uploadError}
      </p>
    )}
  </>
  );
}

// ─── 3-D Question illustrations ───────────────────────────────────────────────

function QuestionIllustration({ questionId }: { questionId: string }) {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const scenes: Record<string, React.ReactNode> = {
    q0: (() => {
      const outerLabels = ar
        ? ["رياضية","تعليمية","تقنية","ثقافية","اجتماعية"]
        : ["Sports","Education","Tech","Culture","Social"];
      const innerLabels = ar
        ? ["تطوعية","ريادة","تفاعلية","مسابقات"]
        : ["Voluntary","Startup","Interactive","Competitions"];
      const outerBubbles = outerLabels.map((label, i) => {
        const angle = (i / outerLabels.length) * 2 * Math.PI - Math.PI / 2;
        return { label, x: 100 + 62 * Math.cos(angle), y: 80 + 62 * Math.sin(angle) };
      });
      const innerBubbles = innerLabels.map((label, i) => {
        const angle = (i / innerLabels.length) * 2 * Math.PI;
        return { label, x: 100 + 38 * Math.cos(angle), y: 80 + 38 * Math.sin(angle) };
      });
      return (
        <svg viewBox="0 0 200 160" width="100%" height="100%">
          <style>{`
            @keyframes q0float { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-7px)} }
          `}</style>
          {outerBubbles.map(({ label, x, y }, i) => (
            <g key={i} style={{ animation: `q0float ${3.2 + i * 0.18}s ease-in-out ${i * 0.32}s infinite` }}>
              <circle cx={x} cy={y} r="14" fill="rgba(26,171,181,0.12)" stroke="rgba(26,171,181,0.4)" strokeWidth="1.2"/>
              <text x={x} y={y + 3} textAnchor="middle" fontSize="6" fill="rgba(26,171,181,0.9)" fontFamily="'IBM Plex Sans Arabic', sans-serif">{label}</text>
            </g>
          ))}
          {innerBubbles.map(({ label, x, y }, i) => (
            <g key={i} style={{ animation: `q0float ${2.8 + i * 0.22}s ease-in-out ${0.6 + i * 0.28}s infinite` }}>
              <circle cx={x} cy={y} r="11" fill="rgba(139,92,246,0.12)" stroke="rgba(139,92,246,0.4)" strokeWidth="1.2"/>
              <text x={x} y={y + 3} textAnchor="middle" fontSize="5.5" fill="rgba(139,92,246,0.9)" fontFamily="'IBM Plex Sans Arabic', sans-serif">{label}</text>
            </g>
          ))}
          <g style={{ animation: "q0float 3s ease-in-out infinite" }}>
            <circle cx="100" cy="80" r="18" fill="rgba(26,171,181,0.22)" stroke="rgba(26,171,181,0.7)" strokeWidth="1.8"/>
            <circle cx="100" cy="80" r="10" fill="rgba(26,171,181,0.55)"/>
            <circle cx="100" cy="80" r="4"  fill="white" opacity="0.8"/>
          </g>
        </svg>
      );
    })(),
    q1: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q1float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
          @keyframes q1pulse { 0%,100%{opacity:0.4} 50%{opacity:0.85} }
          .q1-wrap { animation: q1float 3.5s ease-in-out infinite; }
          .q1-dot  { animation: q1pulse 2s ease-in-out infinite; }
        `}</style>
        <g className="q1-wrap">
          {/* Top face */}
          <polygon points="100,22 158,52 100,82 42,52"
            fill="rgba(26,171,181,0.18)" stroke="rgba(26,171,181,0.55)" strokeWidth="1.4"/>
          {/* Left face */}
          <polygon points="42,52 100,82 100,142 42,112"
            fill="rgba(26,171,181,0.08)" stroke="rgba(26,171,181,0.35)" strokeWidth="1.4"/>
          {/* Right face */}
          <polygon points="158,52 100,82 100,142 158,112"
            fill="rgba(26,171,181,0.12)" stroke="rgba(26,171,181,0.45)" strokeWidth="1.4"/>
          {/* Outer wireframe silhouette */}
          <polygon points="100,22 158,52 158,112 100,142 42,112 42,52"
            fill="none" stroke="rgba(26,171,181,0.25)" strokeWidth="1"/>
          {/* Labels */}
          <text x="100" y="62" textAnchor="middle" fontSize="8.5" fontWeight="600"
            fill="rgba(26,171,181,0.95)" fontFamily="'IBM Plex Sans Arabic', sans-serif">{ar ? "مستمرة" : "Ongoing"}</text>
          <text x="62" y="102" textAnchor="middle" fontSize="7.5"
            fill="rgba(26,171,181,0.75)" fontFamily="'IBM Plex Sans Arabic', sans-serif"
            transform="rotate(-28,62,102)">{ar ? "حدث" : "Event"}</text>
          <text x="138" y="102" textAnchor="middle" fontSize="7.5"
            fill="rgba(26,171,181,0.75)" fontFamily="'IBM Plex Sans Arabic', sans-serif"
            transform="rotate(28,138,102)">{ar ? "شراكة" : "Partnership"}</text>
          {/* Center dot */}
          <circle cx="100" cy="82" r="4" fill="rgba(26,171,181,0.6)" className="q1-dot"/>
        </g>
      </svg>
    ),
    q2: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q2star { 0%{transform:rotate(0deg) scale(1)} 50%{transform:rotate(180deg) scale(1.12)} 100%{transform:rotate(360deg) scale(1)} }
          @keyframes q2pulse { 0%,100%{opacity:0.3;r:8} 50%{opacity:0.8;r:14} }
          .q2-star { animation: q2star 6s ease-in-out infinite; transform-origin: 100px 80px; transform-box: fill-box; }
          .q2-ring { animation: q2pulse 2.5s ease-in-out infinite; }
        `}</style>
        <circle cx="100" cy="80" r="45" fill="none" stroke="rgba(26,171,181,0.08)" strokeWidth="1"/>
        <circle cx="100" cy="80" r="30" fill="none" stroke="rgba(26,171,181,0.12)" strokeWidth="1" strokeDasharray="4 3"/>
        <g className="q2-star">
          {[0,60,120,180,240,300].map((deg,i) => {
            const r1=32, r2=14, a1=deg*Math.PI/180, a2=(deg+30)*Math.PI/180;
            return <path key={i} d={`M ${100+r1*Math.cos(a1)} ${80+r1*Math.sin(a1)} L ${100+r2*Math.cos(a2)} ${80+r2*Math.sin(a2)}`} stroke="rgba(26,171,181,0.6)" strokeWidth="2" strokeLinecap="round"/>;
          })}
          <polygon
            points={[0,1,2,3,4,5].map(i => {
              const r = i%2===0 ? 32 : 14, a=(i*60-90)*Math.PI/180;
              return `${100+r*Math.cos(a)},${80+r*Math.sin(a)}`;
            }).join(" ")}
            fill="rgba(26,171,181,0.15)" stroke="rgba(26,171,181,0.7)" strokeWidth="1.5" strokeLinejoin="round"
          />
        </g>
        <circle cx="100" cy="80" r="7" fill="rgba(26,171,181,0.8)"/>
        <circle cx="100" cy="80" className="q2-ring" r="8" fill="none" stroke="rgba(26,171,181,0.5)" strokeWidth="1.5"/>
      </svg>
    ),
    q3: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q3badge { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-8px) scale(1.05)} }
          .q3-badge { animation: q3badge 4s ease-in-out infinite; transform-origin: 100px 80px; transform-box: fill-box; }
        `}</style>
        <g className="q3-badge">
          <rect x="55" y="35" width="90" height="90" rx="12" fill="rgba(17,95,102,0.15)" stroke="rgba(26,171,181,0.4)" strokeWidth="1.5"/>
          <rect x="55" y="35" width="90" height="30" rx="12" fill="rgba(26,171,181,0.25)"/>
          <rect x="55" y="55" width="90" height="10" fill="rgba(26,171,181,0.25)"/>
          <circle cx="100" cy="62" r="18" fill="rgba(26,171,181,0.18)" stroke="rgba(26,171,181,0.5)" strokeWidth="1.5"/>
          <circle cx="100" cy="58" r="9" fill="rgba(26,171,181,0.5)"/>
          <path d="M82 82 Q100 75 118 82" fill="rgba(26,171,181,0.4)" stroke="rgba(26,171,181,0.6)" strokeWidth="1.5"/>
          <rect x="70" y="95" width="60" height="5" rx="2.5" fill="rgba(26,171,181,0.3)"/>
          <rect x="80" y="105" width="40" height="4" rx="2" fill="rgba(26,171,181,0.2)"/>
          <rect x="72" y="40" width="56" height="4" rx="2" fill="rgba(26,171,181,0.5)"/>
        </g>
      </svg>
    ),
    q4: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q4float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
          @keyframes q4glow { 0%,100%{opacity:0.3} 50%{opacity:0.7} }
          .q4-tag { animation: q4float 3.5s ease-in-out infinite; }
          .q4-glow { animation: q4glow 3.5s ease-in-out infinite; }
        `}</style>
        <ellipse cx="100" cy="140" rx="50" ry="8" fill="rgba(26,171,181,0.08)" className="q4-glow"/>
        <g className="q4-tag">
          <rect x="30" y="40" width="140" height="80" rx="14" fill="rgba(17,95,102,0.18)" stroke="rgba(26,171,181,0.45)" strokeWidth="1.5"/>
          <rect x="30" y="40" width="140" height="80" rx="14" fill="url(#q4grad)"/>
          <defs>
            <linearGradient id="q4grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="rgba(26,171,181,0.12)"/>
              <stop offset="1" stopColor="rgba(17,95,102,0.08)"/>
            </linearGradient>
          </defs>
          <circle cx="60" cy="80" r="12" fill="rgba(26,171,181,0.3)" stroke="rgba(26,171,181,0.5)" strokeWidth="1.2"/>
          <rect x="80" y="66" width="70" height="8" rx="4" fill="rgba(26,171,181,0.5)"/>
          <rect x="80" y="80" width="50" height="6" rx="3" fill="rgba(26,171,181,0.25)"/>
          <rect x="80" y="91" width="40" height="5" rx="2.5" fill="rgba(26,171,181,0.15)"/>
          <circle cx="154" cy="49" r="7" fill="rgba(26,171,181,0.8)"/>
          <circle cx="154" cy="49" r="3" fill="rgba(17,95,102,0.9)"/>
        </g>
      </svg>
    ),
    q5: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q5flip { 0%,100%{transform:translateY(0) skewX(-3deg) scale(1)} 50%{transform:translateY(-6px) skewX(3deg) scale(1.03)} }
          .q5-card { animation: q5flip 5s ease-in-out infinite; transform-origin: 100px 80px; transform-box: fill-box; }
        `}</style>
        <g className="q5-card">
          <rect x="38" y="30" width="124" height="100" rx="10" fill="rgba(17,95,102,0.18)" stroke="rgba(26,171,181,0.35)" strokeWidth="1.5"/>
          <rect x="38" y="30" width="124" height="28" rx="10" fill="rgba(26,171,181,0.2)"/>
          <rect x="38" y="48" width="124" height="10" fill="rgba(26,171,181,0.2)"/>
          <text x="100" y="49" textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.8)" fontFamily="sans-serif" fontWeight="bold">KFUPM</text>
          <rect x="52" y="68" width="36" height="46" rx="5" fill="rgba(26,171,181,0.12)" stroke="rgba(26,171,181,0.3)" strokeWidth="1"/>
          <circle cx="70" cy="80" r="9" fill="rgba(26,171,181,0.4)"/>
          <path d="M56 110 Q70 103 84 110" fill="rgba(26,171,181,0.25)"/>
          <rect x="96" y="68" width="55" height="6" rx="3" fill="rgba(26,171,181,0.45)"/>
          <rect x="96" y="80" width="40" height="5" rx="2.5" fill="rgba(26,171,181,0.25)"/>
          <rect x="96" y="90" width="48" height="5" rx="2.5" fill="rgba(26,171,181,0.2)"/>
          <rect x="96" y="100" width="35" height="5" rx="2.5" fill="rgba(26,171,181,0.15)"/>
        </g>
      </svg>
    ),
    q6: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q6ring { 0%,100%{transform:rotate(-8deg)} 50%{transform:rotate(8deg)} }
          @keyframes q6wave { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-5px)} }
          .q6-phone { animation: q6wave 2.5s ease-in-out infinite; }
          .q6-ring { animation: q6ring 0.4s ease-in-out infinite; transform-origin: 95px 55px; transform-box: fill-box; }
        `}</style>
        <g className="q6-phone">
          <rect x="70" y="25" width="60" height="110" rx="12" fill="rgba(17,95,102,0.22)" stroke="rgba(26,171,181,0.45)" strokeWidth="1.5"/>
          <rect x="76" y="36" width="48" height="74" rx="6" fill="rgba(26,171,181,0.1)" stroke="rgba(26,171,181,0.2)" strokeWidth="1"/>
          <rect x="86" y="32" width="28" height="4" rx="2" fill="rgba(26,171,181,0.35)"/>
          <circle cx="100" cy="122" r="5" fill="rgba(26,171,181,0.4)"/>
          <text x="100" y="76" textAnchor="middle" fontSize="22" fill="rgba(26,171,181,0.7)">☎</text>
        </g>
        <g className="q6-ring">
          <path d="M120 45 Q130 38 138 45" fill="none" stroke="rgba(26,171,181,0.6)" strokeWidth="2" strokeLinecap="round"/>
          <path d="M123 38 Q135 28 145 38" fill="none" stroke="rgba(26,171,181,0.35)" strokeWidth="1.5" strokeLinecap="round"/>
        </g>
      </svg>
    ),
    q7: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q7slide { 0%{transform:translateY(0) translateX(0)} 50%{transform:translateY(-6px) translateX(3px)} 100%{transform:translateY(0) translateX(0)} }
          .q7-c1{animation: q7slide 3s ease-in-out 0s infinite;}
          .q7-c2{animation: q7slide 3s ease-in-out 0.4s infinite;}
          .q7-c3{animation: q7slide 3s ease-in-out 0.8s infinite;}
        `}</style>
        <g className="q7-c3">
          <rect x="50" y="65" width="110" height="72" rx="10" fill="rgba(17,95,102,0.15)" stroke="rgba(26,171,181,0.2)" strokeWidth="1.2"/>
          <rect x="56" y="75" width="60" height="6" rx="3" fill="rgba(26,171,181,0.2)"/>
          <rect x="56" y="86" width="80" height="5" rx="2.5" fill="rgba(26,171,181,0.15)"/>
        </g>
        <g className="q7-c2">
          <rect x="45" y="48" width="110" height="72" rx="10" fill="rgba(17,95,102,0.2)" stroke="rgba(26,171,181,0.3)" strokeWidth="1.2"/>
          <rect x="51" y="58" width="60" height="6" rx="3" fill="rgba(26,171,181,0.3)"/>
          <rect x="51" y="69" width="80" height="5" rx="2.5" fill="rgba(26,171,181,0.2)"/>
        </g>
        <g className="q7-c1">
          <rect x="40" y="30" width="110" height="72" rx="10" fill="rgba(17,95,102,0.28)" stroke="rgba(26,171,181,0.5)" strokeWidth="1.5"/>
          <rect x="40" y="30" width="110" height="22" rx="10" fill="rgba(26,171,181,0.2)"/>
          <rect x="40" y="42" width="110" height="10" fill="rgba(26,171,181,0.2)"/>
          <circle cx="57" cy="66" r="10" fill="rgba(26,171,181,0.4)"/>
          <rect x="73" y="57" width="55" height="6" rx="3" fill="rgba(26,171,181,0.5)"/>
          <rect x="73" y="68" width="40" height="5" rx="2.5" fill="rgba(26,171,181,0.25)"/>
          <rect x="73" y="78" width="50" height="5" rx="2.5" fill="rgba(26,171,181,0.18)"/>
          <text x="95" y="40" textAnchor="middle" fontSize="7.5" fill="rgba(255,255,255,0.7)" fontFamily="sans-serif" fontWeight="bold">Contact</text>
        </g>
      </svg>
    ),
    q8: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q8pop { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
          .q8-p1 {animation:q8pop 2.4s ease-in-out 0.0s infinite;}
          .q8-p2 {animation:q8pop 2.4s ease-in-out 0.2s infinite;}
          .q8-p3 {animation:q8pop 2.4s ease-in-out 0.4s infinite;}
          .q8-p4 {animation:q8pop 2.4s ease-in-out 0.6s infinite;}
          .q8-p5 {animation:q8pop 2.4s ease-in-out 0.8s infinite;}
          .q8-p6 {animation:q8pop 2.4s ease-in-out 1.0s infinite;}
          .q8-p7 {animation:q8pop 2.4s ease-in-out 1.2s infinite;}
          .q8-p8 {animation:q8pop 2.4s ease-in-out 1.4s infinite;}
          .q8-p9 {animation:q8pop 2.4s ease-in-out 1.6s infinite;}
          .q8-p10{animation:q8pop 2.4s ease-in-out 1.8s infinite;}
        `}</style>
        {[
          { cx: 54, cls: "q8-p1", c: "rgba(26,171,181,0.85)", row: 1 },
          { cx: 77, cls: "q8-p2", c: "rgba(26,171,181,0.72)", row: 1 },
          { cx: 100, cls: "q8-p3", c: "rgba(26,171,181,0.60)", row: 1 },
          { cx: 123, cls: "q8-p4", c: "rgba(26,171,181,0.50)", row: 1 },
          { cx: 146, cls: "q8-p5", c: "rgba(26,171,181,0.42)", row: 1 },
          { cx: 54, cls: "q8-p6", c: "rgba(26,171,181,0.38)", row: 2 },
          { cx: 77, cls: "q8-p7", c: "rgba(26,171,181,0.34)", row: 2 },
          { cx: 100, cls: "q8-p8", c: "rgba(26,171,181,0.30)", row: 2 },
          { cx: 123, cls: "q8-p9", c: "rgba(26,171,181,0.27)", row: 2 },
          { cx: 146, cls: "q8-p10", c: "rgba(26,171,181,0.24)", row: 2 },
        ].map(p => {
          const headY = p.row === 1 ? 34 : 84;
          const bodyTop = headY + 12;
          const bodyBot = bodyTop + 18;
          return (
            <g key={`${p.cls}`} className={p.cls}>
              <circle cx={p.cx} cy={headY} r={8} fill={p.c}/>
              <path d={`M${p.cx-9} ${bodyTop} Q${p.cx} ${bodyTop-5} ${p.cx+9} ${bodyTop} L${p.cx+9} ${bodyBot} Q${p.cx} ${bodyBot+4} ${p.cx-9} ${bodyBot} Z`} fill={p.c} opacity="0.75"/>
            </g>
          );
        })}
        <rect x="30" y="122" width="140" height="2" rx="1" fill="rgba(26,171,181,0.18)"/>
        <text x="100" y="143" textAnchor="middle" fontSize="11" fill="rgba(26,171,181,0.65)" fontFamily="'KFUPM Display', sans-serif">{ar ? "١٠ أعضاء على الأقل" : "Min. 10 Members"}</text>
      </svg>
    ),
    q9: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q9scroll { 0%{transform:translateY(0)} 50%{transform:translateY(-8px)} 100%{transform:translateY(0)} }
          .q9-doc { animation: q9scroll 3.5s ease-in-out infinite; }
        `}</style>
        <g className="q9-doc">
          <rect x="48" y="22" width="104" height="118" rx="8" fill="rgba(17,95,102,0.2)" stroke="rgba(26,171,181,0.4)" strokeWidth="1.5"/>
          <path d="M48 38 L152 38" stroke="rgba(26,171,181,0.2)" strokeWidth="1"/>
          <path d="M114 22 L114 38 L152 38" fill="rgba(26,171,181,0.12)" stroke="rgba(26,171,181,0.3)" strokeWidth="1"/>
          <rect x="60" y="46" width="80" height="6" rx="3" fill="rgba(26,171,181,0.45)"/>
          <rect x="60" y="57" width="80" height="5" rx="2.5" fill="rgba(26,171,181,0.2)"/>
          <rect x="60" y="67" width="65" height="5" rx="2.5" fill="rgba(26,171,181,0.2)"/>
          <rect x="60" y="77" width="75" height="5" rx="2.5" fill="rgba(26,171,181,0.15)"/>
          <rect x="60" y="87" width="55" height="5" rx="2.5" fill="rgba(26,171,181,0.15)"/>
          <rect x="60" y="100" width="80" height="5" rx="2.5" fill="rgba(26,171,181,0.12)"/>
          <rect x="60" y="110" width="70" height="5" rx="2.5" fill="rgba(26,171,181,0.12)"/>
          <rect x="60" y="120" width="60" height="5" rx="2.5" fill="rgba(26,171,181,0.1)"/>
        </g>
      </svg>
    ),
    q10: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q10search { 0%,100%{transform:rotate(-10deg)} 50%{transform:rotate(10deg)} }
          .q10-mag { animation: q10search 3s ease-in-out infinite; transform-origin: 85px 75px; transform-box: fill-box; }
        `}</style>
        <g className="q10-mag">
          <circle cx="85" cy="75" r="38" fill="rgba(17,95,102,0.15)" stroke="rgba(26,171,181,0.4)" strokeWidth="2.5"/>
          <circle cx="85" cy="75" r="28" fill="rgba(26,171,181,0.08)" stroke="rgba(26,171,181,0.25)" strokeWidth="1"/>
          <rect x="70" y="68" width="30" height="4" rx="2" fill="rgba(26,171,181,0.35)"/>
          <rect x="68" y="76" width="34" height="3" rx="1.5" fill="rgba(26,171,181,0.2)"/>
          <rect x="72" y="83" width="24" height="3" rx="1.5" fill="rgba(26,171,181,0.2)"/>
          <line x1="114" y1="104" x2="148" y2="138" stroke="rgba(26,171,181,0.6)" strokeWidth="8" strokeLinecap="round"/>
          <line x1="114" y1="104" x2="148" y2="138" stroke="rgba(17,95,102,0.4)" strokeWidth="5" strokeLinecap="round"/>
        </g>
      </svg>
    ),
    q11: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q11grow { 0%{transform:scaleY(0.6)} 50%{transform:scaleY(1)} 100%{transform:scaleY(0.6)} }
          .q11-b1{animation:q11grow 2s ease-in-out 0s infinite;transform-origin:50px 120px;transform-box:fill-box;}
          .q11-b2{animation:q11grow 2s ease-in-out 0.3s infinite;transform-origin:85px 120px;transform-box:fill-box;}
          .q11-b3{animation:q11grow 2s ease-in-out 0.6s infinite;transform-origin:120px 120px;transform-box:fill-box;}
          .q11-b4{animation:q11grow 2s ease-in-out 0.9s infinite;transform-origin:155px 120px;transform-box:fill-box;}
        `}</style>
        <line x1="30" y1="120" x2="178" y2="120" stroke="rgba(26,171,181,0.3)" strokeWidth="1.5"/>
        <line x1="30" y1="120" x2="30" y2="28" stroke="rgba(26,171,181,0.3)" strokeWidth="1.5"/>
        <rect x="36" y="75" width="26" height="45" rx="4" className="q11-b1" fill="rgba(26,171,181,0.45)"/>
        <rect x="71" y="55" width="26" height="65" rx="4" className="q11-b2" fill="rgba(26,171,181,0.6)"/>
        <rect x="106" y="40" width="26" height="80" rx="4" className="q11-b3" fill="rgba(26,171,181,0.75)"/>
        <rect x="141" y="65" width="26" height="55" rx="4" className="q11-b4" fill="rgba(26,171,181,0.5)"/>
        <path d="M49 75 L84 55 L119 40 L154 65" fill="none" stroke="rgba(255,200,100,0.7)" strokeWidth="1.5" strokeDasharray="4 3" strokeLinecap="round"/>
      </svg>
    ),
    q12: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q12glow { 0%,100%{opacity:0.4;transform:scale(1)} 50%{opacity:1;transform:scale(1.08)} }
          @keyframes q12spark { 0%{opacity:0;transform:translate(0,0)} 100%{opacity:1;transform:translate(var(--tx),var(--ty))} }
          .q12-bulb { animation: q12glow 2s ease-in-out infinite; transform-origin: 100px 75px; transform-box: fill-box; }
          .q12-s1 { --tx:20px; --ty:-15px; animation: q12spark 1.2s ease-out 0.1s infinite; }
          .q12-s2 { --tx:-18px; --ty:-18px; animation: q12spark 1.2s ease-out 0.4s infinite; }
          .q12-s3 { --tx:14px; --ty:20px; animation: q12spark 1.2s ease-out 0.7s infinite; }
        `}</style>
        <g className="q12-bulb">
          <ellipse cx="100" cy="78" rx="26" ry="28" fill="rgba(26,171,181,0.2)" stroke="rgba(26,171,181,0.6)" strokeWidth="1.5"/>
          <ellipse cx="100" cy="78" rx="18" ry="20" fill="rgba(26,171,181,0.35)"/>
          <path d="M90 106 L110 106" stroke="rgba(26,171,181,0.5)" strokeWidth="2.5" strokeLinecap="round"/>
          <path d="M92 112 L108 112" stroke="rgba(26,171,181,0.4)" strokeWidth="2" strokeLinecap="round"/>
          <rect x="93" y="116" width="14" height="8" rx="3" fill="rgba(26,171,181,0.3)"/>
          <path d="M96 78 L100 68 L104 78 L100 74 Z" fill="rgba(255,255,255,0.6)"/>
        </g>
        <circle cx="100" cy="78" r="3" className="q12-s1" fill="rgba(255,220,80,0.9)"/>
        <circle cx="100" cy="78" r="3" className="q12-s2" fill="rgba(255,220,80,0.9)"/>
        <circle cx="100" cy="78" r="3" className="q12-s3" fill="rgba(255,220,80,0.9)"/>
      </svg>
    ),
    q13: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q13shift { 0%,100%{transform:translateX(0)} 50%{transform:translateX(5px)} }
          @keyframes q13shift2 { 0%,100%{transform:translateX(0)} 50%{transform:translateX(-5px)} }
          .q13-a { animation: q13shift 3s ease-in-out infinite; }
          .q13-b { animation: q13shift2 3s ease-in-out infinite; }
        `}</style>
        <g className="q13-a">
          <rect x="18" y="35" width="72" height="90" rx="10" fill="rgba(17,95,102,0.2)" stroke="rgba(26,171,181,0.4)" strokeWidth="1.2"/>
          <rect x="18" y="35" width="72" height="22" rx="10" fill="rgba(26,171,181,0.25)"/>
          <rect x="18" y="47" width="72" height="10" fill="rgba(26,171,181,0.25)"/>
          <text x="54" y="48" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.8)" fontFamily="sans-serif">{ar ? "سابقة" : "Previous"}</text>
          <rect x="28" y="66" width="52" height="5" rx="2.5" fill="rgba(26,171,181,0.35)"/>
          <rect x="28" y="76" width="40" height="5" rx="2.5" fill="rgba(26,171,181,0.2)"/>
          <rect x="28" y="86" width="48" height="5" rx="2.5" fill="rgba(26,171,181,0.15)"/>
          <rect x="28" y="96" width="35" height="5" rx="2.5" fill="rgba(26,171,181,0.12)"/>
        </g>
        <text x="100" y="84" textAnchor="middle" fontSize="18" fill="rgba(26,171,181,0.7)" fontFamily="sans-serif">↔</text>
        <g className="q13-b">
          <rect x="110" y="35" width="72" height="90" rx="10" fill="rgba(17,95,102,0.22)" stroke="rgba(26,171,181,0.55)" strokeWidth="1.5"/>
          <rect x="110" y="35" width="72" height="22" rx="10" fill="rgba(26,171,181,0.35)"/>
          <rect x="110" y="47" width="72" height="10" fill="rgba(26,171,181,0.35)"/>
          <text x="146" y="48" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.9)" fontFamily="sans-serif">{ar ? "جديدة" : "New"}</text>
          <rect x="120" y="66" width="52" height="5" rx="2.5" fill="rgba(26,171,181,0.55)"/>
          <rect x="120" y="76" width="42" height="5" rx="2.5" fill="rgba(26,171,181,0.35)"/>
          <rect x="120" y="86" width="50" height="5" rx="2.5" fill="rgba(26,171,181,0.25)"/>
          <rect x="120" y="96" width="38" height="5" rx="2.5" fill="rgba(26,171,181,0.2)"/>
          <circle cx="174" cy="44" r="6" fill="rgba(26,171,181,0.8)"/>
          <path d="M171 44 L174 47 L178 40" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
        </g>
      </svg>
    ),
    q14: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q14spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
          @keyframes q14arrow { 0%,100%{stroke-dashoffset:60} 50%{stroke-dashoffset:0} }
          .q14-outer { animation: q14spin 20s linear infinite; transform-origin: 100px 80px; transform-box: fill-box; }
          .q14-arr { stroke-dasharray:60; animation: q14arrow 2s ease-in-out infinite; }
        `}</style>
        <circle cx="100" cy="80" r="55" fill="none" stroke="rgba(26,171,181,0.1)" strokeWidth="1"/>
        <g className="q14-outer">
          {[0,45,90,135,180,225,270,315].map((deg,i) => {
            const a = deg*Math.PI/180, r=52;
            return <rect key={i} x={100+r*Math.cos(a)-4} y={80+r*Math.sin(a)-4} width="8" height="8" rx="2" fill={`rgba(26,171,181,${0.2+0.05*i})`}/>;
          })}
        </g>
        <circle cx="100" cy="80" r="36" fill="rgba(17,95,102,0.2)" stroke="rgba(26,171,181,0.4)" strokeWidth="1.5"/>
        <circle cx="100" cy="80" r="22" fill="rgba(26,171,181,0.15)" stroke="rgba(26,171,181,0.55)" strokeWidth="1.5"/>
        <circle cx="100" cy="80" r="8" fill="rgba(26,171,181,0.8)"/>
        <circle cx="100" cy="80" r="4" fill="rgba(17,95,102,0.9)"/>
        <path d="M100 80 L125 55" stroke="rgba(26,171,181,0.7)" strokeWidth="2" strokeLinecap="round" className="q14-arr"/>
      </svg>
    ),
    q15: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q15launch { 0%{transform:translateY(0)} 40%{transform:translateY(-30px)} 55%{transform:translateY(-28px)} 100%{transform:translateY(0)} }
          @keyframes q15flame { 0%,100%{transform:scaleY(1)} 50%{transform:scaleY(1.3)} }
          .q15-rocket { animation: q15launch 4s ease-in-out infinite; }
          .q15-flame { animation: q15flame 0.3s ease-in-out infinite; transform-origin: 100px 128px; transform-box: fill-box; }
        `}</style>
        <rect x="45" y="40" width="110" height="90" rx="10" fill="rgba(17,95,102,0.18)" stroke="rgba(26,171,181,0.35)" strokeWidth="1.2"/>
        <rect x="45" y="40" width="110" height="20" rx="10" fill="rgba(26,171,181,0.2)"/>
        <rect x="45" y="50" width="110" height="10" fill="rgba(26,171,181,0.2)"/>
        <text x="100" y="57" textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.75)" fontFamily="sans-serif">{ar ? "تاريخ الإطلاق" : "Launch Date"}</text>
        {[0,1,2,3,4,5,6].map(i => (
          <rect key={i} x={52+i*14} y={72} width="12" height="12" rx="2" fill={i===2?"rgba(26,171,181,0.6)":"rgba(26,171,181,0.15)"} stroke="rgba(26,171,181,0.2)" strokeWidth="0.8"/>
        ))}
        {[0,1,2,3,4,5,6].map(i => (
          <rect key={i} x={52+i*14} y={88} width="12" height="12" rx="2" fill="rgba(26,171,181,0.08)" stroke="rgba(26,171,181,0.15)" strokeWidth="0.8"/>
        ))}
        {[0,1,2,3,4,5,6].map(i => (
          <rect key={i} x={52+i*14} y={104} width="12" height="12" rx="2" fill="rgba(26,171,181,0.08)" stroke="rgba(26,171,181,0.15)" strokeWidth="0.8"/>
        ))}
        <g className="q15-rocket">
          <ellipse cx="100" cy="105" rx="9" ry="14" fill="rgba(26,171,181,0.7)" stroke="rgba(26,171,181,0.9)" strokeWidth="1"/>
          <polygon points="100,91 107,105 93,105" fill="rgba(26,171,181,0.9)"/>
          <polygon points="91,110 86,120 93,112" fill="rgba(26,171,181,0.5)"/>
          <polygon points="109,110 114,120 107,112" fill="rgba(26,171,181,0.5)"/>
          <circle cx="100" cy="106" r="3.5" fill="rgba(17,95,102,0.8)"/>
          <g className="q15-flame">
            <path d="M96 119 Q100 130 104 119" fill="rgba(255,160,50,0.8)"/>
            <path d="M97.5 119 Q100 126 102.5 119" fill="rgba(255,220,80,0.9)"/>
          </g>
        </g>
      </svg>
    ),
    q16: (
      <svg viewBox="0 0 200 160" width="100%" height="100%">
        <style>{`
          @keyframes q16up { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
          @keyframes q16dash { 0%{stroke-dashoffset:40} 100%{stroke-dashoffset:0} }
          .q16-cloud { animation: q16up 3s ease-in-out infinite; }
          .q16-arr { stroke-dasharray:40; animation: q16dash 1.5s linear infinite; }
        `}</style>
        <g className="q16-cloud">
          <ellipse cx="100" cy="68" rx="42" ry="28" fill="rgba(17,95,102,0.2)" stroke="rgba(26,171,181,0.4)" strokeWidth="1.5"/>
          <ellipse cx="78" cy="78" rx="24" ry="18" fill="rgba(17,95,102,0.2)" stroke="rgba(26,171,181,0.35)" strokeWidth="1.2"/>
          <ellipse cx="122" cy="78" rx="20" ry="16" fill="rgba(17,95,102,0.2)" stroke="rgba(26,171,181,0.35)" strokeWidth="1.2"/>
          <rect x="58" y="78" width="84" height="24" rx="0" fill="rgba(17,95,102,0.2)" stroke="none"/>
          <rect x="58" y="88" width="84" height="14" rx="8" fill="rgba(17,95,102,0.2)"/>
          <path d="M92 62 L100 50 L108 62" fill="none" stroke="rgba(26,171,181,0.8)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="q16-arr"/>
          <line x1="100" y1="50" x2="100" y2="74" stroke="rgba(26,171,181,0.8)" strokeWidth="2.5" strokeLinecap="round" className="q16-arr"/>
        </g>
        <rect x="52" y="110" width="96" height="32" rx="8" fill="rgba(17,95,102,0.2)" stroke="rgba(26,171,181,0.3)" strokeWidth="1.2"/>
        <rect x="60" y="118" width="60" height="5" rx="2.5" fill="rgba(26,171,181,0.3)"/>
        <rect x="60" y="128" width="44" height="4" rx="2" fill="rgba(26,171,181,0.18)"/>
        <rect x="124" y="116" width="16" height="20" rx="5" fill="rgba(26,171,181,0.4)"/>
      </svg>
    ),
  };

  return (
    <div style={{ width: "100%", flex: 1, minHeight: 160, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {scenes[questionId] ?? (
        <svg viewBox="0 0 200 160" width="100%" height="100%">
          <circle cx="100" cy="80" r="40" fill="rgba(26,171,181,0.1)" stroke="rgba(26,171,181,0.3)" strokeWidth="1.5"/>
        </svg>
      )}
    </div>
  );
}

// ─── Field component ─────────────────────────────────────────────────────────

function Field({
  label, required, children,
}: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
      <label style={{
        fontSize: "0.78rem", fontWeight: 700, color: "var(--k-fg-muted)",
        letterSpacing: "0.01em",
      }}>
        {label}
        {required && <span style={{ color: "var(--k-teal)", marginRight: "0.2rem" }}>*</span>}
      </label>
      {children}
    </div>
  );
}

function FieldInput({
  type = "text", placeholder, value, onChange,
}: { type?: string; placeholder?: string; value: string; onChange: (v: string) => void }) {
  const { dir } = useLanguage();
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: "100%", boxSizing: "border-box",
        padding: "0.72rem 0.9rem",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        fontSize: "0.93rem", color: "var(--k-fg)", direction: dir,
        background: focused ? "rgba(17,95,102,0.14)" : "rgba(17,95,102,0.08)",
        border: `1.5px solid ${focused ? "var(--k-teal)" : "var(--k-teal-20)"}`,
        borderRadius: "0.6rem",
        outline: "none",
        transition: "border-color 0.15s ease, background 0.15s ease",
      }}
    />
  );
}

function FieldSelect({
  value, onChange, options, placeholder,
}: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder?: string }) {
  const { dir } = useLanguage();
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", boxSizing: "border-box",
        padding: "0.72rem 0.9rem",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        fontSize: "0.93rem", color: value ? "var(--k-fg)" : "var(--k-fg-faint)", direction: dir,
        background: "rgba(17,95,102,0.08)",
        border: "1.5px solid rgba(17,95,102,0.22)",
        borderRadius: "0.6rem",
        outline: "none", cursor: "pointer",
        appearance: "none",
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8' fill='none'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%231AABB5' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "left 0.9rem center",
      }}
    >
      {placeholder && <option value="" disabled>{placeholder}</option>}
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

// ─── Registration screen ──────────────────────────────────────────────────────

interface RegData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  studentId: string;
  college: string;
  major: string;
  year: string;
}

function RegistrationScreen({ onComplete }: { onComplete: (data: RegData) => void }) {
  const [, setLocation] = useLocation();
  const { t, dir } = useLanguage();
  const isMobile = useIsMobile();
  const [tab, setTab] = useState<"register" | "login">("register");
  const [reg, setReg] = useState<RegData>({
    fullName: "", email: "", phone: "", password: "",
    studentId: "", college: "", major: "", year: "",
  });
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const set = (k: keyof RegData) => (v: string) => setReg(prev => ({ ...prev, [k]: v }));

  const canSubmitReg = reg.fullName && reg.email && reg.password && reg.studentId && reg.year;

  const COLLEGES = [
    { value: "engineering", label: t("reg.college.engineering") },
    { value: "sciences",    label: t("reg.college.sciences") },
    { value: "cs",          label: t("reg.college.cs") },
    { value: "management",  label: t("reg.college.management") },
    { value: "architecture",label: t("reg.college.architecture") },
    { value: "math",        label: t("reg.college.math") },
    { value: "other",       label: t("reg.college.other") },
  ];

  const YEARS = [
    { value: "1",    label: t("reg.year.1") },
    { value: "2",    label: t("reg.year.2") },
    { value: "3",    label: t("reg.year.3") },
    { value: "4",    label: t("reg.year.4") },
    { value: "5",    label: t("reg.year.5") },
    { value: "grad", label: t("reg.year.grad") },
  ];

  return (
    <div dir={dir} style={{
      minHeight: "100vh", display: "flex",
      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
      background: "var(--k-bg)",
    }}>
      {/* ── Left branding panel ── */}
      <div style={{
        width: "38%", flexShrink: 0,
        background: "var(--k-teal-3)",
        display: isMobile ? "none" : "flex", flexDirection: "column",
        justifyContent: "space-between",
        padding: "3rem 2.5rem",
        position: "relative", overflow: "hidden",
      }}>
        {/* Background accent circles */}
        <div style={{
          position: "absolute", top: -80, left: -80,
          width: 280, height: 280, borderRadius: "50%",
          background: "rgba(26,171,181,0.12)", pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute", bottom: -60, right: -60,
          width: 220, height: 220, borderRadius: "50%",
          background: "rgba(26,171,181,0.08)", pointerEvents: "none",
        }} />

        {/* Logo / brand */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginBottom: "3rem" }}>
            <div style={{
              width: 36, height: 36, borderRadius: "0.5rem",
              background: "var(--k-teal)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 2L16 6V12L9 16L2 12V6L9 2Z" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
                <path d="M9 8L12 9.73V13.2L9 15L6 13.2V9.73L9 8Z" fill="white" />
              </svg>
            </div>
            <span style={{ fontSize: "0.88rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>
              {t("reg.dept")}
            </span>
          </div>

          <h2 style={{
            fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
            fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)",
            fontWeight: 700, color: "#fff",
            lineHeight: 1.35, margin: "0 0 1rem",
            whiteSpace: "pre-line",
          }}>
            {t("reg.headline")}
          </h2>
          <p style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.75, margin: 0, maxWidth: 280 }}>
            {t("reg.desc")}
          </p>
        </div>

        {/* Steps hint */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
          {[
            { icon: "①", text: t("reg.step1Text") },
            { icon: "②", text: t("reg.step2Text") },
            { icon: "③", text: t("reg.step3Text") },
          ].map(s => (
            <div key={s.icon} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span style={{
                width: 28, height: 28, borderRadius: "50%",
                border: "1.5px solid rgba(26,171,181,0.5)",
                color: "var(--k-teal)", fontSize: "0.75rem", fontWeight: 700,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>{s.icon}</span>
              <span style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.5 }}>{s.text}</span>
            </div>
          ))}
        </div>

        {/* ── Pre-submit notice ── */}
        <div style={{
          marginTop: "auto",
          paddingTop: "2rem",
          borderTop: "1px solid rgba(26,171,181,0.18)",
        }}>
          <div style={{
            background: "rgba(26,171,181,0.07)",
            border: "1px solid rgba(26,171,181,0.22)",
            borderRadius: "0.85rem",
            padding: "1rem 1.1rem",
            marginBottom: "1rem",
          }}>
            <p style={{
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.8rem",
              color: "rgba(255,255,255,0.65)",
              lineHeight: 1.75,
              margin: 0,
              direction: dir,
            }}>
              <span style={{ color: "var(--k-teal)", fontWeight: 600 }}>{t("reg.noticeLabel")}</span>
              {t("reg.noticeBody")}
            </p>
          </div>
          <button
            onClick={() => setLocation("/apply")}
            style={{
              width: "100%",
              padding: "0.65rem 1rem",
              background: "transparent",
              color: "var(--k-teal)",
              border: "1px solid rgba(26,171,181,0.40)",
              borderRadius: "0.65rem",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.18s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              direction: dir,
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(26,171,181,0.10)"; e.currentTarget.style.borderColor = "rgba(26,171,181,0.65)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(26,171,181,0.40)"; }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1.5h-4a1 1 0 00-1 1v9a1 1 0 001 1h8a1 1 0 001-1v-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M9 1.5h3.5V5M12.5 1.5L7.5 6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {t("reg.viewGuide")}
          </button>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "2.5rem 2rem", overflowY: "auto",
      }}>
        <div style={{ width: "100%", maxWidth: 480 }}>
          {/* Back link */}
          <button
            onClick={() => setLocation("/apply")}
            style={{
              display: "flex", alignItems: "center", gap: "0.35rem",
              background: "none", border: "none", cursor: "pointer",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.83rem", color: "var(--k-fg-60)", fontWeight: 500,
              padding: 0, marginBottom: "2rem",
              transition: "color 0.15s ease",
            }}
            onMouseEnter={e => { e.currentTarget.style.color = "var(--k-teal)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "var(--k-fg-60)"; }}
          >
            <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
              <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t("reg.backToGuide")}
          </button>

          {/* Tab toggle */}
          <div style={{
            display: "flex", background: "var(--k-border-weak)",
            borderRadius: "0.65rem", padding: "0.25rem",
            marginBottom: "2rem",
          }}>
            {(["register", "login"] as const).map(tp => (
              <button
                key={tp}
                onClick={() => setTab(tp)}
                style={{
                  flex: 1, padding: "0.55rem",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.88rem", fontWeight: 600,
                  borderRadius: "0.45rem", border: "none", cursor: "pointer",
                  background: tab === tp ? "var(--k-teal-20)" : "transparent",
                  color: tab === tp ? "var(--k-fg)" : "var(--k-fg-60)",
                  boxShadow: tab === tp ? "0 1px 4px rgba(0,0,0,0.3)" : "none",
                  transition: "all 0.18s ease",
                }}
              >
                {tp === "register" ? t("reg.tabRegister") : t("reg.tabLogin")}
              </button>
            ))}
          </div>

          {tab === "register" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              {/* Personal info section */}
              <div>
                <p style={{
                  fontSize: "0.7rem", fontWeight: 700, color: PAL[0].c,
                  letterSpacing: "0.06em", textTransform: "uppercase", margin: "0 0 0.9rem",
                }}>
                  {t("reg.personalInfo")}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  <Field label={t("reg.fullName")} required>
                    <FieldInput value={reg.fullName} onChange={set("fullName")} placeholder={t("reg.fullNamePh")} />
                  </Field>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <Field label={t("reg.email")} required>
                      <FieldInput type="email" value={reg.email} onChange={set("email")} placeholder="s202100000@kfupm.edu.sa" />
                    </Field>
                    <Field label={t("reg.phone")}>
                      <FieldInput type="tel" value={reg.phone} onChange={set("phone")} placeholder="05xxxxxxxx" />
                    </Field>
                  </div>
                  <Field label={t("reg.password")} required>
                    <FieldInput type="password" value={reg.password} onChange={set("password")} placeholder={t("reg.passwordPh")} />
                  </Field>
                </div>
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: "var(--k-teal-18)" }} />

              {/* Academic info section */}
              <div>
                <p style={{
                  fontSize: "0.7rem", fontWeight: 700, color: PAL[1].c,
                  letterSpacing: "0.06em", textTransform: "uppercase", margin: "0 0 0.9rem",
                }}>
                  {t("reg.academicInfo")}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                    <Field label={t("reg.studentId")} required>
                      <FieldInput value={reg.studentId} onChange={set("studentId")} placeholder="202100000" />
                    </Field>
                    <Field label={t("reg.studyYear")} required>
                      <FieldSelect value={reg.year} onChange={set("year")} placeholder={t("reg.yearPh")} options={YEARS} />
                    </Field>
                  </div>
                  <Field label={t("reg.college")}>
                    <FieldSelect value={reg.college} onChange={set("college")} placeholder={t("reg.collegePh")} options={COLLEGES} />
                  </Field>
                  <Field label={t("reg.major")}>
                    <FieldInput value={reg.major} onChange={set("major")} placeholder={t("reg.majorPh")} />
                  </Field>
                </div>
              </div>

              {/* Submit */}
              <button
                onClick={() => { if (canSubmitReg) onComplete(reg); }}
                disabled={!canSubmitReg}
                style={{
                  width: "100%", padding: "0.85rem",
                  background: canSubmitReg ? "var(--k-teal)" : "var(--k-border-weak)",
                  color: canSubmitReg ? "var(--k-bg)" : "var(--k-fg-25)",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.97rem", fontWeight: 700,
                  border: "none", borderRadius: "0.65rem",
                  cursor: canSubmitReg ? "pointer" : "default",
                  transition: "background 0.18s ease",
                  marginTop: "0.25rem",
                }}
                onMouseEnter={e => { if (canSubmitReg) (e.currentTarget as HTMLButtonElement).style.background = "rgba(26,171,181,0.8)"; }}
                onMouseLeave={e => { if (canSubmitReg) (e.currentTarget as HTMLButtonElement).style.background = "var(--k-teal)"; }}
              >
                {t("reg.createAndContinue")}
              </button>

              <p style={{ fontSize: "0.75rem", color: "var(--k-fg-faint)", textAlign: "center", margin: 0 }}>
                {t("reg.requiredFields")}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <Field label={t("reg.email")} required>
                <FieldInput type="email" value={loginEmail} onChange={setLoginEmail} placeholder="s202100000@kfupm.edu.sa" />
              </Field>
              <Field label={t("reg.password")} required>
                <FieldInput type="password" value={loginPass} onChange={setLoginPass} placeholder="••••••••" />
              </Field>
              <button
                onClick={() => { if (loginEmail && loginPass) onComplete({ fullName: "", email: loginEmail, phone: "", password: loginPass, studentId: "", college: "", major: "", year: "" }); }}
                disabled={!loginEmail || !loginPass}
                style={{
                  width: "100%", padding: "0.85rem", marginTop: "0.5rem",
                  background: (loginEmail && loginPass) ? "var(--k-teal)" : "var(--k-border-weak)",
                  color: (loginEmail && loginPass) ? "var(--k-bg)" : "var(--k-fg-25)",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.97rem", fontWeight: 700,
                  border: "none", borderRadius: "0.65rem",
                  cursor: (loginEmail && loginPass) ? "pointer" : "default",
                  transition: "background 0.18s ease",
                }}
                onMouseEnter={e => { if (loginEmail && loginPass) (e.currentTarget as HTMLButtonElement).style.background = "rgba(26,171,181,0.8)"; }}
                onMouseLeave={e => { if (loginEmail && loginPass) (e.currentTarget as HTMLButtonElement).style.background = "var(--k-teal)"; }}
              >
                {t("reg.loginAndContinue")}
              </button>
              <p style={{ fontSize: "0.78rem", color: "var(--k-fg-faint)", textAlign: "center", margin: "0.5rem 0 0" }}>
                {t("reg.noAccount")}{" "}
                <button
                  onClick={() => setTab("register")}
                  style={{ background: "none", border: "none", color: "var(--k-teal)", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", fontSize: "inherit", padding: 0 }}
                >
                  {t("reg.createNow")}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Progress stepper ────────────────────────────────────────────────────────

function ProgressStepper({
  questions,
  currentIdx,
  isAnswered,
  onGoTo,
}: {
  questions: Question[];
  currentIdx: number;
  isAnswered: (id: string) => boolean;
  onGoTo: (idx: number) => void;
}) {
  const { dir } = useLanguage();
  const [hoverQIdx, setHoverQIdx] = useState<number | null>(null);
  const [mousePos, setMousePos]   = useState({ x: 0, y: 0 });
  const [tipVisible, setTipVisible] = useState(false);
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const n = questions.length;

  function dotColor(i: number): string {
    if (i === currentIdx) return "#1aabb5";
    if (i < currentIdx) return isAnswered(questions[i].id) ? "#1aabb5" : "#e46c5d";
    return "var(--k-border)";
  }
  function segColor(i: number): string {
    if (i + 1 > currentIdx) return "var(--k-border)";
    return isAnswered(questions[i].id) ? "#1aabb5" : "#e46c5d";
  }
  function rp(i: number) { return (i / (n - 1)) * 100; }

  function showTip(qIdx: number) {
    if (fadeTimer.current) clearTimeout(fadeTimer.current);
    setHoverQIdx(qIdx);
    requestAnimationFrame(() => setTipVisible(true));
  }
  function hideTip() {
    setTipVisible(false);
    fadeTimer.current = setTimeout(() => setHoverQIdx(null), 200);
  }

  return (
    <div
      style={{ width: "100%", maxWidth: 1080, position: "relative", height: 24, marginBottom: "1.75rem", overflow: "visible" }}
      onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
      onMouseLeave={hideTip}
    >
      {/* Background track */}
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: 1.5, background: "var(--k-border)", transform: "translateY(-50%)", borderRadius: 2 }} />

      {/* Colored segments — positioned from right */}
      {Array.from({ length: n - 1 }, (_, i) => {
        const r = rp(i), w = rp(i + 1) - r, destIdx = i + 1;
        return (
          <div
            key={`seg-${i}`}
            onClick={() => onGoTo(destIdx)}
            onMouseEnter={() => showTip(destIdx)}
            style={{
              position: "absolute", top: "50%",
              right: `calc(${r}% + 5px)`, width: `calc(${w}% - 10px)`,
              height: 12, transform: "translateY(-50%)",
              cursor: "pointer", zIndex: 1,
              display: "flex", alignItems: "center",
            }}
          >
            <div style={{ width: "100%", height: 1.5, background: segColor(i), borderRadius: 2, transition: "background 0.3s ease" }} />
          </div>
        );
      })}

      {/* Dots — positioned from right */}
      {questions.map((_, i) => {
        const r = rp(i), isCurrent = i === currentIdx, col = dotColor(i);
        const isHov = hoverQIdx === i;
        return (
          <div
            key={`dot-${i}`}
            onClick={() => onGoTo(i)}
            onMouseEnter={() => showTip(i)}
            style={{
              position: "absolute", top: "50%", right: `${r}%`,
              transform: "translate(50%, -50%)",
              width: isCurrent ? 10 : isHov ? 9 : 6,
              height: isCurrent ? 10 : isHov ? 9 : 6,
              borderRadius: "50%", background: col,
              cursor: "pointer", zIndex: 2,
              transition: "all 0.18s ease",
              boxShadow: isCurrent ? `0 0 0 3px ${col}40` : "none",
            }}
          />
        );
      })}

      {/* Tooltip — fixed, follows cursor, appears above it */}
      {hoverQIdx !== null && (
        <div style={{
          position: "fixed",
          left: mousePos.x,
          top: mousePos.y - 12,
          transform: "translate(-50%, -100%)",
          opacity: tipVisible ? 1 : 0,
          transition: "opacity 0.18s ease",
          background: "var(--k-bg-card)",
          border: "1px solid var(--k-border)",
          borderRadius: "0.55rem",
          padding: "0.38rem 0.75rem",
          fontSize: "0.72rem", color: "var(--k-fg-82)",
          maxWidth: 240, lineHeight: 1.55,
          pointerEvents: "none", zIndex: 9999,
          boxShadow: "0 4px 16px rgba(0,0,0,0.28)",
          direction: dir, whiteSpace: "normal",
        }}>
          <span style={{ color: dotColor(hoverQIdx), fontWeight: 700, marginLeft: "0.3rem" }}>
            {String(hoverQIdx + 1).padStart(2, "0")}
          </span>
          {questions[hoverQIdx].question}
        </div>
      )}
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function SubmitPage() {
  const { t, dir } = useLanguage();
  const isMobile = useIsMobile();
  const QUESTIONS = getQuestions(t);
  const [, setLocation] = useLocation();
  const [qIdx, setQIdx] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [validationModal, setValidationModal] = useState<{ id: string; label: string }[] | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const REQUIRED_QUESTIONS: { id: string; label: string }[] = [
    { id: "q0",  label: t("submit.q0.q") },
    { id: "q1",  label: t("submit.q1.q") },
    { id: "q2",  label: t("submit.q2.q") },
    { id: "q4",  label: t("submit.q4.q") },
    { id: "q8",  label: t("submit.q8.q") },
    { id: "q9",  label: t("submit.q9.q") },
    { id: "q10", label: t("submit.q10.q") },
    { id: "q11", label: t("submit.q11.q") },
    { id: "q12", label: t("submit.q12.q") },
    { id: "q13", label: t("submit.q13.q") },
    { id: "q14", label: t("submit.q14.q") },
    { id: "q15", label: t("submit.q15.q") },
  ];

  const handleSubmit = () => {
    const missing: { id: string; label: string }[] = [];
    for (const { id, label } of REQUIRED_QUESTIONS) {
      const val = answers[id];
      const isEmpty = !val || (Array.isArray(val) ? val.length === 0 : (val as string).trim() === "");
      if (isEmpty) missing.push({ id, label });
    }
    if (missing.length > 0) {
      setValidationModal(missing);
      return;
    }

    const teamSizeVal = parseInt((answers["q8"] as string) ?? "0", 10);
    if (isNaN(teamSizeVal) || teamSizeVal < 10) {
      setValidationModal([{ id: "q8", label: t("submit.minTeam") }]);
      return;
    }

    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ answers }));
    } catch (e) {
      console.warn("[submit] could not save draft:", e);
    }
    setLocation("/submit/edit");
  };

  const missingRequired = REQUIRED_QUESTIONS.filter(({ id }) => {
    const val = answers[id];
    return !val || (Array.isArray(val) ? val.length === 0 : (val as string).trim() === "");
  });

  const currentQ = QUESTIONS[qIdx];
  const isLast = qIdx === QUESTIONS.length - 1;

  const qIdxById = Object.fromEntries(QUESTIONS.map((q, i) => [q.id, i]));
  const lastIdx = QUESTIONS.length - 1;

  const goTo = (idx: number, dir: "next" | "prev") => {
    if (animating) return;
    setStepError(null);
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setQIdx(idx);
      setAnimating(false);
    }, 200);
  };

  const validateAndNext = () => {
    if (currentQ.id === "q8") {
      const val = parseInt((answers["q8"] as string) ?? "", 10);
      if (isNaN(val) || val < 10) {
        setStepError(t("submit.minTeam"));
        return;
      }
    }
    if (!isLast) goTo(qIdx + 1, "next");
  };

  useEffect(() => {
    if (!localStorage.getItem("k_user_auth")) {
      setLocation("/sign-in?returnTo=/submit");
      return;
    }

    const session = getUserSession();

    if (session?.id) {
      checkUserSubmission(session.id).then(({ hasSubmission }) => {
        if (hasSubmission) setAlreadySubmitted(true);
      }).catch(() => {});
    }

    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const { answers: saved } = JSON.parse(raw) as { answers: Record<string, string | string[]> };
        if (saved && typeof saved === "object") {
          setAnswers(saved);
        }
      }
    } catch {}

    const params = new URLSearchParams(window.location.search);
    const editQ = parseInt(params.get("editQ") ?? "", 10);
    if (!isNaN(editQ) && editQ >= 0 && editQ < QUESTIONS.length) {
      setQIdx(editQ);
    }
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { if (!isLast) validateAndNext(); }
      if (e.key === "ArrowRight") { if (qIdx > 0) goTo(qIdx - 1, "prev"); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [qIdx, isLast, animating, answers]);

  const setAnswer = (id: string, val: string | string[]) => {
    setAnswers(prev => ({ ...prev, [id]: val }));
    if (id === "q8") setStepError(null);
  };

  const getStringAnswer = (id: string): string => (answers[id] as string) ?? "";
  const getArrayAnswer = (id: string): string[] => (answers[id] as string[]) ?? [];


  return (
    <div
      dir={dir}
      style={{
        minHeight: "100vh",
        background: "var(--k-bg)",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        display: "flex", flexDirection: "column",
      }}
    >
      {/* ── Shared Navbar ── */}
      <Navbar />

      {/* ── Already-submitted modal ── */}
      {alreadySubmitted && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9999,
          background: "rgba(0,0,0,0.72)", backdropFilter: "blur(4px)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "1.5rem",
        }}>
          <div style={{
            background: "var(--k-bg-card)", border: "1px solid var(--k-border)",
            borderRadius: "1.25rem", padding: "2.5rem 2rem",
            maxWidth: 420, width: "100%", textAlign: "center",
            direction: dir, boxShadow: "0 8px 60px rgba(0,0,0,0.5)",
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: "50%", margin: "0 auto 1.25rem",
              background: "var(--k-c-amber-bg)", border: "1.5px solid var(--k-c-amber-border)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem",
            }}>⚠️</div>
            <h3 style={{
              fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700,
              fontSize: "1.25rem", color: "var(--k-fg)", margin: "0 0 0.65rem",
            }}>{t("submit.alreadySubmitted")}</h3>
            <p style={{
              fontSize: "0.9rem", color: "var(--k-fg-muted)", lineHeight: 1.75, margin: "0 0 2rem",
            }}>
              {t("submit.alreadySubmittedDesc")}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", alignItems: "center" }}>
              <button
                onClick={() => setLocation("/user/initiative")}
                style={{
                  padding: "0.7rem 2rem", background: "var(--k-teal)", color: "var(--k-bg)",
                  border: "none", borderRadius: "999px",
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontSize: "0.95rem", fontWeight: 700, cursor: "pointer", width: "100%",
                }}
              >
                {t("submit.viewInitiative")}
              </button>
              <button
                onClick={() => setLocation("/")}
                style={{
                  padding: "0.65rem 2rem", background: "none", color: "var(--k-fg-muted)",
                  border: "1px solid var(--k-border)", borderRadius: "999px",
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontSize: "0.9rem", fontWeight: 500, cursor: "pointer", width: "100%",
                }}
              >
                {t("nav.home")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Content ── */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "2rem 1.5rem 3rem",
      }}>
        {/* Progress stepper */}
        <ProgressStepper
          questions={QUESTIONS}
          currentIdx={qIdx}
          isAnswered={(id) => {
            const v = answers[id];
            return Array.isArray(v) ? v.length > 0 : (v ?? "").trim().length > 0;
          }}
          onGoTo={(idx) => goTo(idx, idx > qIdx ? "next" : "prev")}
        />

        {/* Two-column card */}
        <div
          ref={cardRef}
          style={{
            width: "100%", maxWidth: 1080,
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
            background: "var(--k-bg-card)",
            borderRadius: "1.4rem",
            border: "1px solid var(--k-border)",
            boxShadow: "0 8px 80px rgba(0,0,0,0.28), 0 2px 16px rgba(26,171,181,0.06)",
            overflow: "hidden",
            minHeight: 500,
            opacity: animating ? 0 : 1,
            transform: animating
              ? `translateX(${direction === "next" ? "20px" : "-20px"})`
              : "translateX(0)",
            transition: "opacity 0.2s ease, transform 0.2s ease",
          }}
        >
          {/* ══ RIGHT: Question + Answer ══ */}
          <div style={{
            padding: "clamp(1.75rem, 3vw, 2.5rem)",
            borderLeft: "1px solid var(--k-border)",
            display: "flex", flexDirection: "column",
          }}>
            {/* Section + number */}
            {(() => {
              const qp = PAL[(currentQ.num - 1) % PAL.length];
              return (
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.75rem" }}>
                  <span style={{
                    width: 32, height: 32, borderRadius: "50%",
                    background: qp.bg, border: `1.5px solid ${qp.b}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "0.78rem", fontWeight: 700, color: qp.c, flexShrink: 0,
                  }}>
                    {String(currentQ.num).padStart(2, "0")}
                  </span>
                  <span style={{
                    fontSize: "0.72rem", color: qp.c, fontWeight: 700,
                    letterSpacing: "0.05em", textTransform: "uppercase",
                  }}>
                    {currentQ.section}
                  </span>
                  <div style={{ height: 1.5, flex: 1, background: qp.bg, borderRadius: 1 }} />
                </div>
              );
            })()}

            {/* Question text */}
            <p style={{
              fontFamily: "'KFUPM Display', 'IBM Plex Sans Arabic', sans-serif",
              fontSize: "clamp(1.15rem, 2.2vw, 1.55rem)",
              fontWeight: 700, color: "var(--k-fg)",
              lineHeight: 1.45, margin: currentQ.description ? "0 0 0.65rem" : "0 0 1.75rem",
            }}>
              {currentQ.question}
            </p>
            {/* Description / sub-hint */}
            {currentQ.description && (
              <p style={{
                fontSize: "0.82rem", color: "var(--k-fg-muted)",
                lineHeight: 1.7, margin: "0 0 1.5rem",
                background: "rgba(26,171,181,0.05)",
                border: "1px solid rgba(26,171,181,0.15)",
                borderRadius: "0.55rem",
                padding: "0.55rem 0.85rem",
              }}>
                {currentQ.description}
              </p>
            )}

            {/* Answer label */}
            <p style={{
              fontSize: "0.68rem", color: "var(--k-fg-faint)", fontWeight: 700, margin: "0 0 0.6rem",
              letterSpacing: "0.05em", textTransform: "uppercase",
            }}>
              {t("submit.answerLabel")}
            </p>

            {/* Answer input */}
            <div style={{ flex: 1 }}>
              {currentQ.answerType === "text" && (
                <TextInput
                  value={getStringAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                  placeholder={currentQ.placeholder}
                />
              )}
              {currentQ.answerType === "textarea" && (
                <TextareaInput
                  value={getStringAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                  placeholder={currentQ.placeholder}
                />
              )}
              {currentQ.answerType === "mcq" && currentQ.options && (
                <MCQInput
                  value={getStringAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                  options={currentQ.options}
                />
              )}
              {currentQ.answerType === "checkboxes" && currentQ.options && (
                <CheckboxesInput
                  value={getArrayAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                  options={currentQ.options}
                />
              )}
              {currentQ.answerType === "number" && (
                <>
                  <NumberInput
                    value={getStringAnswer(currentQ.id)}
                    onChange={v => setAnswer(currentQ.id, v)}
                    placeholder={currentQ.placeholder}
                    min={currentQ.min}
                  />
                  {stepError && currentQ.id === "q8" && (
                    <p style={{
                      margin: "0.55rem 0 0", fontSize: "0.84rem",
                      color: "var(--k-c-orange)", fontWeight: 600,
                      fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                      direction: dir,
                    }}>
                      ⚠ {stepError}
                    </p>
                  )}
                </>
              )}
              {currentQ.answerType === "date" && (
                <DateInput
                  value={getStringAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                />
              )}
              {currentQ.answerType === "contact" && (
                <ContactInput
                  value={getStringAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                />
              )}
              {currentQ.answerType === "file" && (
                <FileInput
                  value={getStringAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                  onPathUploaded={objectPath => setAnswer("__q16_path", objectPath)}
                  alreadyUploaded={!!getStringAnswer("__q16_path")}
                />
              )}
            </div>

            {/* Hint box — mobile only (rendered below answer inputs) */}
            {isMobile && (() => {
              const hp = PAL[(currentQ.num - 1) % PAL.length];
              return (
                <div style={{
                  marginTop: "1.25rem",
                  padding: "1.1rem 1.2rem",
                  background: hp.bg,
                  border: `1px solid ${hp.b}`,
                  borderRadius: "0.85rem",
                }}>
                  <p style={{
                    fontSize: "0.73rem", fontWeight: 700, color: hp.c,
                    margin: "0 0 0.5rem",
                  }}>
                    💡 {currentQ.hint}
                  </p>
                  <p style={{ fontSize: "0.85rem", color: "var(--k-fg-muted)", lineHeight: 1.75, margin: 0 }}>
                    {currentQ.hintDetail}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* ══ LEFT: Contextual Help — desktop only ══ */}
          {!isMobile && (
          <div style={{
            padding: "clamp(1.75rem, 3vw, 2.5rem)",
            background: "linear-gradient(160deg, rgba(17,95,102,0.07) 0%, rgba(17,95,102,0.03) 100%)",
            borderTop: "1px solid rgba(26,171,181,0.06)",
            display: "flex", flexDirection: "column",
          }}>
            <p style={{
              fontSize: "0.68rem", color: "var(--k-fg-faint)", fontWeight: 700, margin: "0 0 1.25rem",
              letterSpacing: "0.06em", textTransform: "uppercase",
            }}>
              {t("submit.contextLabel")}
            </p>

            {/* 3D animated illustration */}
            <div style={{
              width: "100%", flex: 1, minHeight: 160,
              marginBottom: "1.25rem",
            }}>
              <QuestionIllustration questionId={currentQ.id} />
            </div>

            {/* Hint box */}
            {(() => {
              const hp = PAL[(currentQ.num - 1) % PAL.length];
              return (
                <div style={{
                  padding: "1.1rem 1.2rem",
                  background: hp.bg,
                  border: `1px solid ${hp.b}`,
                  borderRadius: "0.85rem",
                }}>
                  <p style={{
                    fontSize: "0.73rem", fontWeight: 700, color: hp.c,
                    margin: "0 0 0.5rem",
                  }}>
                    💡 {currentQ.hint}
                  </p>
                  <p style={{ fontSize: "0.85rem", color: "var(--k-fg-muted)", lineHeight: 1.75, margin: 0 }}>
                    {currentQ.hintDetail}
                  </p>
                </div>
              );
            })()}
          </div>
          )}
        </div>

        {/* ── Navigation ── */}
        <div style={{
          display: "flex", alignItems: "center", gap: "1rem",
          marginTop: "2rem", width: "100%", maxWidth: 1080,
          justifyContent: "space-between",
        }}>
          <button
            onClick={() => qIdx > 0 && goTo(qIdx - 1, "prev")}
            disabled={qIdx === 0}
            style={{
              display: "flex", alignItems: "center", gap: "0.4rem",
              background: qIdx === 0 ? "transparent" : "rgba(17,95,102,0.08)",
              border: "1.5px solid",
              borderColor: qIdx === 0 ? "var(--k-border-weak)" : "var(--k-teal-20)",
              color: qIdx === 0 ? "var(--k-fg-25)" : "var(--k-fg-82)",
              fontFamily: "'IBM Plex Sans Arabic', sans-serif",
              fontSize: "0.9rem", fontWeight: 600,
              padding: "0.6rem 1.2rem", borderRadius: "0.6rem",
              cursor: qIdx === 0 ? "default" : "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={e => { if (qIdx > 0) (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-teal)"; }}
            onMouseLeave={e => { if (qIdx > 0) (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-teal-20)"; }}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t("submit.prev")}
          </button>

          {/* Dots */}
          <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", justifyContent: "center" }}>
            {QUESTIONS.map((_, i) => {
              const dp = PAL[i % PAL.length];
              return (
                <button
                  key={i}
                  onClick={() => goTo(i, i > qIdx ? "next" : "prev")}
                  style={{
                    width: i === qIdx ? 22 : 7, height: 7, borderRadius: 4,
                    background: i === qIdx ? dp.c : "var(--k-border)",
                    border: "none", cursor: "pointer", padding: 0,
                    transition: "all 0.25s ease",
                  }}
                />
              );
            })}
          </div>

          {isLast ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem" }}>
              {missingRequired.length > 0 && (
                <p style={{ fontSize: "0.82rem", color: "var(--k-c-amber)", margin: 0, textAlign: dir === "rtl" ? "right" : "left" }}>
                  {`${missingRequired.length} ${missingRequired.length === 1 ? t("submit.missingOne") : t("submit.missingMany")} ${t("submit.missingHint")}`}
                </p>
              )}
              <button
                onClick={handleSubmit}
                style={{
                  display: "flex", alignItems: "center", gap: "0.5rem",
                  background: "var(--k-teal)",
                  color: "var(--k-bg)",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.92rem", fontWeight: 700,
                  padding: "0.65rem 1.4rem", borderRadius: "0.6rem",
                  border: "none", cursor: "pointer",
                  transition: "background 0.18s ease",
                }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(26,171,181,0.8)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--k-teal)"; }}
              >
                {t("submit.reviewSend")}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          ) : (
            <button
              onClick={validateAndNext}
              style={{
                display: "flex", alignItems: "center", gap: "0.4rem",
                background: "var(--k-fg)", color: "var(--k-bg)",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontSize: "0.9rem", fontWeight: 600,
                padding: "0.6rem 1.2rem", borderRadius: "0.6rem",
                border: "1.5px solid var(--k-fg)", cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--k-teal)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-teal)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--k-bg)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "var(--k-fg)"; (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--k-fg)"; (e.currentTarget as HTMLButtonElement).style.color = "var(--k-bg)"; }}
            >
              {t("submit.next")}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>

        <p style={{ marginTop: "1.1rem", fontSize: "0.78rem", color: "var(--k-fg-faint)", textAlign: "center" }}>
          {t("submit.keyboardHint")}
        </p>
      </div>

      {validationModal && (
        <div
          onClick={() => setValidationModal(null)}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)",
            zIndex: 500, display: "flex", alignItems: "center", justifyContent: "center",
            padding: "1.5rem",
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{
              background: "var(--k-bg-2)", border: "1px solid var(--k-c-orange-border)",
              borderRadius: "1.25rem", padding: "2rem 2.25rem",
              maxWidth: 460, width: "100%",
              display: "flex", flexDirection: "column", gap: "1.1rem",
              direction: dir,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div style={{
                width: 40, height: 40, borderRadius: "50%",
                background: "var(--k-c-orange-bg)", border: "1px solid var(--k-c-orange-border)",
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <path d="M10 2L2 17h16L10 2z" stroke="var(--k-c-orange)" strokeWidth="1.6" strokeLinejoin="round"/>
                  <path d="M10 8v4M10 14.5v.5" stroke="var(--k-c-orange)" strokeWidth="1.6" strokeLinecap="round"/>
                </svg>
              </div>
              <div>
                <div style={{ fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700, fontSize: "1rem", color: "var(--k-fg)" }}>
                  {t("submit.cannotSend")}
                </div>
                <div style={{ fontSize: "0.8rem", color: "var(--k-fg-faint)", marginTop: "0.15rem" }}>
                  {t("submit.completeRequired")}
                </div>
              </div>
            </div>

            <div style={{ fontSize: "0.83rem", color: "var(--k-fg-60)", lineHeight: 1.5 }}>
              {validationModal.length === 1
                ? t("submit.completeOne")
                : t("submit.completeMany")}
            </div>

            <ul style={{ margin: 0, padding: "0 1.1rem", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
              {validationModal.map(({ id, label }) => (
                <li key={id} style={{
                  fontSize: "0.87rem", color: "var(--k-c-orange)",
                  fontWeight: 600, lineHeight: 1.55,
                }}>
                  {label}
                </li>
              ))}
            </ul>

            <div style={{ display: "flex", gap: "0.65rem", justifyContent: "flex-end", flexWrap: "wrap" }}>
              <button
                onClick={() => setValidationModal(null)}
                style={{
                  padding: "0.55rem 1.1rem",
                  background: "transparent", color: "var(--k-fg-60)",
                  border: "1px solid var(--k-border)", borderRadius: "0.65rem",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.85rem", fontWeight: 600, cursor: "pointer",
                }}
              >
                {t("submit.close")}
              </button>
              <button
                onClick={() => {
                  const firstMissing = validationModal[0];
                  const idx = qIdxById[firstMissing.id] ?? 0;
                  setValidationModal(null);
                  goTo(idx, idx > qIdx ? "next" : "prev");
                }}
                style={{
                  padding: "0.55rem 1.3rem",
                  background: "var(--k-c-orange)", color: "#fff",
                  border: "none", borderRadius: "0.65rem",
                  fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                  fontSize: "0.88rem", fontWeight: 700, cursor: "pointer",
                }}
              >
                {t("submit.goToQuestion")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
