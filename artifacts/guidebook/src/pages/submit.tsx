import React, { useState, useRef, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { SlideHeader } from "@/components/SlideHeader";
import { submitInitiative, checkUserSubmission, loadDraft, saveDraft, deleteDraft, getAuthHeaders } from "@/lib/api";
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

// ─── Word count utility ───────────────────────────────────────────────────────

function countWords(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

const WORD_LIMIT = 250;

function TextareaWithCounter({
  value, onChange, placeholder,
}: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const { t, dir } = useLanguage();
  const words = countWords(value);
  const overLimit = words > WORD_LIMIT;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        fontSize: "0.75rem", direction: dir,
      }}>
        {overLimit ? (
          <span style={{ color: "rgba(239,68,68,0.85)", fontWeight: 600 }}>
            ⚠ {t("submit.wordLimitErrorAr")}
          </span>
        ) : <span />}
        <span style={{
          color: overLimit ? "rgba(239,68,68,0.85)" : "var(--k-fg-faint)",
          fontWeight: overLimit ? 700 : 400,
          marginRight: "auto",
          marginLeft: "auto",
        }}>
          {words} {t("submit.wordCount")}
        </span>
      </div>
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
          border: `1.5px solid ${overLimit ? "rgba(239,68,68,0.55)" : "rgba(17,95,102,0.22)"}`,
          borderRadius: "0.65rem",
          outline: "none", resize: "vertical",
          transition: "border-color 0.18s ease, background 0.18s ease",
          direction: dir,
        }}
        onFocus={e => { if (!overLimit) { e.currentTarget.style.borderColor = "var(--k-teal)"; e.currentTarget.style.background = "rgba(17,95,102,0.14)"; } }}
        onBlur={e => { if (!overLimit) { e.currentTarget.style.borderColor = "rgba(17,95,102,0.22)"; e.currentTarget.style.background = "rgba(17,95,102,0.08)"; } }}
      />
    </div>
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

// ─── Calendar date picker ─────────────────────────────────────────────────────

const MONTHS_AR = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS_AR = ["أح","إث","ثل","أر","خم","جم","سب"];
const DAYS_EN = ["Su","Mo","Tu","We","Th","Fr","Sa"];

function CalendarDatePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { lang } = useLanguage();
  const today = new Date();

  const parsedDate = value ? new Date(value + "T00:00:00") : null;
  const [viewYear, setViewYear] = useState(parsedDate?.getFullYear() ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsedDate?.getMonth() ?? today.getMonth());

  const MONTHS = lang === "ar" ? MONTHS_AR : MONTHS_EN;
  const DAYS = lang === "ar" ? DAYS_AR : DAYS_EN;

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const selectDay = (day: number) => {
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    onChange(iso);
  };

  const isSelected = (day: number) => {
    if (!parsedDate) return false;
    return parsedDate.getFullYear() === viewYear && parsedDate.getMonth() === viewMonth && parsedDate.getDate() === day;
  };
  const isToday = (day: number) => today.getFullYear() === viewYear && today.getMonth() === viewMonth && today.getDate() === day;

  const cells: (number | null)[] = Array(firstDay).fill(null).concat(Array.from({ length: daysInMonth }, (_, i) => i + 1));
  while (cells.length % 7 !== 0) cells.push(null);

  const displayDate = parsedDate
    ? `${parsedDate.getDate()} ${MONTHS[parsedDate.getMonth()]} ${parsedDate.getFullYear()}`
    : "";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
      {value && (
        <div style={{
          padding: "0.5rem 0.9rem",
          background: "rgba(26,171,181,0.1)",
          border: "1px solid rgba(26,171,181,0.3)",
          borderRadius: "0.55rem",
          fontSize: "0.9rem", fontWeight: 700, color: "var(--k-teal)",
          direction: "ltr", width: "fit-content",
        }}>
          {displayDate}
        </div>
      )}
      <div style={{
        background: "rgba(17,95,102,0.06)",
        border: "1.5px solid rgba(17,95,102,0.2)",
        borderRadius: "0.85rem",
        overflow: "hidden",
        maxWidth: 320,
      }}>
        {/* Month / Year navigation */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0.65rem 0.85rem",
          background: "rgba(26,171,181,0.1)",
          borderBottom: "1px solid rgba(26,171,181,0.15)",
        }}>
          <button onClick={prevMonth} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-teal)", padding: "0.2rem 0.4rem", borderRadius: "0.4rem", fontSize: "1rem" }}>‹</button>
          <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--k-fg)" }}>
            {MONTHS[viewMonth]} {viewYear}
          </span>
          <button onClick={nextMonth} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--k-teal)", padding: "0.2rem 0.4rem", borderRadius: "0.4rem", fontSize: "1rem" }}>›</button>
        </div>
        {/* Day names row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", padding: "0.4rem 0.5rem 0.2rem" }}>
          {DAYS.map(d => (
            <div key={d} style={{ textAlign: "center", fontSize: "0.68rem", fontWeight: 700, color: "var(--k-fg-faint)", padding: "0.25rem 0" }}>{d}</div>
          ))}
        </div>
        {/* Day cells */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", padding: "0 0.5rem 0.5rem", gap: "2px" }}>
          {cells.map((day, i) => (
            <button
              key={i}
              disabled={!day}
              onClick={() => day && selectDay(day)}
              style={{
                textAlign: "center",
                fontSize: "0.82rem",
                padding: "0.38rem 0.2rem",
                borderRadius: "0.45rem",
                border: "none",
                cursor: day ? "pointer" : "default",
                fontFamily: "'IBM Plex Sans Arabic', sans-serif",
                fontWeight: isSelected(day ?? 0) ? 700 : isToday(day ?? 0) ? 600 : 400,
                color: !day ? "transparent"
                  : isSelected(day) ? "var(--k-bg)"
                  : isToday(day) ? "var(--k-teal)"
                  : "var(--k-fg)",
                background: !day ? "transparent"
                  : isSelected(day) ? "var(--k-teal)"
                  : isToday(day) ? "rgba(26,171,181,0.1)"
                  : "transparent",
                outline: isToday(day ?? 0) && !isSelected(day ?? 0) ? "1.5px solid rgba(26,171,181,0.4)" : "none",
                transition: "all 0.12s ease",
              }}
              onMouseEnter={e => { if (day && !isSelected(day)) (e.currentTarget as HTMLButtonElement).style.background = "rgba(26,171,181,0.12)"; }}
              onMouseLeave={e => { if (day && !isSelected(day)) (e.currentTarget as HTMLButtonElement).style.background = isToday(day) ? "rgba(26,171,181,0.1)" : "transparent"; }}
            >
              {day ?? ""}
            </button>
          ))}
        </div>
      </div>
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
  const { uploadFile, isUploading } = useUpload({ getHeaders: getAuthHeaders });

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
  const [serverDraft, setServerDraft] = useState<{ answers: Record<string, string | string[]>; updatedAt: string } | null>(null);
  const [autoSaveStatus, setAutoSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const cardRef = useRef<HTMLDivElement>(null);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const answersInitializedRef = useRef(false);

  const REQUIRED_QUESTIONS: { id: string; label: string }[] = [
    { id: "q0",    label: t("submit.q0.q") },
    { id: "q1",    label: t("submit.q1.q") },
    { id: "q2",    label: t("submit.q2.q") },
    { id: "q4_en", label: t("submit.q4.q") },
    { id: "q8",    label: t("submit.q8.q") },
    { id: "q9",    label: t("submit.q9.q") },
    { id: "q10",   label: t("submit.q10.q") },
    { id: "q11",   label: t("submit.q11.q") },
    { id: "q12",   label: t("submit.q12.q") },
    { id: "q13",   label: t("submit.q13.q") },
    { id: "q14",   label: t("submit.q14.q") },
    { id: "q15",   label: t("submit.q15.q") },
  ];

  const handleSubmit = () => {
    const missing: { id: string; label: string }[] = [];
    for (const { id, label } of REQUIRED_QUESTIONS) {
      const val = answers[id];
      const isEmpty = !val || (Array.isArray(val) ? val.length === 0 : (val as string).trim() === "");
      if (isEmpty) missing.push({ id, label });
    }
    for (const qid of ["q0", "q1", "q2"] as const) {
      if (answers[qid] === "other") {
        const companionKey = `__${qid}_other`;
        const companionVal = (answers[companionKey] as string | undefined) ?? "";
        if (!companionVal.trim()) {
          const baseQ = REQUIRED_QUESTIONS.find(r => r.id === qid);
          missing.push({ id: qid, label: baseQ?.label ?? qid });
        }
      }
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

    const textareaQIds = QUESTIONS.filter(q => q.answerType === "textarea").map(q => q.id);
    const overLimitIds = textareaQIds.filter(id => countWords((answers[id] as string) ?? "") > WORD_LIMIT);
    if (overLimitIds.length > 0) {
      const firstId = overLimitIds[0];
      const label = REQUIRED_QUESTIONS.find(r => r.id === firstId)?.label ?? firstId;
      setValidationModal([{ id: firstId, label: `${t("submit.wordLimitErrorAr")} — ${label}` }]);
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
    const isEmpty = !val || (Array.isArray(val) ? val.length === 0 : (val as string).trim() === "");
    if (isEmpty) return true;
    if (["q0", "q1", "q2"].includes(id) && val === "other") {
      const companionVal = (answers[`__${id}_other`] as string | undefined) ?? "";
      return !companionVal.trim();
    }
    return false;
  });

  const currentQ = QUESTIONS[qIdx];
  const isLast = qIdx === QUESTIONS.length - 1;

  const qIdxById: Record<string, number> = Object.fromEntries(QUESTIONS.map((q, i) => [q.id, i]));
  qIdxById["q4_en"] = qIdxById["q4"] ?? 0;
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
    if (["q0", "q1", "q2"].includes(currentQ.id) && answers[currentQ.id] === "other") {
      const companionKey = `__${currentQ.id}_other`;
      const companionVal = (answers[companionKey] as string | undefined) ?? "";
      if (!companionVal.trim()) {
        setStepError(t("submit.otherRequired"));
        return;
      }
    }
    if (currentQ.answerType === "textarea" && countWords((answers[currentQ.id] as string) ?? "") > WORD_LIMIT) {
      setStepError(t("submit.wordLimitErrorAr"));
      return;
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
      checkUserSubmission().then(({ hasSubmission }) => {
        if (hasSubmission) setAlreadySubmitted(true);
      }).catch(() => {});
    }

    let restoredFromSession = false;
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const { answers: saved } = JSON.parse(raw) as { answers: Record<string, string | string[]> };
        if (saved && typeof saved === "object" && Object.keys(saved).length > 0) {
          setAnswers(saved);
          restoredFromSession = true;
        }
      }
    } catch {}

    if (!restoredFromSession) {
      loadDraft().then(draft => {
        if (draft) {
          try {
            const parsed = JSON.parse(draft.answers) as Record<string, string | string[]>;
            if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
              setServerDraft({ answers: parsed, updatedAt: draft.updatedAt });
            }
          } catch {}
        }
      }).catch(() => {});
    }

    answersInitializedRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const editQ = parseInt(params.get("editQ") ?? "", 10);
    if (!isNaN(editQ) && editQ >= 0 && editQ < QUESTIONS.length) {
      setQIdx(editQ);
    }
  }, []);

  const triggerAutoSave = useCallback((currentAnswers: Record<string, string | string[]>) => {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(async () => {
      setAutoSaveStatus("saving");
      await saveDraft(currentAnswers as Record<string, unknown>);
      setAutoSaveStatus("saved");
      setTimeout(() => setAutoSaveStatus("idle"), 2500);
    }, 5000);
  }, []);

  useEffect(() => {
    if (!answersInitializedRef.current) return;
    if (Object.keys(answers).length === 0) return;
    triggerAutoSave(answers);
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [answers, triggerAutoSave]);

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
        height: "100vh",
        overflow: "hidden",
        background: "var(--k-bg)",
        fontFamily: "'IBM Plex Sans Arabic', sans-serif",
        display: "flex", flexDirection: "column",
      }}
    >
      {/* ── Inline slide header ── */}
      <SlideHeader title={t("submit.title")} />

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

      {/* ── Server draft restore modal ── */}
      {serverDraft && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 9998,
          background: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)",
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
              background: "var(--k-c-blue-bg)", border: "1.5px solid var(--k-c-blue-border)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem",
            }}>💾</div>
            <h3 style={{
              fontFamily: "'KFUPM Display', sans-serif", fontWeight: 700,
              fontSize: "1.2rem", color: "var(--k-fg)", margin: "0 0 0.65rem",
            }}>
              {dir === "rtl" ? "لديك مسودة محفوظة" : "You have a saved draft"}
            </h3>
            <p style={{
              fontSize: "0.88rem", color: "var(--k-fg-muted)", lineHeight: 1.75, margin: "0 0 1.75rem",
            }}>
              {dir === "rtl"
                ? `تم حفظ إجاباتك السابقة. هل تريد استعادتها؟`
                : `Your previous answers were saved. Would you like to restore them?`}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", alignItems: "center" }}>
              <button
                onClick={() => {
                  setAnswers(serverDraft.answers);
                  try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ answers: serverDraft.answers })); } catch {}
                  setServerDraft(null);
                }}
                style={{
                  padding: "0.7rem 2rem", background: "var(--k-teal)", color: "var(--k-bg)",
                  border: "none", borderRadius: "999px",
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontSize: "0.95rem", fontWeight: 700, cursor: "pointer", width: "100%",
                }}
              >
                {dir === "rtl" ? "استعادة المسودة" : "Restore Draft"}
              </button>
              <button
                onClick={() => {
                  deleteDraft().catch(() => {});
                  setServerDraft(null);
                }}
                style={{
                  padding: "0.65rem 2rem", background: "none", color: "var(--k-fg-muted)",
                  border: "1px solid var(--k-border)", borderRadius: "999px",
                  fontFamily: "'KFUPM Display', sans-serif",
                  fontSize: "0.9rem", fontWeight: 500, cursor: "pointer", width: "100%",
                }}
              >
                {dir === "rtl" ? "ابدأ من جديد" : "Start fresh"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Content ── */}
      <div style={{
        flex: 1, overflow: "hidden",
        display: "flex", flexDirection: "column", alignItems: "center",
        padding: "0.65rem 1.25rem",
        gap: "0.55rem",
      }}>
        {/* Auto-save status indicator */}
        {autoSaveStatus !== "idle" && (
          <div style={{
            position: "fixed", bottom: "1.25rem", insetInlineStart: "1.25rem",
            zIndex: 1000, fontSize: "0.75rem", color: "var(--k-fg-muted)",
            background: "var(--k-bg-card)", border: "1px solid var(--k-border)",
            borderRadius: "999px", padding: "0.3rem 0.85rem",
            boxShadow: "0 2px 12px rgba(0,0,0,0.18)",
            display: "flex", alignItems: "center", gap: "0.4rem",
          }}>
            {autoSaveStatus === "saving"
              ? (dir === "rtl" ? "⏳ جارٍ الحفظ..." : "⏳ Saving...")
              : (dir === "rtl" ? "✓ تم الحفظ تلقائياً" : "✓ Draft saved")}
          </div>
        )}

        {/* Progress stepper */}
        <div style={{ width: "100%", maxWidth: 720, flexShrink: 0 }}>
        <ProgressStepper
          questions={QUESTIONS}
          currentIdx={qIdx}
          isAnswered={(id) => {
            if (id === "q4") {
              const en = (answers["q4_en"] as string) ?? "";
              return en.trim().length > 0;
            }
            const v = answers[id];
            return Array.isArray(v) ? v.length > 0 : (v ?? "").trim().length > 0;
          }}
          onGoTo={(idx) => goTo(idx, idx > qIdx ? "next" : "prev")}
        />
        </div>

        {/* Single-column fixed-height card */}
        <div
          ref={cardRef}
          style={{
            width: "100%", maxWidth: 720,
            display: "flex", flexDirection: "column",
            background: "var(--k-bg-card)",
            borderRadius: "1.25rem",
            border: "1px solid var(--k-border)",
            boxShadow: "0 8px 48px rgba(0,0,0,0.22), 0 2px 12px rgba(26,171,181,0.05)",
            overflow: "hidden",
            height: "clamp(320px, 54vh, 520px)",
            flexShrink: 0,
            opacity: animating ? 0 : 1,
            transform: animating
              ? `translateX(${direction === "next" ? "20px" : "-20px"})`
              : "translateX(0)",
            transition: "opacity 0.2s ease, transform 0.2s ease",
          }}
        >
          {/* ══ Question + Answer (full width, inner scroll) ══ */}
          <div style={{
            padding: "clamp(1.25rem, 2.5vw, 1.75rem) clamp(1.25rem, 3vw, 2rem)",
            display: "flex", flexDirection: "column",
            flex: 1, overflow: "hidden",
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
            <div style={{ flex: 1, overflowY: "auto", minHeight: 0 }}>
              {currentQ.answerType === "text" && currentQ.id === "q4" ? (
                /* Split name: Arabic (optional) + English (required) */
                <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                    <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--k-fg-muted)" }}>
                      {t("submit.q4.labelAr")}
                    </label>
                    <TextInput
                      value={getStringAnswer("q4_ar")}
                      onChange={v => setAnswer("q4_ar", v)}
                      placeholder={t("submit.q4.placeholderAr")}
                    />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                    <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--k-fg-muted)" }}>
                      {t("submit.q4.labelEn")}
                    </label>
                    <TextInput
                      value={getStringAnswer("q4_en")}
                      onChange={v => setAnswer("q4_en", v)}
                      placeholder={t("submit.q4.placeholderEn")}
                    />
                  </div>
                </div>
              ) : currentQ.answerType === "text" ? (
                <TextInput
                  value={getStringAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                  placeholder={currentQ.placeholder}
                />
              ) : null}
              {currentQ.answerType === "textarea" && (
                <TextareaWithCounter
                  value={getStringAnswer(currentQ.id)}
                  onChange={v => setAnswer(currentQ.id, v)}
                  placeholder={currentQ.placeholder}
                />
              )}
              {currentQ.answerType === "mcq" && currentQ.options && (
                <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  <MCQInput
                    value={getStringAnswer(currentQ.id)}
                    onChange={v => setAnswer(currentQ.id, v)}
                    options={currentQ.options}
                  />
                  {getStringAnswer(currentQ.id) === "other" && (
                    <TextInput
                      value={getStringAnswer(`__${currentQ.id}_other`)}
                      onChange={v => setAnswer(`__${currentQ.id}_other`, v)}
                      placeholder={t("submit.otherPlaceholder")}
                    />
                  )}
                </div>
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
                </>
              )}
              {currentQ.answerType === "date" && (
                <CalendarDatePicker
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

          </div>
        </div>

        {stepError && (
          <p style={{
            width: "100%", maxWidth: 720, alignSelf: "center",
            margin: "0", padding: "0.6rem 1rem",
            background: "rgba(239,68,68,0.07)",
            border: "1px solid rgba(239,68,68,0.3)",
            borderRadius: "0.6rem",
            fontSize: "0.84rem", color: "#ef4444", fontWeight: 600,
            fontFamily: "'IBM Plex Sans Arabic', sans-serif",
            direction: dir, flexShrink: 0,
          }}
          role="alert">
            ⚠ {stepError}
          </p>
        )}

        {/* Hint strip — outside card, below it */}
        {(() => {
          const hp = PAL[(currentQ.num - 1) % PAL.length];
          return (
            <div style={{
              width: "100%", maxWidth: 720,
              flexShrink: 0,
              padding: "0.7rem 1rem",
              background: hp.bg,
              border: `1px solid ${hp.b}`,
              borderRadius: "0.75rem",
              display: "flex", alignItems: "flex-start", gap: "0.65rem",
            }}>
              <span style={{ fontSize: "0.82rem", color: hp.c, fontWeight: 700, flexShrink: 0 }}>💡</span>
              <div style={{ minWidth: 0 }}>
                <span style={{ fontSize: "0.75rem", fontWeight: 700, color: hp.c }}>
                  {currentQ.hint}
                  {" — "}
                </span>
                <span style={{ fontSize: "0.78rem", color: "var(--k-fg-muted)", lineHeight: 1.6 }}>
                  {currentQ.hintDetail}
                </span>
              </div>
            </div>
          );
        })()}

        {/* ── Navigation ── */}
        <div style={{
          display: "flex", alignItems: "center", gap: "0.75rem",
          width: "100%", maxWidth: 720, alignSelf: "center",
          justifyContent: "space-between", flexShrink: 0,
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
