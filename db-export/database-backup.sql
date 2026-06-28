--
-- PostgreSQL database dump
--

\restrict mMwB0wQRON5RwwhLLmfzD6jw5g16ZWKEBYBqrepzHNWdsh3sO2vthTTfu8enXP1

-- Dumped from database version 16.10
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin_audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.admin_audit_logs (
    id integer NOT NULL,
    actor_admin_id integer,
    actor_email text DEFAULT ''::text NOT NULL,
    actor_role text DEFAULT ''::text NOT NULL,
    table_name text NOT NULL,
    row_id text DEFAULT ''::text NOT NULL,
    action text NOT NULL,
    changes jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: admin_audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.admin_audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: admin_audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.admin_audit_logs_id_seq OWNED BY public.admin_audit_logs.id;


--
-- Name: evaluations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.evaluations (
    id integer NOT NULL,
    initiative_id integer NOT NULL,
    evaluator_id integer NOT NULL,
    question_key text NOT NULL,
    score integer NOT NULL,
    comment text DEFAULT ''::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: evaluations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.evaluations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: evaluations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.evaluations_id_seq OWNED BY public.evaluations.id;


--
-- Name: initiative_alerts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_alerts (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    message text NOT NULL,
    message_en text DEFAULT ''::text NOT NULL,
    severity text DEFAULT 'info'::text NOT NULL,
    scope_type text DEFAULT 'general'::text NOT NULL,
    scope_key text,
    created_by_user_id integer,
    resolved_at timestamp without time zone,
    resolved_by_user_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_alerts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_alerts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_alerts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_alerts_id_seq OWNED BY public.initiative_alerts.id;


--
-- Name: initiative_budget_distributions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_budget_distributions (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    category text NOT NULL,
    amount text DEFAULT '0'::text NOT NULL,
    note text,
    set_by_admin_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_budget_distributions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_budget_distributions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_budget_distributions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_budget_distributions_id_seq OWNED BY public.initiative_budget_distributions.id;


--
-- Name: initiative_budget_sources; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_budget_sources (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    source_type text DEFAULT 'other'::text NOT NULL,
    source_name text DEFAULT ''::text NOT NULL,
    amount text DEFAULT '0'::text NOT NULL,
    added_by_admin_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    approval_status text DEFAULT 'pending'::text NOT NULL,
    rejection_reason text,
    category_distributions text
);


--
-- Name: initiative_budget_sources_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_budget_sources_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_budget_sources_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_budget_sources_id_seq OWNED BY public.initiative_budget_sources.id;


--
-- Name: initiative_chat_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_chat_messages (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    sender_id integer,
    sender_role text DEFAULT 'member'::text NOT NULL,
    text text NOT NULL,
    attachments text DEFAULT '[]'::text NOT NULL,
    chat_date date NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_chat_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_chat_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_chat_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_chat_messages_id_seq OWNED BY public.initiative_chat_messages.id;


--
-- Name: initiative_dashboards; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_dashboards (
    id integer NOT NULL,
    initiative_id integer NOT NULL,
    slug text NOT NULL,
    type text DEFAULT ''::text NOT NULL,
    tracks text DEFAULT '[]'::text NOT NULL,
    setup_complete boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    admin_notes text DEFAULT ''::text NOT NULL,
    editing_locked boolean DEFAULT false NOT NULL,
    reviewed_at text,
    reviewed_by_admin_id integer,
    admin_rejected boolean DEFAULT false NOT NULL,
    admin_rejection_reason text,
    event_lifecycle text DEFAULT 'before_event'::text NOT NULL,
    finance_sheet_url text
);


--
-- Name: initiative_dashboards_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_dashboards_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_dashboards_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_dashboards_id_seq OWNED BY public.initiative_dashboards.id;


--
-- Name: initiative_deliverable_submissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_deliverable_submissions (
    id integer NOT NULL,
    deliverable_id integer NOT NULL,
    dashboard_id integer NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    submitted_text text,
    submitted_file_url text,
    submitted_link_url text,
    submitted_note text,
    review_note text,
    submitted_at timestamp without time zone,
    reviewed_at timestamp without time zone,
    reviewed_by_admin_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_deliverable_submissions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_deliverable_submissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_deliverable_submissions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_deliverable_submissions_id_seq OWNED BY public.initiative_deliverable_submissions.id;


--
-- Name: initiative_deliverables; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_deliverables (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    title_ar text NOT NULL,
    title_en text DEFAULT ''::text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    output_type text DEFAULT 'file'::text NOT NULL,
    deadline text,
    event_stage text DEFAULT 'before_event'::text NOT NULL,
    template_url text,
    "order" integer DEFAULT 0 NOT NULL,
    created_by_admin_id integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_deliverables_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_deliverables_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_deliverables_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_deliverables_id_seq OWNED BY public.initiative_deliverables.id;


--
-- Name: initiative_drafts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_drafts (
    id integer NOT NULL,
    user_id integer NOT NULL,
    answers text DEFAULT '{}'::text NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_drafts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_drafts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_drafts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_drafts_id_seq OWNED BY public.initiative_drafts.id;


--
-- Name: initiative_finance_entries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_finance_entries (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    item_name text NOT NULL,
    category text DEFAULT ''::text NOT NULL,
    quantity text DEFAULT '1'::text NOT NULL,
    estimated_cost text DEFAULT '0'::text NOT NULL,
    actual_cost text,
    payment_type text DEFAULT 'direct'::text NOT NULL,
    paid boolean DEFAULT false NOT NULL,
    paid_by text,
    transfer_status text,
    transfer_date text,
    proof_url text,
    approval_status text DEFAULT 'pending'::text NOT NULL,
    rejection_reason text,
    created_by_user_id integer,
    phase_id integer,
    is_placeholder boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    cost text DEFAULT '0'::text NOT NULL,
    total text DEFAULT '0'::text NOT NULL,
    payment_status text DEFAULT 'not_paid'::text NOT NULL,
    paid_from text,
    iban text,
    recipient_name text,
    responsible_person text,
    attachment_url text,
    updated_by_user_id integer,
    airtable_record_id text
);


--
-- Name: initiative_finance_entries_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_finance_entries_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_finance_entries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_finance_entries_id_seq OWNED BY public.initiative_finance_entries.id;


--
-- Name: initiative_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_logs (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    actor_user_id integer,
    action text NOT NULL,
    detail text DEFAULT ''::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    category text DEFAULT 'global'::text NOT NULL
);


--
-- Name: initiative_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_logs_id_seq OWNED BY public.initiative_logs.id;


--
-- Name: initiative_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_members (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    user_id integer NOT NULL,
    role text DEFAULT 'member'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_members_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_members_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_members_id_seq OWNED BY public.initiative_members.id;


--
-- Name: initiative_notes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_notes (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    author_id integer,
    content text NOT NULL,
    context text DEFAULT 'general'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_notes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_notes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_notes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_notes_id_seq OWNED BY public.initiative_notes.id;


--
-- Name: initiative_phases; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_phases (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    name text NOT NULL,
    name_en text DEFAULT ''::text NOT NULL,
    start_date text DEFAULT ''::text NOT NULL,
    end_date text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'upcoming'::text NOT NULL,
    track_key text,
    "order" integer DEFAULT 0 NOT NULL,
    is_placeholder boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    description text DEFAULT ''::text NOT NULL
);


--
-- Name: initiative_phases_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_phases_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_phases_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_phases_id_seq OWNED BY public.initiative_phases.id;


--
-- Name: initiative_resources; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_resources (
    id integer NOT NULL,
    dashboard_id integer,
    title text NOT NULL,
    title_en text DEFAULT ''::text NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    category text DEFAULT 'general'::text NOT NULL,
    related_type text,
    related_track text,
    url text,
    file_ref text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_resources_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_resources_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_resources_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_resources_id_seq OWNED BY public.initiative_resources.id;


--
-- Name: initiative_tasks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_tasks (
    id integer NOT NULL,
    phase_id integer NOT NULL,
    dashboard_id integer NOT NULL,
    title text NOT NULL,
    title_en text DEFAULT ''::text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    assignee_name text,
    track_key text,
    due_date text,
    finance_entry_id integer,
    is_placeholder boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    description text DEFAULT ''::text NOT NULL,
    assigned_user_id integer,
    input_file_urls text DEFAULT '[]'::text NOT NULL,
    input_link_urls text DEFAULT '[]'::text NOT NULL,
    output_description text DEFAULT ''::text NOT NULL,
    output_file_urls text DEFAULT '[]'::text NOT NULL,
    output_link_urls text DEFAULT '[]'::text NOT NULL,
    notes text DEFAULT ''::text NOT NULL
);


--
-- Name: initiative_tasks_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_tasks_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_tasks_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_tasks_id_seq OWNED BY public.initiative_tasks.id;


--
-- Name: initiative_team_positions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiative_team_positions (
    id integer NOT NULL,
    dashboard_id integer NOT NULL,
    parent_id integer,
    title text NOT NULL,
    title_en text DEFAULT ''::text NOT NULL,
    track_key text,
    assigned_user_id integer,
    assigned_name_override text,
    layer integer DEFAULT 1 NOT NULL,
    "order" integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: initiative_team_positions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiative_team_positions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiative_team_positions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiative_team_positions_id_seq OWNED BY public.initiative_team_positions.id;


--
-- Name: initiatives; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.initiatives (
    id integer NOT NULL,
    name text NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    status text DEFAULT 'مقترحة'::text NOT NULL,
    audience text DEFAULT ''::text NOT NULL,
    budget text DEFAULT ''::text NOT NULL,
    team_size text DEFAULT ''::text NOT NULL,
    submitter_name text DEFAULT ''::text NOT NULL,
    submitter_phone text DEFAULT ''::text NOT NULL,
    submitter_student_id text DEFAULT ''::text NOT NULL,
    answers text DEFAULT '{}'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    user_id integer,
    file_url text
);


--
-- Name: initiatives_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.initiatives_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: initiatives_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.initiatives_id_seq OWNED BY public.initiatives.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    first_name text DEFAULT ''::text NOT NULL,
    last_name text DEFAULT ''::text NOT NULL,
    email text NOT NULL,
    phone text DEFAULT ''::text NOT NULL,
    "position" text,
    password text,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    student_id text,
    role text,
    gender text,
    avatar_url text,
    graduation_year text,
    major text,
    hours_term_261 text,
    hours_term_262 text,
    first_name_en text DEFAULT ''::text NOT NULL,
    last_name_en text DEFAULT ''::text NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: admin_audit_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_audit_logs ALTER COLUMN id SET DEFAULT nextval('public.admin_audit_logs_id_seq'::regclass);


--
-- Name: evaluations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evaluations ALTER COLUMN id SET DEFAULT nextval('public.evaluations_id_seq'::regclass);


--
-- Name: initiative_alerts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_alerts ALTER COLUMN id SET DEFAULT nextval('public.initiative_alerts_id_seq'::regclass);


--
-- Name: initiative_budget_distributions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_distributions ALTER COLUMN id SET DEFAULT nextval('public.initiative_budget_distributions_id_seq'::regclass);


--
-- Name: initiative_budget_sources id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_sources ALTER COLUMN id SET DEFAULT nextval('public.initiative_budget_sources_id_seq'::regclass);


--
-- Name: initiative_chat_messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_chat_messages ALTER COLUMN id SET DEFAULT nextval('public.initiative_chat_messages_id_seq'::regclass);


--
-- Name: initiative_dashboards id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_dashboards ALTER COLUMN id SET DEFAULT nextval('public.initiative_dashboards_id_seq'::regclass);


--
-- Name: initiative_deliverable_submissions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverable_submissions ALTER COLUMN id SET DEFAULT nextval('public.initiative_deliverable_submissions_id_seq'::regclass);


--
-- Name: initiative_deliverables id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverables ALTER COLUMN id SET DEFAULT nextval('public.initiative_deliverables_id_seq'::regclass);


--
-- Name: initiative_drafts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_drafts ALTER COLUMN id SET DEFAULT nextval('public.initiative_drafts_id_seq'::regclass);


--
-- Name: initiative_finance_entries id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_finance_entries ALTER COLUMN id SET DEFAULT nextval('public.initiative_finance_entries_id_seq'::regclass);


--
-- Name: initiative_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_logs ALTER COLUMN id SET DEFAULT nextval('public.initiative_logs_id_seq'::regclass);


--
-- Name: initiative_members id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_members ALTER COLUMN id SET DEFAULT nextval('public.initiative_members_id_seq'::regclass);


--
-- Name: initiative_notes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_notes ALTER COLUMN id SET DEFAULT nextval('public.initiative_notes_id_seq'::regclass);


--
-- Name: initiative_phases id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_phases ALTER COLUMN id SET DEFAULT nextval('public.initiative_phases_id_seq'::regclass);


--
-- Name: initiative_resources id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_resources ALTER COLUMN id SET DEFAULT nextval('public.initiative_resources_id_seq'::regclass);


--
-- Name: initiative_tasks id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_tasks ALTER COLUMN id SET DEFAULT nextval('public.initiative_tasks_id_seq'::regclass);


--
-- Name: initiative_team_positions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_team_positions ALTER COLUMN id SET DEFAULT nextval('public.initiative_team_positions_id_seq'::regclass);


--
-- Name: initiatives id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiatives ALTER COLUMN id SET DEFAULT nextval('public.initiatives_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: admin_audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.admin_audit_logs (id, actor_admin_id, actor_email, actor_role, table_name, row_id, action, changes, created_at) FROM stdin;
1	5	admin@kfupm.edu.sa	admin	users	18	update	{"firstName": {"to": "Super Test Updated", "from": "Super"}}	2026-05-02 17:54:46.049545
5	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن_e2e", "from": "أدمن"}}	2026-05-02 18:30:39.348708
6	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن_e2e", "from": "أدمن"}}	2026-05-02 18:46:30.462379
7	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن", "from": "أدمن_e2e"}}	2026-05-02 18:46:30.519263
8	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن_e2e", "from": "أدمن"}}	2026-05-02 18:52:49.468541
9	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن", "from": "أدمن_e2e"}}	2026-05-02 18:52:49.531737
10	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن_e2e", "from": "أدمن"}}	2026-05-02 18:59:47.636696
11	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن", "from": "أدمن_e2e"}}	2026-05-02 18:59:48.121478
12	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن_e2e", "from": "أدمن"}}	2026-05-02 19:05:22.927956
13	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن", "from": "أدمن_e2e"}}	2026-05-02 19:05:23.028096
14	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن_e2e", "from": "أدمن"}}	2026-05-02 19:10:53.349887
15	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن", "from": "أدمن_e2e"}}	2026-05-02 19:10:53.576387
16	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن_e2e", "from": "أدمن"}}	2026-05-02 19:14:51.449284
17	5	admin@kfupm.edu.sa	admin	users	5	update	{"firstName": {"to": "أدمن", "from": "أدمن_e2e"}}	2026-05-02 19:14:51.555956
\.


--
-- Data for Name: evaluations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.evaluations (id, initiative_id, evaluator_id, question_key, score, comment, created_at) FROM stdin;
11	27	23	q_innovation	7	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.059553
12	27	23	q_impact	7	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.074698
13	27	23	q_feasibility	9	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.081585
14	27	23	q_team	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.118914
15	27	23	q_budget	9	مقبول ويحتاج متابعة	2026-05-19 15:52:59.131172
16	27	22	q_innovation	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.147398
17	27	22	q_impact	5	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.154383
18	27	22	q_feasibility	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.159862
19	27	22	q_team	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.165744
20	27	22	q_budget	6	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.192054
21	27	6	q_innovation	6	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.199686
22	27	6	q_impact	5	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.224692
23	27	6	q_feasibility	7	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.230552
24	27	6	q_team	8	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.240113
25	27	6	q_budget	9	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.243755
26	28	22	q_innovation	8	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.257918
27	28	22	q_impact	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.261443
28	28	22	q_feasibility	8	مبادرة قوية ومدروسة	2026-05-19 15:52:59.27306
29	28	22	q_team	7	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.277937
30	28	22	q_budget	9	مبادرة قوية ومدروسة	2026-05-19 15:52:59.283032
31	28	6	q_innovation	7	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.287871
32	28	6	q_impact	5	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.297962
33	28	6	q_feasibility	6	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.310076
34	28	6	q_team	5	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.318161
35	28	6	q_budget	9	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.325052
36	28	23	q_innovation	8	مقبول ويحتاج متابعة	2026-05-19 15:52:59.330967
37	28	23	q_impact	9	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.337615
38	28	23	q_feasibility	5	مقبول ويحتاج متابعة	2026-05-19 15:52:59.343862
39	28	23	q_team	6	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.350716
40	28	23	q_budget	8	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.354149
41	29	22	q_innovation	9	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.360679
42	29	22	q_impact	5	مبادرة قوية ومدروسة	2026-05-19 15:52:59.376003
43	29	22	q_feasibility	7	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.382614
44	29	22	q_team	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.386146
45	29	22	q_budget	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.391426
46	29	6	q_innovation	6	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.396612
47	29	6	q_impact	5	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.402569
48	29	6	q_feasibility	9	مقبول ويحتاج متابعة	2026-05-19 15:52:59.40678
49	29	6	q_team	8	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.415204
50	29	6	q_budget	8	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.419969
51	30	23	q_innovation	8	مبادرة قوية ومدروسة	2026-05-19 15:52:59.424717
52	30	23	q_impact	6	مقبول ويحتاج متابعة	2026-05-19 15:52:59.427904
53	30	23	q_feasibility	8	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.431676
54	30	23	q_team	9	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.434727
55	30	23	q_budget	7	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.43797
56	31	6	q_innovation	7	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.441453
57	31	6	q_impact	6	مقبول ويحتاج متابعة	2026-05-19 15:52:59.451733
58	31	6	q_feasibility	6	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.455996
59	31	6	q_team	7	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.459164
60	31	6	q_budget	6	مقبول ويحتاج متابعة	2026-05-19 15:52:59.462151
61	31	22	q_innovation	9	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.471046
62	31	22	q_impact	8	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.479947
63	31	22	q_feasibility	5	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.502325
64	31	22	q_team	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.509346
65	31	22	q_budget	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.515242
66	32	23	q_innovation	9	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.53077
67	32	23	q_impact	7	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.537679
68	32	23	q_feasibility	7	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.5416
69	32	23	q_team	8	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.546003
70	32	23	q_budget	9	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.549698
71	32	22	q_innovation	8	مبادرة قوية ومدروسة	2026-05-19 15:52:59.555316
72	32	22	q_impact	8	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.558815
73	32	22	q_feasibility	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.571843
74	32	22	q_team	5	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.575216
75	32	22	q_budget	9	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.578463
76	33	22	q_innovation	5	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.582586
77	33	22	q_impact	7	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.588545
78	33	22	q_feasibility	8	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.591697
79	33	22	q_team	9	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.596326
80	33	22	q_budget	6	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.600244
81	33	6	q_innovation	5	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.606828
82	33	6	q_impact	8	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.612936
83	33	6	q_feasibility	5	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.619863
84	33	6	q_team	9	مقبول ويحتاج متابعة	2026-05-19 15:52:59.623526
85	33	6	q_budget	5	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.628784
86	34	23	q_innovation	5	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.632729
87	34	23	q_impact	5	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.636583
88	34	23	q_feasibility	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.64422
89	34	23	q_team	9	مبادرة قوية ومدروسة	2026-05-19 15:52:59.648108
90	34	23	q_budget	8	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.651226
91	34	22	q_innovation	6	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.655781
92	34	22	q_impact	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.658783
93	34	22	q_feasibility	9	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.663001
94	34	22	q_team	5	مقبول ويحتاج متابعة	2026-05-19 15:52:59.666964
95	34	22	q_budget	9	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.670532
96	35	6	q_innovation	7	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.673337
97	35	6	q_impact	5	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.676613
98	35	6	q_feasibility	8	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.683373
99	35	6	q_team	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.687416
100	35	6	q_budget	5	مبادرة قوية ومدروسة	2026-05-19 15:52:59.69235
101	35	22	q_innovation	8	مبادرة قوية ومدروسة	2026-05-19 15:52:59.696697
102	35	22	q_impact	7	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.69979
103	35	22	q_feasibility	9	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.704596
104	35	22	q_team	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.709107
105	35	22	q_budget	7	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.716038
106	36	22	q_innovation	9	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.725096
107	36	22	q_impact	6	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.733369
108	36	22	q_feasibility	6	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.737875
109	36	22	q_team	5	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.742166
110	36	22	q_budget	8	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.746007
111	36	23	q_innovation	9	مبادرة قوية ومدروسة	2026-05-19 15:52:59.751206
112	36	23	q_impact	8	مبادرة قوية ومدروسة	2026-05-19 15:52:59.754357
113	36	23	q_feasibility	7	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.75879
114	36	23	q_team	5	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.762209
115	36	23	q_budget	6	مبادرة قوية ومدروسة	2026-05-19 15:52:59.766805
116	36	6	q_innovation	6	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.771184
117	36	6	q_impact	9	مقبول ويحتاج متابعة	2026-05-19 15:52:59.773955
118	36	6	q_feasibility	7	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.776952
119	36	6	q_team	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.780528
120	36	6	q_budget	5	مقبول ويحتاج متابعة	2026-05-19 15:52:59.784377
121	37	22	q_innovation	9	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.788985
122	37	22	q_impact	6	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.796075
123	37	22	q_feasibility	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.799285
124	37	22	q_team	7	مقبول ويحتاج متابعة	2026-05-19 15:52:59.804232
125	37	22	q_budget	8	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.809284
126	37	6	q_innovation	6	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.813759
127	37	6	q_impact	5	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.816902
128	37	6	q_feasibility	5	مبادرة قوية ومدروسة	2026-05-19 15:52:59.821216
129	37	6	q_team	6	مقبول ويحتاج متابعة	2026-05-19 15:52:59.82937
130	37	6	q_budget	7	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.834916
131	37	23	q_innovation	7	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.848215
132	37	23	q_impact	9	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.853134
133	37	23	q_feasibility	6	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.856315
134	37	23	q_team	8	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.859792
135	37	23	q_budget	9	مبادرة قوية ومدروسة	2026-05-19 15:52:59.864637
136	38	23	q_innovation	7	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.871463
137	38	23	q_impact	7	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.875235
138	38	23	q_feasibility	5	مبادرة قوية ومدروسة	2026-05-19 15:52:59.87845
139	38	23	q_team	7	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.881723
140	38	23	q_budget	7	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.88573
141	38	6	q_innovation	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.889226
142	38	6	q_impact	8	جيد جداً مع بعض التحفظات	2026-05-19 15:52:59.894973
143	38	6	q_feasibility	5	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.901553
144	38	6	q_team	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.909816
145	38	6	q_budget	7	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.914242
146	39	6	q_innovation	6	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.918038
147	39	6	q_impact	7	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.921924
148	39	6	q_feasibility	5	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.92662
149	39	6	q_team	8	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.930053
150	39	6	q_budget	8	مبادرة قوية ومدروسة	2026-05-19 15:52:59.932811
151	39	22	q_innovation	7	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.936291
152	39	22	q_impact	5	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:52:59.942384
153	39	22	q_feasibility	5	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:52:59.947367
154	39	22	q_team	9	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.950896
155	39	22	q_budget	7	مبادرة قوية ومدروسة	2026-05-19 15:52:59.954236
156	39	23	q_innovation	8	مقبول ويحتاج متابعة	2026-05-19 15:52:59.958392
157	39	23	q_impact	5	تنفيذ ممتاز وواضح	2026-05-19 15:52:59.961947
158	39	23	q_feasibility	5	يمكن تطوير الفكرة أكثر	2026-05-19 15:52:59.965313
159	39	23	q_team	8	أتمنى مزيداً من التوضيح	2026-05-19 15:52:59.968673
160	39	23	q_budget	5	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:53:00.034564
161	40	6	q_innovation	7	تنفيذ ممتاز وواضح	2026-05-19 15:53:00.037888
162	40	6	q_impact	5	تنفيذ ممتاز وواضح	2026-05-19 15:53:00.041206
163	40	6	q_feasibility	9	جيد جداً مع بعض التحفظات	2026-05-19 15:53:00.044241
164	40	6	q_team	8	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:53:00.047818
165	40	6	q_budget	7	جيد جداً مع بعض التحفظات	2026-05-19 15:53:00.051461
166	40	22	q_innovation	6	مبادرة ممتازة تستحق الدعم الكامل	2026-05-19 15:53:00.055789
167	40	22	q_impact	6	أتمنى مزيداً من التوضيح	2026-05-19 15:53:00.059678
168	40	22	q_feasibility	8	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:53:00.06443
169	40	22	q_team	5	مقبول ويحتاج متابعة	2026-05-19 15:53:00.067916
170	40	22	q_budget	8	جيد جداً مع بعض التحفظات	2026-05-19 15:53:00.072091
171	40	23	q_innovation	8	فكرة رائعة لكن تحتاج المزيد من التفاصيل	2026-05-19 15:53:00.083886
172	40	23	q_impact	7	أتمنى مزيداً من التوضيح	2026-05-19 15:53:00.088161
173	40	23	q_feasibility	7	مقبول ويحتاج متابعة	2026-05-19 15:53:00.09973
174	40	23	q_team	7	جيد جداً مع بعض التحفظات	2026-05-19 15:53:00.106505
175	40	23	q_budget	7	أتمنى مزيداً من التوضيح	2026-05-19 15:53:00.109812
176	41	22	q_innovation	6	مقبول ويحتاج متابعة	2026-05-19 15:53:00.11459
177	41	22	q_impact	5	جيد جداً مع بعض التحفظات	2026-05-19 15:53:00.120156
178	41	22	q_feasibility	5	أتمنى مزيداً من التوضيح	2026-05-19 15:53:00.122971
179	41	22	q_team	5	أتمنى مزيداً من التوضيح	2026-05-19 15:53:00.126181
180	41	22	q_budget	9	مبادرة قوية ومدروسة	2026-05-19 15:53:00.132634
\.


--
-- Data for Name: initiative_alerts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_alerts (id, dashboard_id, message, message_en, severity, scope_type, scope_key, created_by_user_id, resolved_at, resolved_by_user_id, created_at) FROM stdin;
1	1	as		info	general	\N	4	2026-04-30 16:34:13.564	4	2026-04-30 16:34:10.43133
2	1	قم اشتغل انت وياه		critical	general	\N	4	2026-04-30 19:27:42.474	4	2026-04-30 18:42:01.929125
4	3	تيست	تيست	warning	track	sponsorship	5	2026-05-02 21:39:48.92	7	2026-05-02 21:30:48.371036
3	3	asas	as	warning	general	\N	5	2026-05-02 21:39:50.065	7	2026-05-02 21:01:40.671275
\.


--
-- Data for Name: initiative_budget_distributions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_budget_distributions (id, dashboard_id, category, amount, note, set_by_admin_id, created_at, updated_at) FROM stdin;
2	3	marketing	200000	\N	5	2026-05-06 17:52:42.35899	2026-05-06 17:52:42.35899
3	3	finance	300000	\N	5	2026-05-06 17:52:42.35899	2026-05-06 17:52:42.35899
\.


--
-- Data for Name: initiative_budget_sources; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_budget_sources (id, dashboard_id, source_type, source_name, amount, added_by_admin_id, created_at, approval_status, rejection_reason, category_distributions) FROM stdin;
5	4	deanship	aramoco	1000000	5	2026-05-05 18:11:13.934642	approved	\N	[{"category":"marketing","amount":10000},{"category":"logistics","amount":20000},{"category":"finance","amount":50000},{"category":"event_design","amount":30000}]
1	3	deanship	عمادة شؤون الطلاب	100000	5	2026-05-02 21:29:06.20415	approved	\N	\N
6	5	deanship	DSA	100000	5	2026-05-06 19:16:02.668194	approved	\N	\N
7	5	deanship	شركة براء	200000	5	2026-05-06 19:16:14.130347	approved	\N	\N
\.


--
-- Data for Name: initiative_chat_messages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_chat_messages (id, dashboard_id, sender_id, sender_role, text, attachments, chat_date, created_at) FROM stdin;
1	1	4	admin	تيست	[]	2026-04-30	2026-04-30 16:34:45.980343
2	1	7	member	تيست	[]	2026-04-30	2026-04-30 16:39:20.772869
3	1	7	member	$chat يمكن البحث على المواضيع في هذا المكان	[]	2026-04-30	2026-04-30 16:39:55.327012
4	1	4	admin	hala wallah	[]	2026-04-30	2026-04-30 17:50:37.323749
5	1	13	leader	تيسيت	[]	2026-04-30	2026-04-30 17:52:23.212033
6	1	13	leader	تيست	[]	2026-04-30	2026-04-30 17:52:49.199627
7	1	7	member	test	[]	2026-04-30	2026-04-30 18:37:40.948281
8	3	7	leader	tesy	[]	2026-05-02	2026-05-02 20:55:02.412105
9	1	5	admin	jdsj	[]	2026-05-02	2026-05-02 21:00:17.878572
10	3	7	leader	ss	[]	2026-05-02	2026-05-02 21:00:24.34604
11	3	5	admin	asa	[]	2026-05-02	2026-05-02 21:00:39.877424
12	5	21	leader	soxad afd	[]	2026-05-06	2026-05-06 19:09:35.277779
13	5	21	leader	dlkamd ;wepmf	[]	2026-05-06	2026-05-06 19:09:37.483559
14	5	7	member	sdiomasd a	[]	2026-05-06	2026-05-06 19:09:44.019223
15	5	5	admin	sdsa d	[]	2026-05-06	2026-05-06 19:12:17.759922
16	3	5	admin	شسشسش	[]	2026-05-06	2026-05-06 19:29:30.656412
17	3	7	leader	شسشسشس	[]	2026-05-06	2026-05-06 19:29:34.785908
18	3	4	admin	asas	[]	2026-06-11	2026-06-11 19:10:25.576385
19	3	4	admin	aSAS	[]	2026-06-11	2026-06-11 19:10:41.04965
\.


--
-- Data for Name: initiative_dashboards; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_dashboards (id, initiative_id, slug, type, tracks, setup_complete, created_at, admin_notes, editing_locked, reviewed_at, reviewed_by_admin_id, admin_rejected, admin_rejection_reason, event_lifecycle, finance_sheet_url) FROM stdin;
1	19	mbadrh-mqbwlh-19	conference	["marketing","tech","event_design","logistics"]	t	2026-04-30 11:35:56.096861	حيهم	f	2026-05-02T20:55:31.594Z	5	f	\N	before_event	\N
4	25	sdsd-25	conference	["marketing","operations","event_design","logistics","sponsorship","finance"]	t	2026-05-03 07:44:19.730597		f	2026-05-05T18:10:23.889Z	5	f	\N	before_event	\N
3	24	hellooooo-24	campaign	["ticketing","sponsorship","other","event_design","operations"]	t	2026-05-02 20:53:23.491639		f	2026-05-04T14:53:04.546Z	5	f	\N	before_event	https://docs.google.com/spreadsheets/d/1l2DS-Zjfgclli-SD8D1E7V8GOFcRB-Aa-EYqcJlDMh8/edit?usp=sharing
5	26	baraa-26	forum	["finance","logistics","operations","marketing"]	t	2026-05-06 19:03:41.87558	sadsd	f	2026-05-06T19:14:25.652Z	5	f	\N	before_event	\N
6	52	read-the-arabic-one-52		[]	f	2026-05-19 16:06:21.603324		f	\N	\N	f	\N	before_event	\N
\.


--
-- Data for Name: initiative_deliverable_submissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_deliverable_submissions (id, deliverable_id, dashboard_id, status, submitted_text, submitted_file_url, submitted_link_url, submitted_note, review_note, submitted_at, reviewed_at, reviewed_by_admin_id, created_at, updated_at) FROM stdin;
1	2	3	approved	\N	/objects/uploads/e6a339fc-b742-449d-8522-5e332abce825	\N	test	\N	2026-05-06 15:19:52.949	2026-05-06 15:19:56.701	5	2026-05-06 15:14:11.823225	2026-05-06 15:19:56.701
2	4	3	approved	\N	/objects/uploads/c7b9bf56-c0ae-43ab-87b0-2e4a222dd312	\N	السلام عليكم	\N	2026-05-06 19:26:59.189	2026-05-06 19:27:34.257	5	2026-05-06 19:26:59.190706	2026-05-06 19:27:34.257
\.


--
-- Data for Name: initiative_deliverables; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_deliverables (id, dashboard_id, title_ar, title_en, description, output_type, deadline, event_stage, template_url, "order", created_by_admin_id, created_at, updated_at) FROM stdin;
1	4	test	test		file	2027-03-05	before_event	\N	0	5	2026-05-06 15:11:06.463569	2026-05-06 15:11:06.463569
2	3	عربي	eng	تيست نص طويل حسنتيصتؤةنص ةبجخصث بخحصثةب صهبن صةةب خحثة ةحثصةب خحثصةيمبة حصبنتحخصثة حمبةثصحخة بحصثح خ حخثصة ثن خمنة ةة  شث ةبهحصت صثنب ضيت- بد	file	2027-03-04	before_event	\N	0	5	2026-05-06 15:13:23.070107	2026-05-06 15:13:23.070107
3	4	sasa	asasa	asasasa	file	2027-03-22	during_event	\N	0	5	2026-05-06 19:25:21.987107	2026-05-06 19:25:21.987107
4	3	asasas	asasas	asasadcc	file	2006-01-03	before_event	\N	0	5	2026-05-06 19:26:31.905578	2026-05-06 19:26:31.905578
\.


--
-- Data for Name: initiative_drafts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_drafts (id, user_id, answers, updated_at) FROM stdin;
\.


--
-- Data for Name: initiative_finance_entries; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_finance_entries (id, dashboard_id, item_name, category, quantity, estimated_cost, actual_cost, payment_type, paid, paid_by, transfer_status, transfer_date, proof_url, approval_status, rejection_reason, created_by_user_id, phase_id, is_placeholder, created_at, updated_at, cost, total, payment_status, paid_from, iban, recipient_name, responsible_person, attachment_url, updated_by_user_id, airtable_record_id) FROM stdin;
3	1	معدات الصوت والإضاءة	logistics	1	3500	\N	direct	f	\N	\N	\N	\N	approved	\N	\N	\N	t	2026-04-30 11:36:19.306445	2026-04-30 11:41:47.449	3500	3500	not_paid	\N	\N	\N	\N	\N	\N	recC5A9iY9rju8sYQ
4	1	ضيافة المشاركين	operations	200	4000	\N	custody	f	\N	\N	\N	\N	rejected	ياخي اسكت	\N	\N	t	2026-04-30 11:36:19.308594	2026-04-30 11:41:55.076	4000	800000	not_paid	\N	\N	\N	\N	\N	\N	recP9NbxlnTi51EKo
6	1	sas	marketing	1	2121921	\N	direct	t	asasa	\N	\N	\N	approved	\N	13	\N	f	2026-04-30 11:53:28.484974	2026-04-30 11:53:48.058	2121921	2121921	not_paid	\N	\N	\N	\N	\N	\N	recSX7VmOEjiyNwGY
12	1	as	marketing	1	12	\N	transfer	f	\N	\N	\N	\N	approved	\N	5	\N	f	2026-05-02 20:59:31.218058	2026-05-02 20:59:31.218058	12	12	not_paid	\N	\N	\N	\N	\N	\N	recEzdGffYlSvTq6D
16	3	test1221	operations	4	809	\N	direct	t	\N	\N	\N	\N	approved	\N	5	\N	f	2026-05-04 14:49:05.292016	2026-05-04 14:49:05.292016	809	3236	paid	direct	\N	\N	MEEEE	/objects/uploads/0b7521cb-b456-4b3c-b7e4-babeee3701c0	\N	rec62MQJfOnSAFLxF
17	3	test5.6	marketing	3	400	\N	direct	t	\N	\N	\N	\N	approved	\N	7	\N	f	2026-05-06 16:03:03.969348	2026-05-06 16:03:17.115	400	1200	paid	direct	\N	\N	me	/objects/uploads/4c1c0cc7-0a50-41de-83b9-cadd15cb9ee1	\N	recDIuqckt5AfBi3D
18	3	jdsj	marketing	3	9000	\N	direct	t	\N	\N	\N	\N	rejected	yes	7	\N	f	2026-05-06 17:55:12.210292	2026-05-06 17:56:15.766	9000	27000	paid	direct	\N	\N	asda	/objects/uploads/0df60e65-5d20-4e5b-9740-c3d104e08e17	\N	rec6lVA89Ev2MKd5T
19	5	يشسي	operations	112	0	\N	direct	t	\N	\N	\N	\N	approved	\N	5	\N	f	2026-05-06 19:17:40.390609	2026-05-06 19:17:40.390609	0	0	paid	custody	\N	\N	سيسيسيس	/objects/uploads/ff36b70c-f8bb-4fda-89b3-e377afe80616	\N	reckHNlOWNZy5wA2l
13	3	as	marketing	1	122	12	custody	t	fvhx	\N	\N	\N	approved	\N	7	\N	f	2026-05-02 21:01:01.749303	2026-05-02 21:03:01.172	12	12	not_paid	\N	\N	\N	\N	\N	\N	recXySayM0ZopaNCI
14	3	12212	operations	1	3331	\N	transfer	f	\N	\N	\N	\N	approved	\N	5	\N	f	2026-05-02 21:30:14.981583	2026-05-02 21:30:14.981583	3331	3331	not_paid	\N	\N	\N	\N	\N	\N	recK4TVS27RK9MVf2
15	3	88	marketing	18	6660	\N	custody	t	\N	\N	\N	\N	approved	\N	7	\N	f	2026-05-02 21:40:33.571942	2026-05-02 21:40:39.309	6660	119880	not_paid	\N	\N	\N	\N	\N	\N	reciPzh1RNoahGXIL
1	1	إيجار قاعة الفعالية	logistics	1	5000	5000	university	t	إدارة الجامعة	\N	\N	\N	approved	\N	\N	\N	t	2026-04-30 11:36:19.301849	2026-04-30 11:36:19.301849	5000	5000	not_paid	\N	\N	\N	\N	\N	\N	recy5zJZQINcrqhRj
2	1	تصميم المطبوعات والهوية البصرية	marketing	1	2000	\N	custody	f	\N	\N	\N	\N	approved	\N	\N	\N	t	2026-04-30 11:36:19.304256	2026-04-30 11:36:19.304256	2000	2000	not_paid	\N	\N	\N	\N	\N	\N	recdFRdMMQHH8PKto
5	1	جوائز المسابقات	sponsorship	5	1500	\N	direct	f	\N	\N	\N	\N	rejected	يرجى الحصول على موافقة إضافية من الإدارة	\N	\N	t	2026-04-30 11:36:19.311396	2026-04-30 11:36:19.311396	1500	7500	not_paid	\N	\N	\N	\N	\N	\N	recPdeHXkHblTPfsh
\.


--
-- Data for Name: initiative_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_logs (id, dashboard_id, actor_user_id, action, detail, created_at, category) FROM stdin;
1	1	13	setup_complete	{"type":"conference","tracks":["marketing","tech","event_design","logistics"]}	2026-04-30 11:36:19.257294	global
2	1	\N	phase_updated	{"phase":"التحضير","status":"active"}	2026-04-29 11:36:19.329	global
3	1	\N	task_status_changed	{"title":"حجز قاعة الفعالية","status":"in-progress"}	2026-04-28 11:36:19.329	global
4	1	\N	task_status_changed	{"title":"إعداد خطة التسويق","trackKey":"marketing","status":"done"}	2026-04-27 11:36:19.329	track
5	1	\N	team_position_created	{"title":"قائد التسويق","trackKey":"marketing"}	2026-04-26 11:36:19.329	track
6	1	\N	finance_entry_added	{"itemName":"تصميم المطبوعات","category":"marketing"}	2026-04-25 11:36:19.329	global
7	1	\N	finance_approved	{"itemName":"إيجار قاعة الفعالية"}	2026-04-24 11:36:19.329	global
8	1	\N	task_status_changed	{"title":"إطلاق منصة التسجيل","trackKey":"tech","status":"pending"}	2026-04-23 11:36:19.329	track
9	1	\N	note_added	{"text":"تمت مراجعة الميزانية الأولية"}	2026-04-22 11:36:19.329	personal
10	1	\N	member_added	{"role":"member"}	2026-04-21 11:36:19.329	personal
11	1	\N	setup_complete	{"note":"تم استكمال إعداد لوحة التحكم"}	2026-04-20 11:36:19.329	global
12	1	\N	admin_status_changed	{"from":"مقترحة","to":"قيد المراجعة"}	2026-04-19 11:36:19.329	admin
13	1	\N	admin_note_added	{"note":"تمت مراجعة المقترح وهو في انتظار الاعتماد النهائي"}	2026-04-18 11:36:19.329	admin
14	1	\N	admin_reviewed	{"reviewedBy":"المشرف الإداري"}	2026-04-17 11:36:19.329	admin
15	1	13	team_position_updated	{"positionId":5,"assignedNameOverride":null,"assignedUserId":7}	2026-04-30 11:37:12.415907	global
16	1	13	team_position_created	{"positionId":7,"title":"قائد العمليات"}	2026-04-30 11:38:04.410754	global
17	1	4	admin_note_saved	{"noteLength":4}	2026-04-30 11:40:47.724647	admin
18	1	13	finance_approved	{"entryId":3,"itemName":"معدات الصوت والإضاءة"}	2026-04-30 11:41:47.485813	global
19	1	13	finance_rejected	{"entryId":4,"itemName":"ضيافة المشاركين","rejectionReason":"ياخي اسكت"}	2026-04-30 11:41:55.080846	global
20	1	13	team_position_updated	{"positionId":3,"assignedNameOverride":null,"assignedUserId":1}	2026-04-30 11:44:22.017589	global
21	1	13	finance_entry_created	{"entryId":6,"itemName":"sas"}	2026-04-30 11:53:28.519689	global
22	1	13	finance_approved	{"entryId":6,"itemName":"sas"}	2026-04-30 11:53:48.061824	global
23	1	13	task_updated	{"taskId":5,"status":"done"}	2026-04-30 11:58:13.07316	global
24	1	13	task_created	{"taskId":12,"phaseId":2,"title":"يا ولد, ليه كذا"}	2026-04-30 11:59:02.398637	global
25	1	4	admin_lock_toggled	{"locked":true}	2026-04-30 12:15:28.073014	admin
26	1	4	admin_reviewed	{"reviewedAt":"2026-04-30T12:15:34.442Z"}	2026-04-30 12:15:34.448581	admin
27	1	4	admin_note_saved	{"noteLength":4}	2026-04-30 12:15:36.670137	admin
28	1	4	admin_note_added	{"context":"team"}	2026-04-30 16:33:51.447512	admin
29	1	4	alert_created	{"severity":"info","scope":"general"}	2026-04-30 16:34:10.437702	global
30	1	4	admin_lock_toggled	{"locked":false}	2026-04-30 16:34:59.645341	admin
31	1	4	alert_created	{"severity":"critical","scope":"general"}	2026-04-30 18:42:01.962699	global
32	1	4	admin_note_added	{"context":"tech"}	2026-04-30 18:42:22.586823	admin
33	1	4	admin_note_added	{"context":"operations"}	2026-04-30 18:42:34.860826	admin
34	1	4	phase_updated	{"phaseId":2,"name":"التحضير"}	2026-04-30 19:28:17.104187	global
35	1	4	task_updated	{"taskId":4,"status":"done"}	2026-04-30 19:30:17.97372	global
50	3	7	setup_complete	{"type":"campaign","tracks":["ticketing","sponsorship","other","event_design","operations"]}	2026-05-02 20:53:48.084474	global
51	1	5	admin_lock_toggled	{"locked":true}	2026-05-02 20:55:25.464628	admin
52	1	5	admin_lock_toggled	{"locked":false}	2026-05-02 20:55:28.575428	admin
53	1	5	admin_reviewed	{"reviewedAt":"2026-05-02T20:55:31.594Z"}	2026-05-02 20:55:31.59926	admin
54	3	7	team_position_created	{"positionId":14,"title":"نائب القائد"}	2026-05-02 20:57:00.435508	global
55	3	7	team_position_created	{"positionId":15,"title":"1"}	2026-05-02 20:57:07.465994	global
56	3	7	team_position_deleted	{"positionId":15}	2026-05-02 20:57:17.759197	global
57	3	7	team_position_created	{"positionId":16,"title":"1"}	2026-05-02 20:57:27.183603	global
58	3	7	team_position_created	{"positionId":17,"title":"2"}	2026-05-02 20:57:50.137736	global
59	3	7	team_position_created	{"positionId":18,"title":"12"}	2026-05-02 20:58:03.672594	global
60	3	7	team_position_created	{"positionId":19,"title":"13"}	2026-05-02 20:58:10.317379	global
61	3	7	team_position_created	{"positionId":20,"title":"21"}	2026-05-02 20:58:29.270536	global
62	3	7	team_position_updated	{"positionId":17,"assignedNameOverride":null,"assignedUserId":13}	2026-05-02 20:58:48.1541	global
63	3	7	team_position_updated	{"positionId":17,"title":"2","titleEn":"2"}	2026-05-02 20:58:56.929668	global
64	1	5	admin_finance_entry_created	{"entryId":12,"itemName":"as"}	2026-05-02 20:59:31.233623	admin
65	3	7	finance_entry_created	{"entryId":13,"itemName":"as"}	2026-05-02 21:01:01.762664	global
66	3	5	alert_created	{"severity":"warning","scope":"general"}	2026-05-02 21:01:40.710845	global
67	3	5	admin_finance_approved	{"entryId":13,"itemName":"as"}	2026-05-02 21:03:01.207268	admin
68	3	5	admin_lifecycle_changed	{"lifecycle":"during_event"}	2026-05-02 21:28:31.531418	admin
69	3	5	admin_budget_source_added	{"sourceType":"deanship","sourceName":"عمادة شؤون الطلاب","amount":"100000"}	2026-05-02 21:29:06.208176	admin
70	3	5	admin_budget_source_added	{"sourceType":"sponsorship","sourceName":"شركة براء للنصب والاحتيال","amount":"5000000"}	2026-05-02 21:29:26.50964	admin
71	3	5	admin_finance_entry_created	{"entryId":14,"itemName":"12212"}	2026-05-02 21:30:14.994948	admin
72	3	5	alert_created	{"severity":"warning","scope":"track"}	2026-05-02 21:30:48.374995	global
73	3	7	finance_entry_created	{"entryId":15,"itemName":"88"}	2026-05-02 21:40:33.576852	global
74	3	7	finance_approved	{"entryId":15,"itemName":"88"}	2026-05-02 21:40:39.314383	global
75	3	5	admin_finance_sheet_url_set	{"url":"https://docs.google.com/spreadsheets/d/1l2DS-Zjfgclli-SD8D1E7V8GOFcRB-Aa-EYqcJlDMh8/edit?usp=sharing"}	2026-05-03 06:00:45.181448	admin
76	3	\N	admin_finance_sheet_sync		2026-05-03 06:00:49.133042	admin
77	3	\N	admin_finance_sheet_sync		2026-05-03 07:02:50.186437	admin
78	4	19	setup_complete	{"type":"conference","tracks":["marketing","operations","event_design","logistics","sponsorship","finance"]}	2026-05-03 07:44:35.123935	global
79	4	5	admin_budget_source_added	{"sourceType":"sponsorship","sourceName":"شركة براء للنصب والاحتيال","amount":"5000000"}	2026-05-03 07:45:54.261137	admin
80	3	5	admin_finance_airtable_sync	{"pushed":3,"failed":0,"pulled":0,"airtableRowCount":3,"orphaned":0}	2026-05-03 17:37:11.805035	admin
81	3	5	admin_finance_entry_created	{"entryId":16,"itemName":"test1221"}	2026-05-04 14:49:05.54089	admin
82	3	5	admin_reviewed	{"reviewedAt":"2026-05-04T14:53:04.546Z"}	2026-05-04 14:53:04.588643	admin
83	4	5	admin_budget_source_approved	{"sourceId":3,"sourceName":"شركة براء للنصب والاحتيال"}	2026-05-05 18:07:56.151884	admin
84	4	5	admin_budget_source_removed	{"sourceId":3,"sourceType":"sponsorship","sourceName":"شركة براء للنصب والاحتيال","amount":"5000000"}	2026-05-05 18:08:21.590513	admin
85	4	5	admin_budget_source_added	{"sourceType":"sponsorship","sourceName":"aramco","amount":"100000"}	2026-05-05 18:08:31.860327	admin
86	4	5	admin_budget_source_approved	{"sourceId":4,"sourceName":"aramco"}	2026-05-05 18:08:35.091989	admin
87	4	5	admin_finance_airtable_sync	{"pushed":0,"failed":0,"pulled":0,"airtableRowCount":0,"orphaned":0}	2026-05-05 18:08:50.952013	admin
88	4	5	admin_reviewed	{"reviewedAt":"2026-05-05T18:10:23.889Z"}	2026-05-05 18:10:23.931336	admin
89	4	5	admin_lifecycle_changed	{"lifecycle":"during_event"}	2026-05-05 18:10:27.872475	admin
90	4	5	admin_budget_source_removed	{"sourceId":4,"sourceType":"sponsorship","sourceName":"aramco","amount":"100000"}	2026-05-05 18:10:39.236245	admin
91	4	5	admin_budget_source_added	{"sourceType":"deanship","sourceName":"aramoco","amount":"1000000"}	2026-05-05 18:11:13.947238	admin
92	4	5	admin_budget_source_approved	{"sourceId":5,"sourceName":"aramoco"}	2026-05-05 18:11:27.7882	admin
93	4	5	admin_lifecycle_changed	{"lifecycle":"before_event"}	2026-05-05 19:13:44.603056	admin
94	4	5	admin_lifecycle_changed	{"lifecycle":"during_event"}	2026-05-05 19:13:54.060664	admin
95	4	5	admin_lifecycle_changed	{"lifecycle":"before_event"}	2026-05-05 21:16:24.068025	admin
96	4	5	phase_created	{"phaseId":9,"name":"test"}	2026-05-05 21:17:15.277821	global
97	4	\N	deliverable_created	{"titleAr":"test","eventStage":"before_event"}	2026-05-06 15:11:06.704085	admin
98	3	\N	deliverable_created	{"titleAr":"عربي","eventStage":"before_event"}	2026-05-06 15:13:23.100227	admin
99	3	7	deliverable_submitted	{"titleAr":"عربي"}	2026-05-06 15:14:11.828224	global
100	3	5	admin_lifecycle_changed	{"lifecycle":"before_event"}	2026-05-06 15:18:12.034158	admin
101	3	\N	deliverable_revisiond	{"titleAr":"عربي","reviewNote":"شوف يا طويل العمر, الملف خايس"}	2026-05-06 15:19:17.244744	admin
102	3	7	deliverable_submitted	{"titleAr":"عربي"}	2026-05-06 15:19:52.953972	global
103	3	\N	deliverable_approved	{"titleAr":"عربي","reviewNote":null}	2026-05-06 15:19:56.706889	admin
104	3	7	finance_entry_created	{"entryId":17,"itemName":"test5.6"}	2026-05-06 16:03:04.183424	global
105	3	7	finance_entry_approved	{"entryId":17,"itemName":"test5.6"}	2026-05-06 16:03:17.11928	finance
106	3	5	admin_budget_distributions_updated	{"count":1}	2026-05-06 17:51:52.198098	admin
107	3	5	admin_budget_distributions_updated	{"count":2}	2026-05-06 17:52:42.36401	admin
108	3	7	finance_entry_created	{"entryId":18,"itemName":"jdsj"}	2026-05-06 17:55:12.24741	global
109	3	7	finance_entry_rejected	{"entryId":18,"itemName":"jdsj","reason":"yes"}	2026-05-06 17:56:15.80029	finance
110	5	21	setup_complete	{"type":"forum","tracks":["finance","logistics","operations","marketing"]}	2026-05-06 19:05:25.252192	global
111	5	21	team_position_created	{"positionId":21,"title":"asasa"}	2026-05-06 19:07:55.919389	global
112	5	21	team_position_updated	{"positionId":21,"assignedNameOverride":null,"assignedUserId":7}	2026-05-06 19:08:12.693866	global
113	5	5	admin_reviewed	{"reviewedAt":"2026-05-06T19:14:25.652Z"}	2026-05-06 19:14:25.686904	admin
114	5	5	admin_note_saved	{"noteLength":5}	2026-05-06 19:15:08.267602	admin
115	5	5	admin_budget_source_added	{"sourceType":"deanship","sourceName":"DSA","amount":"100000"}	2026-05-06 19:16:02.674956	admin
116	5	5	admin_budget_source_added	{"sourceType":"deanship","sourceName":"شركة براء","amount":"200000"}	2026-05-06 19:16:14.135694	admin
117	5	5	admin_finance_entry_created	{"entryId":19,"itemName":"يشسي"}	2026-05-06 19:17:40.425334	admin
118	4	\N	deliverable_created	{"titleAr":"sasa","eventStage":"during_event"}	2026-05-06 19:25:22.03085	admin
119	3	\N	deliverable_created	{"titleAr":"asasas","eventStage":"before_event"}	2026-05-06 19:26:31.938124	admin
120	3	7	deliverable_submitted	{"titleAr":"asasas"}	2026-05-06 19:26:59.198083	global
121	3	\N	deliverable_approved	{"titleAr":"asasas","reviewNote":null}	2026-05-06 19:27:34.296764	admin
122	3	4	admin_budget_source_removed	{"sourceId":2,"sourceType":"sponsorship","sourceName":"شركة براء للنصب والاحتيال","amount":"5000000"}	2026-06-11 19:11:25.033627	admin
\.


--
-- Data for Name: initiative_members; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_members (id, dashboard_id, user_id, role, created_at) FROM stdin;
1	1	13	leader	2026-04-30 11:35:56.103369
2	1	7	member	2026-04-30 11:37:12.403495
3	1	1	member	2026-04-30 11:44:22.013929
5	3	7	leader	2026-05-02 20:53:23.505468
6	3	13	member	2026-05-02 20:58:48.149867
8	4	19	leader	2026-05-03 07:44:19.739287
9	5	21	leader	2026-05-06 19:03:41.881088
10	5	7	member	2026-05-06 19:08:12.68999
11	6	24	leader	2026-05-19 16:06:21.618917
\.


--
-- Data for Name: initiative_notes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_notes (id, dashboard_id, author_id, content, context, created_at, updated_at) FROM stdin;
1	1	4	asas	team	2026-04-30 16:33:51.413811	2026-04-30 16:34:25.177
2	1	4	قم اشتغل	tech	2026-04-30 18:42:22.582274	2026-04-30 18:42:22.582274
\.


--
-- Data for Name: initiative_phases; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_phases (id, dashboard_id, name, name_en, start_date, end_date, status, track_key, "order", is_placeholder, created_at, description) FROM stdin;
1	1	التخطيط	Planning	2025-02-01	2025-02-28	completed	\N	1	t	2026-04-30 11:36:19.264408	
3	1	التنفيذ	Execution	2025-04-01	2025-04-30	upcoming	\N	3	t	2026-04-30 11:36:19.285093	
4	1	ما بعد الفعالية	Post-Event	2025-05-01	2025-05-15	upcoming	\N	4	t	2026-04-30 11:36:19.295026	
2	1	التحضير	Preparation	2025-03-01	2025-03-31	active	\N	2	t	2026-04-30 11:36:19.274934	
9	4	test	test1	2027-02-04	2028-03-05	upcoming	media	1	f	2026-05-05 21:17:15.27037	asasa
\.


--
-- Data for Name: initiative_resources; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_resources (id, dashboard_id, title, title_en, description, category, related_type, related_track, url, file_ref, created_at) FROM stdin;
\.


--
-- Data for Name: initiative_tasks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_tasks (id, phase_id, dashboard_id, title, title_en, status, assignee_name, track_key, due_date, finance_entry_id, is_placeholder, created_at, description, assigned_user_id, input_file_urls, input_link_urls, output_description, output_file_urls, output_link_urls, notes) FROM stdin;
1	1	1	تحديد أهداف المبادرة	Define initiative objectives	done	قائد المبادرة	operations	2025-02-10	\N	t	2026-04-30 11:36:19.267047		\N	[]	[]		[]	[]	
2	1	1	إعداد الميزانية الأولية	Prepare initial budget	done	قائد المالية	finance	2025-02-20	\N	t	2026-04-30 11:36:19.269654		\N	[]	[]		[]	[]	
3	1	1	تحديد المسارات والفرق	Define tracks and teams	done	قائد المبادرة	operations	2025-02-28	\N	t	2026-04-30 11:36:19.272418		\N	[]	[]		[]	[]	
6	2	1	إطلاق منصة التسجيل	Launch registration platform	pending	قائد التقنية	tech	2025-03-31	\N	t	2026-04-30 11:36:19.282909		\N	[]	[]		[]	[]	
7	3	1	إدارة يوم الفعالية	Manage event day	pending	قائد العمليات	operations	2025-04-15	\N	t	2026-04-30 11:36:19.28732		\N	[]	[]		[]	[]	
8	3	1	تنسيق البث المباشر	Coordinate live streaming	pending	قائد الإعلام	media	2025-04-15	\N	t	2026-04-30 11:36:19.289443		\N	[]	[]		[]	[]	
9	3	1	استقبال الحضور	Receive attendees	pending	قائد المتطوعين	volunteer_management	2025-04-15	\N	t	2026-04-30 11:36:19.292787		\N	[]	[]		[]	[]	
10	4	1	إعداد تقرير ختامي	Prepare final report	pending	قائد المبادرة	operations	2025-05-10	\N	t	2026-04-30 11:36:19.297188		\N	[]	[]		[]	[]	
11	4	1	تقييم أداء الفريق	Evaluate team performance	pending	قائد المبادرة	operations	2025-05-12	\N	t	2026-04-30 11:36:19.299172		\N	[]	[]		[]	[]	
5	2	1	حجز قاعة الفعالية	Book event venue	done	قائد اللوجستيات	logistics	2025-03-20	\N	t	2026-04-30 11:36:19.28014		\N	[]	[]		[]	[]	
12	2	1	يا ولد, ليه كذا	Hello	pending	براء خلودي	public_relations	2026-04-22	\N	f	2026-04-30 11:59:02.394738		\N	[]	[]		[]	[]	
4	2	1	إعداد خطة التسويق	Prepare marketing plan	done	قائد التسويق	marketing	2025-03-10	\N	t	2026-04-30 11:36:19.277328		\N	[]	[]		[]	[]	
\.


--
-- Data for Name: initiative_team_positions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiative_team_positions (id, dashboard_id, parent_id, title, title_en, track_key, assigned_user_id, assigned_name_override, layer, "order", created_at) FROM stdin;
1	1	\N	قائد المبادرة	Initiative Leader	\N	\N	\N	1	0	2026-04-30 11:36:19.31509
2	1	1	قائد العمليات	Operations Lead	operations	\N	\N	2	0	2026-04-30 11:36:19.317537
4	1	1	قائد المالية	Finance Lead	finance	\N	\N	2	2	2026-04-30 11:36:19.32245
6	1	1	قائد اللوجستيات	Logistics Lead	logistics	\N	\N	2	4	2026-04-30 11:36:19.326754
5	1	1	قائد التقنية	Tech Lead	tech	7	\N	2	3	2026-04-30 11:36:19.324735
7	1	\N	قائد العمليات	operation leader	\N	\N	\N	2	5	2026-04-30 11:38:04.377776
3	1	1	قائد التسويق	Marketing Lead	marketing	1	\N	2	1	2026-04-30 11:36:19.319598
14	3	\N	نائب القائد	VP	\N	\N	\N	1	0	2026-05-02 20:57:00.400541
16	3	14	1	1	\N	\N	\N	2	0	2026-05-02 20:57:27.180182
18	3	16	12		\N	\N	\N	2	2	2026-05-02 20:58:03.668423
19	3	16	13		\N	\N	\N	2	3	2026-05-02 20:58:10.284555
20	3	17	21	21	\N	\N	\N	2	4	2026-05-02 20:58:29.265801
17	3	14	2	2	\N	13	\N	2	1	2026-05-02 20:57:50.133202
21	5	\N	asasa	asasasaas	\N	7	\N	2	0	2026-05-06 19:07:55.861582
\.


--
-- Data for Name: initiatives; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.initiatives (id, name, description, category, status, audience, budget, team_size, submitter_name, submitter_phone, submitter_student_id, answers, created_at, user_id, file_url) FROM stdin;
24	Hellooooo	ask	sports	مقبولة		as	11	براء خالدي			{"q0":{"label":"q0","value":"sports"},"q1":{"label":"q1","value":"event"},"q2":{"label":"q2","value":"renewal"},"q4_ar":{"label":"q4_ar","value":"مباردة"},"q4_en":{"label":"q4_en","value":"Hellooooo"},"q8":{"label":"q8","value":"11"},"q9":{"label":"q9","value":"ask"},"q10":{"label":"q10","value":"as"},"q11":{"label":"q11","value":"as"},"q12":{"label":"q12","value":"as"},"q13":{"label":"q13","value":"as"},"q14":{"label":"q14","value":"as"},"q15":{"label":"q15","value":"2026-05-15"},"q16":{"label":"q16","value":"canvas_main-guideline-index-260428_1733.pdf"}}	2026-05-02 20:52:13.507625	7	/objects/uploads/00a9e9fd-b243-4f6e-96d7-7b9d35e9e419
25	sdsd	dws	sports	مقبولة		ds	10	براء خالدي			{"q0":{"label":"q0","value":"sports"},"q1":{"label":"q1","value":"ongoing"},"q2":{"label":"q2","value":"new"},"q4_ar":{"label":"q4_ar","value":"sddsf"},"q4_en":{"label":"q4_en","value":"sdsd"},"q8":{"label":"q8","value":"10"},"q9":{"label":"q9","value":"dws"},"q10":{"label":"q10","value":"ds"},"q11":{"label":"q11","value":"dsa"},"q12":{"label":"q12","value":"asd"},"q13":{"label":"q13","value":"dsza"},"q14":{"label":"q14","value":"vds"},"q15":{"label":"q15","value":"2026-05-15"},"q16":{"label":"q16","value":"NOTES!!!!.pdf"}}	2026-05-03 07:42:53.227	19	/objects/uploads/501f251d-b237-419f-88c2-fe29b1022d4a
17	qsdcsxz	asasa	ريادة أعمال	مقترحة		asasasas	69	شسشس شسشسش			{"q0":{"label":"q0","value":"ريادة أعمال"},"q1":{"label":"q1","value":"مُبادرة مستمرة"},"q2":{"label":"q2","value":"مُبادرة لحدث سابق بنسخة جديدة"},"q4":{"label":"q4","value":"qsdcsxz"},"q8":{"label":"q8","value":"69"},"q9":{"label":"q9","value":"asasa"},"q10":{"label":"q10","value":"asasasas"},"q11":{"label":"q11","value":"assas"},"q12":{"label":"q12","value":"fsdgsd"},"q13":{"label":"q13","value":"vvvvv"},"q14":{"label":"q14","value":"sgb"},"q15":{"label":"q15","value":"2029-02-02"},"q16":{"label":"q16","value":"Invoice 4.pdf"}}	2026-04-22 12:36:20.466588	9	/objects/uploads/1bdbae02-4ea9-452c-8e18-93e7a04045fd
19	مبادرة مقبولة	مقبولة	sports	مقبولة		مقبولة	11	براء خالدي			{"q0":{"label":"q0","value":"sports"},"q1":{"label":"q1","value":"event"},"q2":{"label":"q2","value":"renewal"},"q4":{"label":"q4","value":"مبادرة مقبولة"},"q8":{"label":"q8","value":"11"},"q9":{"label":"q9","value":"مقبولة"},"q10":{"label":"q10","value":"مقبولة"},"q11":{"label":"q11","value":"مقبولة\\n"},"q12":{"label":"q12","value":"مقبولة"},"q13":{"label":"q13","value":"مقبولة"},"q14":{"label":"q14","value":"مقبولة"},"q15":{"label":"q15","value":"2026-02-02"},"q16":{"label":"q16","value":"canvas_main-guideline-index-260428_1733.pdf"}}	2026-04-30 11:30:30.990736	13	/objects/uploads/22862b0f-ddc3-4ba5-a948-0c4ded17c7bf
20	23	1212	other	مقبولة		sassas asas as as 	12	تيست تيست			{"q0":{"label":"q0","value":"other"},"q1":{"label":"q1","value":"other"},"q2":{"label":"q2","value":"other"},"q8":{"label":"q8","value":"12"},"q4":{"label":"q4","value":"23"},"q9":{"label":"q9","value":"1212"},"q10":{"label":"q10","value":"sassas asas as as "},"q11":{"label":"q11","value":"12"},"q12":{"label":"q12","value":"121"},"q13":{"label":"q13","value":"asasas"},"q14":{"label":"q14","value":"ASSAS AS A"},"q15":{"label":"q15","value":"2027-05-02"},"q16":{"label":"q16","value":"canvas_main-guideline-index-260428_1733.pdf"}}	2026-04-30 19:00:48.320444	14	/objects/uploads/b6c649f3-770b-423f-9601-27e101e1a45f
22	Sync Test Initiative 1777741980643	Testing sync	conference	مقبولة	الطلاب	5000	5				{}	2026-05-02 17:14:09.819007	\N	\N
26	baraa	d;kmqkfdkfeq;f;we f epmfe mmf em l	interactive	مقبولة		ds d	18	براءءءء خالديييي			{"q0":{"label":"q0","value":"interactive"},"q1":{"label":"q1","value":"event"},"q2":{"label":"q2","value":"renewal"},"q4_ar":{"label":"q4_ar","value":"براء"},"q4_en":{"label":"q4_en","value":"baraa"},"q8":{"label":"q8","value":"18"},"q9":{"label":"q9","value":"d;kmqkfdkfeq;f;we f epmfe mmf em l"},"q10":{"label":"q10","value":"ds d"},"q11":{"label":"q11","value":"sd s"},"q12":{"label":"q12","value":"s ds"},"q13":{"label":"q13","value":" sd"},"q14":{"label":"q14","value":"s "},"q15":{"label":"q15","value":"2026-05-07"},"q16":{"label":"q16","value":"3bd011f1-ec98-4186-8f40-97dd11e31cc6.pdf"}}	2026-05-06 19:02:16.84452	21	/objects/uploads/e3e53d66-b706-4945-89e0-cc3c2988fd22
21	future	شس	voluntary	مقبولة		شس	11				{"q0":{"label":"q0","value":"voluntary"},"q1":{"label":"q1","value":"global"},"q2":{"label":"q2","value":"renewal"},"q4_ar":{"label":"q4_ar","value":"مستقبل"},"q4_en":{"label":"q4_en","value":"future"},"q8":{"label":"q8","value":"11"},"q9":{"label":"q9","value":"شس"},"q10":{"label":"q10","value":"شس"},"q11":{"label":"q11","value":"شس"},"q12":{"label":"q12","value":"شسشس"},"q13":{"label":"q13","value":"شسشس"},"q14":{"label":"q14","value":"شسشس"},"q15":{"label":"q15","value":"2026-04-17"},"q16":{"label":"q16","value":"canvas_main-guideline-index-260428_1733.pdf"}}	2026-04-30 20:41:53.548446	\N	/objects/uploads/a830cf33-e71b-496b-b8fe-186f6405f574
27	مبادرة التعليم الرقمي	تطوير منصة تعليمية تفاعلية لطلاب جامعة الملك فهد	educational	مقترحة	طلاب الجامعة	15000	5	محمد العلي	0511111111	201910001	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.716818	\N	\N
28	مبادرة الطاقة الشمسية	تركيب ألواح شمسية على أسطح المباني الجامعية لتوليد الطاقة النظيفة	environment	قيد الدراسة	طلاب الجامعة	50000	8	عبدالرحمن الغامدي	0512222222	201910002	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.802803	\N	\N
29	ملتقى ريادة الأعمال	تنظيم ملتقى سنوي لروّاد الأعمال الشباب في المملكة	business	مقبولة	طلاب الجامعة	30000	10	فاطمة الزهراني	0513333333	201910003	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.807708	\N	\N
30	بطولة كرة القدم الجامعية	إقامة دوري كرة قدم بين كليات الجامعة المختلفة	sports	مرفوضة	طلاب الجامعة	8000	3	خالد الدوسري	0514444444	201910004	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.813767	\N	\N
31	نادي البرمجة والذكاء الاصطناعي	إنشاء نادي متخصص في تعليم البرمجة والذكاء الاصطناعي لطلاب الجامعة	tech	قيد الدراسة	طلاب الجامعة	12000	6	أحمد المطيري	0515555555	201910005	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.819923	\N	\N
32	مبادرة القراءة للجميع	توزيع الكتب المجانية وتنظيم نوادي القراءة في أحياء الدمام	cultural	مقترحة	طلاب الجامعة	5000	4	نورة العتيبي	0516666666	201910006	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.823621	\N	\N
33	مشروع المطبخ المجتمعي	إعداد وجبات ساخنة للأسر المحتاجة في المنطقة الشرقية	social	مقبولة	طلاب الجامعة	20000	12	سلمى الحربي	0517777777	201910007	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.833501	\N	\N
34	مسابقة الابتكار التقني	مسابقة سنوية لأفضل الابتكارات التقنية من طلاب الجامعة	competition	قيد الدراسة	طلاب الجامعة	25000	7	ياسر الشهري	0518888888	201910008	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.83892	\N	\N
35	مبادرة التطوع للبيئة	تنظيم حملات تشجير وتنظيف في المناطق المحيطة بالجامعة	voluntary	مقبولة	طلاب الجامعة	7000	20	ريم السلمان	0519999999	201910009	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.883392	\N	\N
36	برنامج الإرشاد الطلابي	ربط الطلاب الجدد بالطلاب المتقدمين للحصول على الإرشاد الأكاديمي	academic	مقترحة	طلاب الجامعة	3000	15	بدر الخالدي	0521111111	201910010	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.890713	\N	\N
37	معرض الفنون الجامعي	إقامة معرض سنوي لأعمال الطلاب الفنية والإبداعية	cultural	مرفوضة	طلاب الجامعة	10000	5	دانا الراشد	0522222222	201910011	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.904581	\N	\N
38	مبادرة التعلم التفاعلي	تطوير ألعاب تعليمية لمساعدة الطلاب في الفهم الأعمق للمواد الدراسية	interactive	قيد الدراسة	طلاب الجامعة	18000	6	عمر الحسن	0523333333	201910012	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.919463	\N	\N
39	حملة التبرع بالدم	تنظيم حملة دورية للتبرع بالدم بالتعاون مع وزارة الصحة	voluntary	مقبولة	طلاب الجامعة	4000	8	أميرة التويجري	0524444444	201910013	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.943655	\N	\N
40	استوديو البودكاست الجامعي	إنشاء استوديو متخصص لإنتاج بودكاست يناقش قضايا الشباب السعودي	community	مقترحة	طلاب الجامعة	22000	4	فيصل الصقر	0525555555	201910014	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.947539	\N	\N
41	مبادرة تحسين اللغة الإنجليزية	تنظيم ورش عمل أسبوعية لتحسين مستوى اللغة الإنجليزية لطلاب الجامعة	educational	قيد الدراسة	طلاب الجامعة	6000	3	لمى العمر	0526666666	201910015	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.954556	\N	\N
42	دوري كرة السلة النسائية	تأسيس أول دوري لكرة السلة النسائية على مستوى جامعات المنطقة الشرقية	sports	مقترحة	طلاب الجامعة	9000	5	هيا المنيع	0527777777	201910016	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.967464	\N	\N
43	مشروع صناديق الطوارئ	إنشاء صناديق دعم مالي طارئ للطلاب المحتاجين داخل الجامعة	social	مقبولة	طلاب الجامعة	35000	10	سعود العبدالله	0528888888	201910017	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.97302	\N	\N
44	هاكاثون حلول المدن الذكية	تنظيم هاكاثون لإيجاد حلول تقنية لمشكلات المدن السعودية الكبرى	tech	قيد الدراسة	طلاب الجامعة	40000	9	ماجد الجهني	0529999999	201910018	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.985894	\N	\N
45	مبادرة المسرح الجامعي	إحياء نشاط المسرح في الجامعة وتقديم عروض مسرحية توعوية	cultural	مقترحة	طلاب الجامعة	13000	14	شروق الفهد	0531111111	201910019	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:58.995145	\N	\N
46	برنامج التدريب الصيفي	ربط طلاب الجامعة بفرص تدريب صيفية في شركات المنطقة الشرقية	academic	مقبولة	طلاب الجامعة	8000	5	طارق البدر	0532222222	201910020	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:59.001175	\N	\N
47	مبادرة إدارة النفايات الإلكترونية	تأسيس نظام لجمع وإعادة تدوير الأجهزة الإلكترونية القديمة في الجامعة	environment	مقترحة	طلاب الجامعة	11000	6	وليد السعيد	0533333333	201910021	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:59.022447	\N	\N
48	ملتقى الثقافات الجامعي	إقامة فعالية سنوية للتعريف بثقافات الطلاب الدوليين داخل الجامعة	community	قيد الدراسة	طلاب الجامعة	16000	20	مريم الحجري	0534444444	201910022	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:59.030528	\N	\N
49	تطبيق خدمات الجامعة	تطوير تطبيق جوال يجمع كافة خدمات الجامعة في منصة واحدة	tech	مقبولة	طلاب الجامعة	28000	8	رائد الجابر	0535555555	201910023	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:59.035105	\N	\N
50	مبادرة صحتك تهمنا	تنظيم أيام صحية دورية تشمل فحوصات مجانية وورش توعوية	social	مرفوضة	طلاب الجامعة	7500	7	هند الشمري	0536666666	201910024	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:59.039918	\N	\N
51	برنامج الإنتاجية وإدارة الوقت	سلسلة ورش عمل لتعليم مهارات إدارة الوقت والإنتاجية للطلاب	educational	قيد الدراسة	طلاب الجامعة	4500	3	يوسف المحمد	0537777777	201910025	{"q1":{"label":"ما هي أهداف المبادرة؟","value":"تحسين جودة الحياة الطلابية وتطوير المهارات"},"q2":{"label":"كيف ستقيس نجاح المبادرة؟","value":"عدد المشاركين ومستوى الرضا وتحقيق الأهداف"},"q3":{"label":"ما هي الفئة المستهدفة؟","value":"طلاب الجامعة وأعضاء هيئة التدريس"}}	2026-05-19 15:52:59.052033	\N	\N
52	read the arabic one	تيست	cultural	مقبولة		شسش	11	براء خالدي			{"q0":{"label":"q0","value":"cultural"},"q1":{"label":"q1","value":"global"},"q2":{"label":"q2","value":"inspired"},"q4_ar":{"label":"q4_ar","value":"مبادرة الستين دهية"},"q4_en":{"label":"q4_en","value":"read the arabic one"},"q8":{"label":"q8","value":"11"},"q9":{"label":"q9","value":"تيست"},"q10":{"label":"q10","value":"شسش"},"q11":{"label":"q11","value":"شسشس"},"q12":{"label":"q12","value":"شسشسش"},"q13":{"label":"q13","value":"شسشسش"},"q14":{"label":"q14","value":"شسشسشس"},"q15":{"label":"q15","value":"2026-05-21"},"q16":{"label":"q16","value":"اشعار قبول التسجيل لضريبة القيمة المضافة-غير خاضع.pdf"}}	2026-05-19 16:03:25.259071	24	/objects/uploads/d914c86d-0e48-4ce2-a1e6-45cddadad9a0
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, first_name, last_name, email, phone, "position", password, created_at, student_id, role, gender, avatar_url, graduation_year, major, hours_term_261, hours_term_262, first_name_en, last_name_en) FROM stdin;
7	براء	خالدي	kfupm.baraa@gmail.com	+966543431311	\N	$2b$10$LcWV/TNYs3epO9k5QwKcwe/mRDWeK0Ng//5bt0/fVf5a0IsH0Xvoq	2026-04-21 18:06:51.334754	212213121	user	male	\N	2027	هندسة كهربائية	19	19	Baraa	Khaldi
8	براء	خالدي	aiokfupm@gmail.com	+966121212121	\N	$2b$10$iiuVZgG7IqJeKCD7qm2RiOsuAOK3zeIXjjWgkv5EGcmKam0aqD/VG	2026-04-22 11:57:21.73755	121212121	user	male	data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOEAAADhCAMAAAAJbSJIAAAAe1BMVEUMDA7///8AAAAGBgns7OwWFhhZWVmHh4fp6ekFBQgAAATJycr6+vrZ2dm7u7v8/PwnJyhTU1Td3d2tra3z8/O0tLScnJx+fn85OTrQ0NBCQkMQEBLCwsJ6entHR0gfHyChoaFiYmMxMTJtbW6UlJVoaGg1NTenp6eFhYXuKMbGAAAFGUlEQVR4nO2di1riSBBG9Q8REkFQbgoogjjM+z/hJog77EjSlzTpKvY/D9BfDp0Una7qys0NIYQQQgghhBBCCCGEEEIIIYQQQgghhBBCCGkB1HGJkQNdtz2Pd9U85v7jAudHfgx36VYk6eS2mgkSz3FzvL1UjJn6julHknZqDDuehhnSaeWYwgy9BkWyqxlTlGHPxxCY1/5q2g2LAPNUM6J6wxzPFQHmOgwTrCsDzFUYAru6vx71hsBH3VDqDYG7+gCj3LAIMPd2fkoNkY5t/aQZPtkYFgGmby8ozHBgNgRerQKMVsMiwAyc/JQZZtiuHP1UGSZI9s5+0gzvawyBrsUKRq9hsYLp+fhpMQQWrgFGlWGOkXuA0WSI9N3f7/b2pV1Bg+HDT0PfAHNkcIdMtCGw8Qww337e+5OtGAJv3gHm6NeynpthgtFDA7+XTQw/k+H05JqA/dDfL878mQ3H/14V8LtBgBk8xvKzNQQ+LfcoznEf0c/OMMOb9R6FND8bwwxJgwCzeo7rZzLcI8GyJsti9NvG9jMZvhcBxm2P4pSHRXw/k+HOkGWpYyXCz2To/wfx8EuGn8nQk2H8+PKHSxhOxcxfSXjDsYD4eUpgw+E+RsFMLUEN+/t1669/RgIaDvcjNKgwuhThDIv5E+gXzLA/hky/QIaT2Uje8/dNAMP+LJU6fyWNDSddtL0/6EZDw063/e1BRxoZdrqZdL9GhpNuLt/PVEFb6yf+/jyCjanU7hzl8xf7yq0BNq5b9b3XRMn8HUFlTfb5+XvVcn+eUDja5jyfPhTdn6cACxtHtX4lFo6q/UpQXwDU+1TuVwL8mlak0NTP3zeF47k04dX4lQDrv4u5YqTfL0oOjPtX7FeSYbQ/rldjp/8uRo71rH/FfiUAptfs97UgF7oFGgLg8+uFo184it6G8SIBPv5kRgVvhXqS/Ky+l7qd7UXhN/9Zm1c+j9cRc877fd2r2yuYx6y28mI4XSufxwypqTZWSnmFFwnSmcW+olrH4vmz8Ts4CiqzsCZHvnMoHV2JKrWwIMd25nK6rnR80+SI7d7RT5ljknrW3r9oiTkNck9K3h0b5Q8HkcrvnWiYA1bg2DiPH++YgSUBajGEz2OQeppYx2GsCFQTVc6j0D3VYHVtT59CHQPWJpa5DYGOQetLe3OBz2PgGmGBOf7gdd7iHC9Qq997FXWvXuS8Rfk8ipnHixgW9+pvMY6Gk11dj7fjL8q6PhEJD9PZtZFDf6S/6OxSCc+j8XQeFv7nRyczAfXD5jOk9n3KzjDcLWM72pwDNjSzrGcyS+PGHMuz3EvXDcf/OEaNq5bn8TOMzD0fK+nvIiZZrXsq5Fj4FBN/O75HKwhw6IvRrO1ANEfH3iZNWkf0p1GS5W79acoclb9icddHSJa79hhKsGzQI6pw3LatWG+4OnM51b3IrRiOW1b06fUFbBq8kMjqyV7dr23uHXIUdDM7ALx7dhzSYliEnGe/VY4sw9rel8WLlc8KQJHhoT2ku6Mqw0MHPteXDmWGZaN5xzat2gzdO2HKMrTr5w3cOaxyNBq6daTVaejStlyrYfliZbe1qtbwsMqx2VpVbGjxjRn1hoeQY3rpUG5oEXLUGxaO69qQI8vQ75td9V8skWbodzVFyKlcAbRveJlv51V/2KPtfZqb5bxbzbzJ9w/T8yPPl+Eu3vJKLvUNy0zKNywJIYQQQgghhBBCCCGEEEIIIYQQQgghhBBC/pf8A612UheYLh88AAAAAElFTkSuQmCC	2028	نظم معلومات	15	16	baraa	khaldi
9	شسشس	شسشسش	ASAS@GMAIL.COM	+966124151221	\N	$2b$10$hW0QSvwKwfacDM6XhgmhQeMJ2IMQ.yiSGBioP0UA.Lb304SbjaK5m	2026-04-22 12:32:55.441357	124121412	user	male	\N	2031	كيمياء	19	20	ASA	DASSA
12	تيتيت	وطووط	kfupm.bakshs@gmail.com	+966313316464	\N	$2b$10$0pygmLwU4AwBeTZ1bir9LO.vdAERENi78aDIjFBVKhzZX5SCR0mle	2026-04-22 16:27:48.951037	361694946	user	male	\N	2031	رياضيات	17	18	Mobile	JZ
24	براء	خالدي	kfupm.baraanew@gmail.com	+966333333333	\N	$2b$10$huE5y6x6HTBLDaOzJfXIw.5LEYoD75XA/GaChywkN2KCer5AN9p4S	2026-05-19 16:02:02.684959	221212111	user	male	\N	2026	كيمياء	20	19	Baraa	Khaldi
10			ASAS11@GMAIL.COM	+966111111144	قائد منغولي	$2b$10$1eTAQq/5kXnHws.OJDBfaugmLseaP/IJIRu5zuDpksk1xPzB5wtkS	2026-04-22 12:42:51.895904	144444444	user	male	\N	2028	اقتصاد	19	18	asqsq	sqsdff
11			ASAS113@GMAIL.COM	+966555555511	قائد منغوليqsaa	$2b$10$tNym6OvfgO07oV488wtmUu3.A1XMMTrUK4tEI3fjuOEtOnu0hfGi6	2026-04-22 12:43:47.283495	787777777	user	male	/objects/uploads/22243600-5cb3-474c-90bc-019e6d2d7e82	2028	اقتصاد	19	17	qws	qdas
13	براء	خالدي	buraq@gmail.com	+966578757947	test	$2b$10$hIAug1LPo7okJg.86PEdBOkupo358Y8TSQsD/FmKsXJxmI89iTHlG	2026-04-29 14:10:52.25933	000451818	user	male	\N	2030	رياضيات	13	16	Baraa	Khaldi
14	تيست	تيست	test@gmail.com	+966122123141	\N	$2b$10$6T73xUY25LJ9JWgjKI9nwOd9fd/wlQjDAYdab7xgEYb5F8jrcmE.C	2026-04-30 18:54:07.620971	454444444	user	male	\N	2026	فيزياء	17	16	test	test
15	تيست	تيست	test2@gmail.com	+966123333333	\N	$2b$10$oLIBSiwyKtLbQHMEBk8dyOFeo2pHRZfZ24apN658Abar8MU2vONgO	2026-04-30 20:18:47.987238	121314313	user	male	\N	2028	إدارة أعمال	19	19	baraa	khaldi
16	اختبار	سينك	sync_test_1777741980643@kfupm.edu.sa	+966500000000	\N	$2b$10$Qgzujds.C.tPv2RZU2irxOpweFpDQX275xq6DQsoIO64VSUA3Y/Si	2026-05-02 17:13:54.990236	S1777741980643	user	\N	\N	\N	CS	\N	\N	Test	Sync
17	إعادة	مزامنة	sync_retest_1777742354714@kfupm.edu.sa	+966542401567	\N	$2b$10$D9Gkaem3k06cU0Tsq.FdR.wQ0minfBUx0V7P9Z.LBlBTXhHAGoxyG	2026-05-02 17:20:01.665828	S1777742354714	user	\N	\N	\N	CS	\N	\N	ReTest	Sync
4	براء	الخلود	buraq@kfupm.edu.sa	0500000001	\N	$2b$12$rQMGzUU11y1AI31JCs5We.Zeewyym1jfyq30Ps0LS2HrDKZ8FbTzy	2026-04-20 12:06:16.640629	\N	super_admin	\N	\N	\N	\N	\N	\N		
5	أدمن	النظام	admin@kfupm.edu.sa	0500000002	\N	$2b$12$Y9b2eXtdqltX5hm34VzHt.vy2yCSjIrUDpbSgMG9VQ.3FWAtKYj0a	2026-04-20 12:06:16.640629	\N	admin	\N	\N	\N	\N	\N	\N		
6	مقيّم	تجريبي	evaluator_test@kfupm.edu.sa	0500000003	\N	$2b$12$rrYKL4AmEcJOpHt3KXdXveiBNFF7AsvorU/xHamUM9NwsFN5H7Dje	2026-04-20 12:06:16.640629	\N	evaluator	\N	\N	\N	\N	\N	\N		
19	براء	خالدي	baraa1122@gmail.com	+966888654433	\N	$2b$10$eKfIw3dBtIG4wxnfYwb5.uRevCNPV3AC0.Pu2ttqBHWCGENQ7R6z2	2026-05-03 07:41:01.127467	999999999	user	male	\N	2027	هندسة معمارية	13	19	baraa	khaldi
20	براء	خالدي	baraaa@gmail.com	+966999999999	\N	$2b$10$Lr1UVuDW90sNp3qiFfBAHu3xkpfchfsAE.Hm0yFkCnOqSJJHH97Z2	2026-05-03 20:14:10.941817	000000000	user	male	\N	2030	فيزياء	16	16	Baraa	Khaldi
1	براء	خالدي	baraa8818@gmail.com	0543431311	قائد فريق المالية	$2b$10$TqpI1XbjYRp45vv/9KaCGOIs04FQuowNv78pqHdwSfLzms99XD5aO	2026-04-18 16:27:37.538654	\N	\N	\N	\N	\N	\N	\N	\N		
2	براء	خالدي	baraa8818@gmail.com	+966121211212	\N	$2b$10$TqpI1XbjYRp45vv/9KaCGOIs04FQuowNv78pqHdwSfLzms99XD5aO	2026-04-18 17:07:08.358017	\N	\N	\N	\N	\N	\N	\N	\N		
21	براءءءء	خالديييي	baraa112233@gmail.com	+966012123131	\N	$2b$10$rKFsci3CbKKvK69TIFbrVOCKh7heTH4JyifBbM9QQQ9UbMMRhFaR.	2026-05-06 19:00:14.031775	333333333	user	male	\N	2028	نظم معلومات	18	20	baraa	asasa
22	عمر	الشمري	evaluator2@kfupm.edu.sa	0504567890	\N	$2b$12$KNKO80QwXP087Iu2ZsmEcu1WFX.IlKRCeGuu8tX5zV2FNtVGeXJAe	2026-05-19 15:52:58.106121	202012346	evaluator	\N	\N	\N	Engineering	\N	\N		
23	سارة	القحطاني	evaluator3@kfupm.edu.sa	0505678901	\N	$2b$12$YPAUT6lORWRGJ6YzA3QZHe1vzw3II5KOviYd1gUp74s5xHlbdo9Je	2026-05-19 15:52:58.701966	202012347	evaluator	\N	\N	\N	Business	\N	\N		
\.


--
-- Name: admin_audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.admin_audit_logs_id_seq', 17, true);


--
-- Name: evaluations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.evaluations_id_seq', 180, true);


--
-- Name: initiative_alerts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_alerts_id_seq', 4, true);


--
-- Name: initiative_budget_distributions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_budget_distributions_id_seq', 3, true);


--
-- Name: initiative_budget_sources_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_budget_sources_id_seq', 7, true);


--
-- Name: initiative_chat_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_chat_messages_id_seq', 19, true);


--
-- Name: initiative_dashboards_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_dashboards_id_seq', 6, true);


--
-- Name: initiative_deliverable_submissions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_deliverable_submissions_id_seq', 2, true);


--
-- Name: initiative_deliverables_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_deliverables_id_seq', 4, true);


--
-- Name: initiative_drafts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_drafts_id_seq', 5, true);


--
-- Name: initiative_finance_entries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_finance_entries_id_seq', 19, true);


--
-- Name: initiative_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_logs_id_seq', 122, true);


--
-- Name: initiative_members_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_members_id_seq', 11, true);


--
-- Name: initiative_notes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_notes_id_seq', 3, true);


--
-- Name: initiative_phases_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_phases_id_seq', 9, true);


--
-- Name: initiative_resources_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_resources_id_seq', 1, false);


--
-- Name: initiative_tasks_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_tasks_id_seq', 23, true);


--
-- Name: initiative_team_positions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiative_team_positions_id_seq', 21, true);


--
-- Name: initiatives_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.initiatives_id_seq', 52, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 24, true);


--
-- Name: admin_audit_logs admin_audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_audit_logs
    ADD CONSTRAINT admin_audit_logs_pkey PRIMARY KEY (id);


--
-- Name: initiative_budget_distributions budget_dist_uniq; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_distributions
    ADD CONSTRAINT budget_dist_uniq UNIQUE (dashboard_id, category);


--
-- Name: initiative_deliverable_submissions deliverable_submission_uniq; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverable_submissions
    ADD CONSTRAINT deliverable_submission_uniq UNIQUE (deliverable_id, dashboard_id);


--
-- Name: evaluations eval_uniq; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evaluations
    ADD CONSTRAINT eval_uniq UNIQUE (initiative_id, evaluator_id, question_key);


--
-- Name: evaluations evaluations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evaluations
    ADD CONSTRAINT evaluations_pkey PRIMARY KEY (id);


--
-- Name: initiative_alerts initiative_alerts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_alerts
    ADD CONSTRAINT initiative_alerts_pkey PRIMARY KEY (id);


--
-- Name: initiative_budget_distributions initiative_budget_distributions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_distributions
    ADD CONSTRAINT initiative_budget_distributions_pkey PRIMARY KEY (id);


--
-- Name: initiative_budget_sources initiative_budget_sources_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_sources
    ADD CONSTRAINT initiative_budget_sources_pkey PRIMARY KEY (id);


--
-- Name: initiative_chat_messages initiative_chat_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_chat_messages
    ADD CONSTRAINT initiative_chat_messages_pkey PRIMARY KEY (id);


--
-- Name: initiative_dashboards initiative_dashboards_initiative_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_dashboards
    ADD CONSTRAINT initiative_dashboards_initiative_id_unique UNIQUE (initiative_id);


--
-- Name: initiative_dashboards initiative_dashboards_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_dashboards
    ADD CONSTRAINT initiative_dashboards_pkey PRIMARY KEY (id);


--
-- Name: initiative_dashboards initiative_dashboards_slug_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_dashboards
    ADD CONSTRAINT initiative_dashboards_slug_unique UNIQUE (slug);


--
-- Name: initiative_deliverable_submissions initiative_deliverable_submissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverable_submissions
    ADD CONSTRAINT initiative_deliverable_submissions_pkey PRIMARY KEY (id);


--
-- Name: initiative_deliverables initiative_deliverables_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverables
    ADD CONSTRAINT initiative_deliverables_pkey PRIMARY KEY (id);


--
-- Name: initiative_drafts initiative_drafts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_drafts
    ADD CONSTRAINT initiative_drafts_pkey PRIMARY KEY (id);


--
-- Name: initiative_drafts initiative_drafts_user_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_drafts
    ADD CONSTRAINT initiative_drafts_user_id_unique UNIQUE (user_id);


--
-- Name: initiative_finance_entries initiative_finance_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_finance_entries
    ADD CONSTRAINT initiative_finance_entries_pkey PRIMARY KEY (id);


--
-- Name: initiative_logs initiative_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_logs
    ADD CONSTRAINT initiative_logs_pkey PRIMARY KEY (id);


--
-- Name: initiative_members initiative_members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_members
    ADD CONSTRAINT initiative_members_pkey PRIMARY KEY (id);


--
-- Name: initiative_notes initiative_notes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_notes
    ADD CONSTRAINT initiative_notes_pkey PRIMARY KEY (id);


--
-- Name: initiative_phases initiative_phases_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_phases
    ADD CONSTRAINT initiative_phases_pkey PRIMARY KEY (id);


--
-- Name: initiative_resources initiative_resources_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_resources
    ADD CONSTRAINT initiative_resources_pkey PRIMARY KEY (id);


--
-- Name: initiative_tasks initiative_tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_tasks
    ADD CONSTRAINT initiative_tasks_pkey PRIMARY KEY (id);


--
-- Name: initiative_team_positions initiative_team_positions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_team_positions
    ADD CONSTRAINT initiative_team_positions_pkey PRIMARY KEY (id);


--
-- Name: initiatives initiatives_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiatives
    ADD CONSTRAINT initiatives_pkey PRIMARY KEY (id);


--
-- Name: initiative_members member_uniq; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_members
    ADD CONSTRAINT member_uniq UNIQUE (dashboard_id, user_id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_student_id_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_student_id_unique UNIQUE (student_id);


--
-- Name: admin_audit_logs admin_audit_logs_actor_admin_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.admin_audit_logs
    ADD CONSTRAINT admin_audit_logs_actor_admin_id_users_id_fk FOREIGN KEY (actor_admin_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: evaluations evaluations_evaluator_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evaluations
    ADD CONSTRAINT evaluations_evaluator_id_users_id_fk FOREIGN KEY (evaluator_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: evaluations evaluations_initiative_id_initiatives_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.evaluations
    ADD CONSTRAINT evaluations_initiative_id_initiatives_id_fk FOREIGN KEY (initiative_id) REFERENCES public.initiatives(id) ON DELETE CASCADE;


--
-- Name: initiative_alerts initiative_alerts_created_by_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_alerts
    ADD CONSTRAINT initiative_alerts_created_by_user_id_users_id_fk FOREIGN KEY (created_by_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_alerts initiative_alerts_dashboard_id_initiative_dashboards_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_alerts
    ADD CONSTRAINT initiative_alerts_dashboard_id_initiative_dashboards_id_fk FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_alerts initiative_alerts_resolved_by_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_alerts
    ADD CONSTRAINT initiative_alerts_resolved_by_user_id_users_id_fk FOREIGN KEY (resolved_by_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_budget_distributions initiative_budget_distributions_dashboard_id_initiative_dashboa; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_distributions
    ADD CONSTRAINT initiative_budget_distributions_dashboard_id_initiative_dashboa FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_budget_distributions initiative_budget_distributions_set_by_admin_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_distributions
    ADD CONSTRAINT initiative_budget_distributions_set_by_admin_id_users_id_fk FOREIGN KEY (set_by_admin_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_budget_sources initiative_budget_sources_added_by_admin_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_sources
    ADD CONSTRAINT initiative_budget_sources_added_by_admin_id_users_id_fk FOREIGN KEY (added_by_admin_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_budget_sources initiative_budget_sources_dashboard_id_initiative_dashboards_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_budget_sources
    ADD CONSTRAINT initiative_budget_sources_dashboard_id_initiative_dashboards_id FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_chat_messages initiative_chat_messages_dashboard_id_initiative_dashboards_id_; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_chat_messages
    ADD CONSTRAINT initiative_chat_messages_dashboard_id_initiative_dashboards_id_ FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_chat_messages initiative_chat_messages_sender_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_chat_messages
    ADD CONSTRAINT initiative_chat_messages_sender_id_users_id_fk FOREIGN KEY (sender_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_dashboards initiative_dashboards_initiative_id_initiatives_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_dashboards
    ADD CONSTRAINT initiative_dashboards_initiative_id_initiatives_id_fk FOREIGN KEY (initiative_id) REFERENCES public.initiatives(id) ON DELETE CASCADE;


--
-- Name: initiative_dashboards initiative_dashboards_reviewed_by_admin_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_dashboards
    ADD CONSTRAINT initiative_dashboards_reviewed_by_admin_id_users_id_fk FOREIGN KEY (reviewed_by_admin_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_deliverable_submissions initiative_deliverable_submissions_dashboard_id_initiative_dash; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverable_submissions
    ADD CONSTRAINT initiative_deliverable_submissions_dashboard_id_initiative_dash FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_deliverable_submissions initiative_deliverable_submissions_deliverable_id_initiative_de; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverable_submissions
    ADD CONSTRAINT initiative_deliverable_submissions_deliverable_id_initiative_de FOREIGN KEY (deliverable_id) REFERENCES public.initiative_deliverables(id) ON DELETE CASCADE;


--
-- Name: initiative_deliverable_submissions initiative_deliverable_submissions_reviewed_by_admin_id_users_i; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverable_submissions
    ADD CONSTRAINT initiative_deliverable_submissions_reviewed_by_admin_id_users_i FOREIGN KEY (reviewed_by_admin_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_deliverables initiative_deliverables_created_by_admin_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverables
    ADD CONSTRAINT initiative_deliverables_created_by_admin_id_users_id_fk FOREIGN KEY (created_by_admin_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_deliverables initiative_deliverables_dashboard_id_initiative_dashboards_id_f; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_deliverables
    ADD CONSTRAINT initiative_deliverables_dashboard_id_initiative_dashboards_id_f FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_drafts initiative_drafts_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_drafts
    ADD CONSTRAINT initiative_drafts_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: initiative_finance_entries initiative_finance_entries_created_by_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_finance_entries
    ADD CONSTRAINT initiative_finance_entries_created_by_user_id_users_id_fk FOREIGN KEY (created_by_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_finance_entries initiative_finance_entries_dashboard_id_initiative_dashboards_i; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_finance_entries
    ADD CONSTRAINT initiative_finance_entries_dashboard_id_initiative_dashboards_i FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_finance_entries initiative_finance_entries_phase_id_initiative_phases_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_finance_entries
    ADD CONSTRAINT initiative_finance_entries_phase_id_initiative_phases_id_fk FOREIGN KEY (phase_id) REFERENCES public.initiative_phases(id) ON DELETE SET NULL;


--
-- Name: initiative_finance_entries initiative_finance_entries_updated_by_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_finance_entries
    ADD CONSTRAINT initiative_finance_entries_updated_by_user_id_users_id_fk FOREIGN KEY (updated_by_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_logs initiative_logs_actor_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_logs
    ADD CONSTRAINT initiative_logs_actor_user_id_users_id_fk FOREIGN KEY (actor_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_logs initiative_logs_dashboard_id_initiative_dashboards_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_logs
    ADD CONSTRAINT initiative_logs_dashboard_id_initiative_dashboards_id_fk FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_members initiative_members_dashboard_id_initiative_dashboards_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_members
    ADD CONSTRAINT initiative_members_dashboard_id_initiative_dashboards_id_fk FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_members initiative_members_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_members
    ADD CONSTRAINT initiative_members_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: initiative_notes initiative_notes_author_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_notes
    ADD CONSTRAINT initiative_notes_author_id_users_id_fk FOREIGN KEY (author_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_notes initiative_notes_dashboard_id_initiative_dashboards_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_notes
    ADD CONSTRAINT initiative_notes_dashboard_id_initiative_dashboards_id_fk FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_phases initiative_phases_dashboard_id_initiative_dashboards_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_phases
    ADD CONSTRAINT initiative_phases_dashboard_id_initiative_dashboards_id_fk FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_resources initiative_resources_dashboard_id_initiative_dashboards_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_resources
    ADD CONSTRAINT initiative_resources_dashboard_id_initiative_dashboards_id_fk FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_tasks initiative_tasks_assigned_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_tasks
    ADD CONSTRAINT initiative_tasks_assigned_user_id_users_id_fk FOREIGN KEY (assigned_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_tasks initiative_tasks_dashboard_id_initiative_dashboards_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_tasks
    ADD CONSTRAINT initiative_tasks_dashboard_id_initiative_dashboards_id_fk FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiative_tasks initiative_tasks_finance_entry_id_initiative_finance_entries_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_tasks
    ADD CONSTRAINT initiative_tasks_finance_entry_id_initiative_finance_entries_id FOREIGN KEY (finance_entry_id) REFERENCES public.initiative_finance_entries(id) ON DELETE SET NULL;


--
-- Name: initiative_tasks initiative_tasks_phase_id_initiative_phases_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_tasks
    ADD CONSTRAINT initiative_tasks_phase_id_initiative_phases_id_fk FOREIGN KEY (phase_id) REFERENCES public.initiative_phases(id) ON DELETE CASCADE;


--
-- Name: initiative_team_positions initiative_team_positions_assigned_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_team_positions
    ADD CONSTRAINT initiative_team_positions_assigned_user_id_users_id_fk FOREIGN KEY (assigned_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: initiative_team_positions initiative_team_positions_dashboard_id_initiative_dashboards_id; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiative_team_positions
    ADD CONSTRAINT initiative_team_positions_dashboard_id_initiative_dashboards_id FOREIGN KEY (dashboard_id) REFERENCES public.initiative_dashboards(id) ON DELETE CASCADE;


--
-- Name: initiatives initiatives_user_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.initiatives
    ADD CONSTRAINT initiatives_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict mMwB0wQRON5RwwhLLmfzD6jw5g16ZWKEBYBqrepzHNWdsh3sO2vthTTfu8enXP1

