# 📘 Full Page Insights — Student Initiative Department Platform (KFUPM)

> A complete, page-by-page reference for the Interactive Guidebook & Management Platform.
> For every page you'll find: **Objective**, **Scope**, **How it helps build the website**, and a **detailed feature list**.

---

## 🧭 How to Read This Document

The platform is a **bilingual (Arabic / English) full-stack web application** that manages the entire lifecycle of a student initiative — from public discovery, to application, to evaluation, to running an accepted initiative as a full project workspace, to admin oversight.

Pages fall into **six groups**:

1. **Public Pages** — open to everyone, no login.
2. **Authentication Pages** — sign in / sign up / admin login.
3. **Student (User) Area** — personal account & application management.
4. **Initiative Dashboard** — the project workspace for accepted initiatives (10 sections).
5. **Admin Dashboard** — staff oversight, evaluation, user & data management.
6. **Utility / Legacy** — not-found and deprecated redirects.

System-wide traits present on **every** page:
- **Bilingual** Arabic/English with automatic RTL/LTR layout flipping.
- **Dark / Light theme** toggle.
- **Premium motion design** — custom animated cursor, WebGL hero, scroll-story animations, splash intro, micro-interactions.
- **Fully responsive** — adapts to mobile with stacked layouts and burger menus.
- **Role-aware** — content and controls change based on the four user roles.

---

# 1️⃣ Public Pages

---

## 🏠 Home — `/`

**Objective**
Serve as the flagship landing page that introduces the Student Initiative Department, communicates its mission, and funnels visitors toward applying.

**Scope**
The full marketing/storytelling surface of the site — the first impression for students, faculty, and visitors. Covers identity, value proposition, process explanation, and statistics.

**How it helps build the website**
It is the front door and conversion engine. Every public journey starts here, and it sets the visual tone (brand, motion language, bilingual experience) that the rest of the platform inherits. It turns curiosity into applications.

**Features**
- Cinematic scroll-story experience with WebGL / ambient animated backgrounds.
- Animated splash/intro sequence on first load.
- Sections: About, Services, Steps (how to apply), and live Stats.
- Scroll-linked entrance animations (Framer Motion + GSAP).
- Custom animated cursor and "breathing"/scrambled-text micro-interactions.
- Primary calls-to-action driving users toward Apply / Submit.
- Full bilingual + theme support.

---

## 📖 Story — `/story`

**Objective**
Tell the deeper narrative of the department — its origin, vision, and the journey behind student initiatives.

**Scope**
An expanded storytelling page that complements Home with richer context and emotional framing.

**How it helps build the website**
Builds credibility and emotional buy-in. Where Home converts, Story persuades — giving applicants a reason to believe in and join the program.

**Features**
- Long-form narrative layout sharing the Home page's animation system.
- Scroll-driven storytelling sections.
- Bilingual content with RTL/LTR support.
- Consistent brand motion and theming.

---

## 📰 News — `/news`

**Objective**
Keep the community informed with announcements, updates, and highlights.

**Scope**
A news/announcement feed surface for the department.

**How it helps build the website**
Keeps the platform alive and current, giving returning visitors a reason to come back and signaling an active, engaged department.

**Features**
- List of news articles/announcements as cards.
- Category badges and publication dates.
- Bilingual article content.
- Responsive grid that stacks on mobile.

---

## 📜 Regulations — `/regulations`

**Objective**
Present the official rules and conditions governing student initiatives in a clear, navigable format.

**Scope**
A complete rulebook viewer: initiative characteristics, leadership conditions, team rules, speaker rules, marketing guidelines, and more.

**How it helps build the website**
Sets expectations and protects the program's integrity. Applicants must understand the rules before applying, reducing invalid submissions and disputes later.

**Features**
- Document viewer with a navigation sidebar to jump between sections.
- Stylized bullet and numbered lists for readability.
- Structured sections (characteristics, leadership, team, speakers, marketing, etc.).
- Fully bilingual with RTL/LTR formatting.

---

## 🚀 Apply — `/apply`  and  Apply Intro Slides — `/apply/intro-slides`

**Objective**
Onboard prospective applicants by explaining the application process before they start filling the form.

**Scope**
The entry point to the application funnel, including a guided intro-slides experience that walks users through requirements.

**How it helps build the website**
Reduces friction and abandonment in the application process. By preparing applicants first, the actual submission form gets higher-quality, more complete entries.

**Features**
- Introductory overview of the application process.
- Guided intro-slides sequence explaining requirements step by step.
- Clear handoff into the Submit form.
- Bilingual + animated transitions.

---

# 2️⃣ Authentication Pages

---

## 🔐 Sign In — `/sign-in` and `/sign-in-up`

**Objective**
Let returning students securely access their accounts.

**Scope**
Standard student login surface (both routes resolve to the same sign-in/up experience).

**How it helps build the website**
Gates the personalized parts of the platform (dashboards, applications) and ties activity to a verified identity.

**Features**
- Email + password login.
- Password visibility toggle.
- Inline error handling.
- `returnTo` redirect — sends users back to where they were headed after login.
- Bilingual + theme aware.

---

## 🆕 Sign Up — `/sign-up`

**Objective**
Register new students and capture the KFUPM-specific information needed for initiatives.

**Scope**
The student registration form.

**How it helps build the website**
Grows the user base and ensures every applicant has a complete, validated profile from the start.

**Features**
- Captures Arabic + English names, email, phone, gender.
- KFUPM academic fields: Student ID, major, graduation year, term hours (261/262).
- Validation for Arabic and Latin name formats.
- Live duplicate checks for email, phone, and Student ID.
- Password creation with secure hashing on the server.
- Bilingual form with localized validation messages.

---

## 🛡️ Admin Login — `/admin`

**Objective**
Provide a separate, secure entry point for staff (evaluators, admins, super admins).

**Scope**
Dedicated staff authentication, isolated from the student login flow.

**How it helps build the website**
Keeps administrative access distinct and secure, and routes each staff member to the right tools based on their role.

**Features**
- Email + password login for evaluator-and-above roles.
- Role-based redirect after login.
- Separate admin session token from student sessions.
- Bilingual + theme support.

---

# 3️⃣ Student (User) Area
*(All routes below require login — protected by `UserRoute`.)*

---

## 👤 User Dashboard — `/user`

**Objective**
Give each student a personal home base for their initiatives and account.

**Scope**
The student's command center after login.

**How it helps build the website**
Centralizes the student experience — one place to see status, jump into work, and manage their account. It's the bridge between applying and managing an accepted initiative.

**Features**
- Profile summary card.
- "My Initiatives" — both owned and shared initiatives.
- Quick links to profile and initiative status.
- Triggers the initiative dashboard setup once an initiative is accepted.
- Bilingual + responsive.

---

## ⚙️ User Profile — `/user/profile`

**Objective**
Let students view and maintain their personal information.

**Scope**
Personal account settings and details.

**How it helps build the website**
Keeps user data accurate and current, which feeds into initiatives, team assignments, and communications.

**Features**
- View and edit personal details.
- Avatar upload (PNG/JPEG only, validated) via secure object storage.
- Bilingual fields with RTL/LTR support.

---

## 📋 User Initiative — `/user/initiative`

**Objective**
Let a student track the status of their submitted initiative application.

**Scope**
Status tracking for the user's primary initiative.

**How it helps build the website**
Provides transparency and reduces "where's my application?" anxiety, keeping applicants engaged through the review process.

**Features**
- Displays current application status (Proposed → Under Review → Accepted/Rejected).
- Links into editing (while still editable) or the dashboard (once accepted).
- Bilingual status labels.

---

## ✍️ Submit Application — `/submit`

**Objective**
Capture a complete, structured initiative proposal from the student.

**Scope**
The core 13-question multi-step application form.

**How it helps build the website**
This is the heart of the intake pipeline — it generates the initiatives that the entire platform exists to manage and evaluate.

**Features**
- 13-question multi-step form.
- Draft auto-save so progress is never lost.
- 250-word limits per answer with live word count.
- File uploads for supporting documents.
- Custom calendar date picker.
- Validation before submission.
- Bilingual form with localized errors.

---

## 📝 Submit / Edit — `/submit/edit`

**Objective**
Allow students to revise a draft or a submitted-but-not-yet-reviewed application.

**Scope**
The editing counterpart to the Submit form.

**How it helps build the website**
Improves submission quality by letting students correct and refine before review, without creating duplicate entries.

**Features**
- Loads an existing draft or submission for editing.
- Editing allowed only while status is "Proposed" (مقترحة).
- Same validation, word limits, and uploads as the Submit form.
- Bilingual.

---

# 4️⃣ Initiative Dashboard — `/dashboard/:slug`
*The project workspace created when an initiative is accepted.*

**Objective (overall)**
Turn an accepted initiative into a fully managed project with planning, finance, team, communication, and oversight in one place.

**Scope (overall)**
A tabbed single-page workspace with role-aware sections (admin / leader / member). First-time use launches a **setup wizard** (choose initiative type + active tracks such as Logistics, Finance, etc.).

**How it helps build the website**
This is what elevates the platform from a submission portal into a genuine **management system**. It's the long-term home where initiatives actually get executed and supervised.

**Navigation (tabs):** Overview · Timeline · Tracks · Finance · Team · Logs · Chat · Resources · Deliverables *(leader/admin)* · Admin Section *(admin only)*

---

## 📊 Overview *(section)*

**Objective** — Give an at-a-glance health check of the initiative.
**Scope** — Summary hub for identity, progress, finance, and timeline.
**How it helps** — Orients every team member instantly and surfaces what needs attention.

**Features**
- Initiative identity: name, type (Conference, Forum, etc.), status, lifecycle stage (Before / During / After event).
- Active tracks summary.
- Finance summary (budget vs. spent).
- Timeline snapshot (upcoming / overdue tasks).
- Contextual notes (general, finance, track-specific) — add/edit/delete.
- Priority Alerts (Info / Warning / Critical) managed by leaders/admins.

---

## 📅 Timeline *(section)*

**Objective** — Plan and track the initiative's schedule.
**Scope** — Vertical Gantt-style view of phases and their tasks.
**How it helps** — Keeps execution on track with clear ownership and deadlines.

**Features**
- Phases (ordered stages) containing tasks.
- Tasks show status (Pending / In-Progress / Done), assignee, due date.
- Expand/collapse phases; view task details, attachments, links, notes.
- Leaders/Admins: add, rename, reorder, delete phases; create, assign, delete tasks.
- Members: update task status/notes only.

---

## 🧩 Tracks *(section)*

**Objective** — Organize work into functional areas.
**Scope** — Workstreams like Marketing, Operations, Tech, Logistics, Finance.
**How it helps** — Divides a large initiative into manageable, ownable areas.

**Features**
- Grid of active tracks with progress bars (from task completion).
- Track purpose, suggested internal teams, assigned leads.
- Track-specific task lists.
- Leaders/Admins assign or change track leads via email lookup.

---

## 💰 Finance *(section — the most developed)*

**Objective** — Track every expense with full payment compliance.
**Scope** — Budget tracking, expense logging, approval workflow, and payment proof — in member and admin modes.
**How it helps** — Provides auditable, university-compliant financial control, the platform's strongest capability.

**Features**
- Stats: total budget, approved items, actual spent, remaining funds.
- Filterable expense table (by category, payment type, status).
- Single **Cost** field with auto-calculated **Total** (qty × cost).
- **Saudi Riyal (﷼)** currency formatting throughout.
- Three payment types with conditional required fields:
  - **University** → IBAN + recipient name + authorization upload.
  - **Custody** → responsible person + custody slip.
  - **Direct** → responsible person + original invoice.
- Paid status with "Paid From" source selector.
- Bilingual warning banner (keep digital + physical invoice copies).
- File uploads for receipts/invoices via secure object storage.
- Admin-gated: budget distribution per category, expense approve/reject (rejection needs a reason), funding source definitions, official budget items.
- Two-way **Airtable** mirror for external admin visibility.

---

## 👥 Team *(section)*

**Objective** — Define and visualize the initiative's organizational structure.
**Scope** — A 3-layer org chart (Leadership → Leads → Members).
**How it helps** — Clarifies who's responsible for what and reporting lines.

**Features**
- Org-chart tree with three layers.
- Parent-child reporting relationships.
- Assign users to positions via email lookup (leaders/admins).
- Export the team list to CSV.

---

## 📜 Logs *(section)*

**Objective** — Provide a complete audit trail of dashboard activity.
**Scope** — Timestamped feed of all actions.
**How it helps** — Ensures accountability and traceability across the team.

**Features**
- Feed of actions (task created, finance approved, etc.) with actor name/email.
- Tabs: Global, Track, Personal, Admin/Audit.
- Admin/Audit tab tracks administrative changes (status, lock toggles).

---

## 💬 Chat *(section)*

**Objective** — Keep team communication inside the workspace.
**Scope** — A messaging widget scoped to the initiative.
**How it helps** — Keeps discussion attached to the project context instead of scattered across external apps.

**Features**
- Team messages with sender identity and role.
- Attachment support.
- Date-grouped conversation.

---

## 📚 Resources *(section)*

**Objective** — Centralize shared documents and assets.
**Scope** — A document/link library for the team.
**How it helps** — Gives the team one trusted place for templates, files, and references.

**Features**
- Shared resources with title, description, category.
- Links or uploaded file references.
- Optional association to type/track.

---

## 📦 Deliverables *(section — leader/admin only)*

**Objective** — Manage mandatory university requirements for the initiative.
**Scope** — Admin-defined requirements and the team's submissions against them.
**How it helps** — Ensures initiatives meet official obligations (e.g., post-event reports) on time.

**Features**
- Admins define deliverables (title AR/EN, description, output type, deadline, event stage, template URL).
- Teams submit files, links, or text against each deliverable.
- Review workflow with status and review notes.
- One submission per deliverable per initiative.

---

## 🛡️ Admin Section *(section — admin only)*

**Objective** — Give staff full control and oversight of a specific initiative.
**Scope** — Mission control consolidating all admin actions for the initiative.
**How it helps** — Lets supervisors steer an initiative without touching raw data.

**Features**
- Status management (Accepted / Under Review / Rejected).
- Editing lock toggle (freezes leader edits).
- Mark as reviewed.
- Lifecycle control (Before / During / After event).
- Finance approve/reject and official budget items.
- Deliverables creation/management.
- Private supervision notes (hidden from members).
- Audit log viewer.

---

## 🖼️ Finance Attachment Viewer — `/dashboard/:slug/finance/attachment/:entryId`

**Objective** — Securely view a finance entry's attached document.
**Scope** — A dedicated viewer page for invoices, authorization letters, and receipts.
**How it helps** — Lets admins and members quickly inspect payment proof without insecure direct file links.

**Features**
- Routes file access through secure `/api/storage/...` URLs.
- Detects content type and renders accordingly: images inline, PDFs in an iframe, other files as a download link.
- Access-controlled to the initiative.

---

# 5️⃣ Admin Dashboard — `/admin/dashboard`
*Staff-only management interface.*

---

## 🗂️ Admin Dashboard (Overview) — `/admin/dashboard`

**Objective** — Give staff a high-level view of the whole program.
**Scope** — Top-level analytics and navigation hub for all admin tools.
**How it helps** — Turns scattered data into actionable insight for decision-makers.

**Features**
- Stats dashboard with charts (bar/pie) for submission trends and user growth.
- Navigation into submissions, users, initiatives, and databases.
- Role-aware tool visibility.

---

## 📥 Submissions — `/admin/dashboard/submit`  and  Submit Form — `/admin/dashboard/submit-form`

**Objective** — Review incoming applications and (optionally) create entries directly.
**Scope** — The intake review queue and an admin-side submission form.
**How it helps** — Lets staff triage and process applications efficiently.

**Features**
- View and manage submitted applications.
- Admin-side submission entry.
- Bilingual.

---

## 👥 Users — `/admin/dashboard/users`

**Objective** — Manage all platform accounts and roles.
**Scope** — Full user administration.
**How it helps** — Controls who can do what across the platform.

**Features**
- List all registered users.
- Assign roles (User, Evaluator, Admin, Super Admin).
- Edit or delete accounts.

---

## 📑 Initiatives Listing — `/admin/dashboard/initiatives`

**Objective** — Review, filter, evaluate, and decide on all initiatives.
**Scope** — The master table of every submission with evaluation tooling.
**How it helps** — Drives the core evaluation-to-acceptance pipeline.

**Features**
- Table of all submissions with status filters (Proposed, Under Review, Accepted, Rejected).
- Scoring/evaluation view (evaluators see their own scores; admins see all).
- Status changes (accept/reject) — accepting creates a dashboard; rejecting cascade-deletes related data.
- Excel export.

---

## 🗄️ Databases — `/admin/dashboard/databases`

**Objective** — Provide low-level, direct access to platform data.
**Scope** — A raw CRUD interface over any database table.
**How it helps** — Gives super admins a safety valve for fixes and inspection — with full auditing.

**Features**
- View and edit any database table.
- Search, filter, sort.
- Foreign-key dependency checks.
- Every change recorded in the admin audit log.

---

# 6️⃣ Utility / Legacy Pages

---

## ❓ Not Found — `*` (and deprecated routes)

**Objective** — Gracefully handle unknown or retired URLs.
**Scope** — Catch-all 404 plus deprecated routes (`/guidebook`, `/budget-setup`, `/sections`) that now resolve here.
**How it helps** — Keeps navigation clean and avoids broken pages as the platform evolves.

**Features**
- Friendly bilingual not-found page.
- Deprecated routes safely redirected/handled.

---

## ↪️ Initiative Leader — `/initiative-leader` *(legacy redirect)*

**Objective** — Preserve an old link without breaking it.
**Scope** — A legacy route that now immediately redirects to Home.
**How it helps** — Maintains backward compatibility for any old bookmarks/links.

**Features**
- Automatic redirect to `/` on load. *(No standalone content — kept only for compatibility.)*

---

# 🔗 How It All Connects

```
Public discovery (Home, Story, News, Regulations)
        │
        ▼
   Apply → Submit application
        │
        ▼
   Evaluation (Admin · Evaluators score)
        │
        ├── Rejected → data cleaned up
        │
        ▼
   Accepted → Initiative Dashboard (Overview, Timeline, Tracks,
              Finance, Team, Logs, Chat, Resources, Deliverables)
        │
        ▼
   Admin oversight (status, finance approval, deliverables,
                    audit logs, Airtable mirror, raw DB access)
```

The result is a single platform that carries an initiative from **idea → application → evaluation → execution → oversight**, with finance compliance and bilingual experience as standout strengths.
