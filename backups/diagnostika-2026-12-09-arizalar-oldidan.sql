--
-- PostgreSQL database dump
--

\restrict 5eOz9hVni7ciV3pun4nzWkxEXT2ZpPRxpHAjpIiz5xKWDn1Qoc0M8bY6zFzm5fu

-- Dumped from database version 16.16
-- Dumped by pg_dump version 16.16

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
-- Name: benchmarks; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.benchmarks (
    industry text NOT NULL,
    key text NOT NULL,
    past numeric NOT NULL,
    ortacha numeric NOT NULL,
    yaxshi numeric NOT NULL,
    ship numeric NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.benchmarks OWNER TO diagnostika;

--
-- Name: content_items; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.content_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    diag_id uuid NOT NULL,
    kind text DEFAULT 'plan'::text NOT NULL,
    day date,
    "time" text DEFAULT ''::text NOT NULL,
    goal text DEFAULT ''::text NOT NULL,
    ctype text DEFAULT ''::text NOT NULL,
    vtype text DEFAULT ''::text NOT NULL,
    format text DEFAULT ''::text NOT NULL,
    status text DEFAULT ''::text NOT NULL,
    title text DEFAULT ''::text NOT NULL,
    hook text DEFAULT ''::text NOT NULL,
    script text DEFAULT ''::text NOT NULL,
    cta text DEFAULT ''::text NOT NULL,
    ref text DEFAULT ''::text NOT NULL,
    link text DEFAULT ''::text NOT NULL,
    owner text DEFAULT ''::text NOT NULL,
    score numeric,
    views numeric,
    comments numeric,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT content_items_kind_check CHECK ((kind = ANY (ARRAY['plan'::text, 'idea'::text])))
);


ALTER TABLE public.content_items OWNER TO diagnostika;

--
-- Name: diagnostics; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.diagnostics (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    cjm jsonb DEFAULT '{}'::jsonb NOT NULL,
    ejm jsonb DEFAULT '{}'::jsonb NOT NULL,
    funnel jsonb DEFAULT '{}'::jsonb NOT NULL,
    sim jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    prices jsonb DEFAULT '{}'::jsonb NOT NULL,
    contract jsonb DEFAULT '{}'::jsonb NOT NULL,
    share_token text,
    created_by uuid,
    ssp jsonb DEFAULT '{}'::jsonb NOT NULL,
    pm jsonb DEFAULT '{}'::jsonb NOT NULL,
    fin jsonb DEFAULT '{}'::jsonb NOT NULL,
    mkt jsonb DEFAULT '{}'::jsonb NOT NULL,
    tier text,
    tier_request jsonb
);


ALTER TABLE public.diagnostics OWNER TO diagnostika;

--
-- Name: directions; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.directions (
    key text NOT NULL,
    name text NOT NULL,
    sort integer DEFAULT 0 NOT NULL
);


ALTER TABLE public.directions OWNER TO diagnostika;

--
-- Name: history; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.history (
    id bigint NOT NULL,
    diag_id uuid NOT NULL,
    user_id uuid,
    at timestamp with time zone DEFAULT now() NOT NULL,
    answers integer DEFAULT 0 NOT NULL,
    what text DEFAULT ''::text NOT NULL
);


ALTER TABLE public.history OWNER TO diagnostika;

--
-- Name: history_id_seq; Type: SEQUENCE; Schema: public; Owner: diagnostika
--

CREATE SEQUENCE public.history_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.history_id_seq OWNER TO diagnostika;

--
-- Name: history_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: diagnostika
--

ALTER SEQUENCE public.history_id_seq OWNED BY public.history.id;


--
-- Name: members; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.members (
    diag_id uuid NOT NULL,
    user_id uuid NOT NULL,
    role text NOT NULL,
    blocks jsonb,
    CONSTRAINT members_role_check CHECK ((role = ANY (ARRAY['pm'::text, 'pm_yordamchi'::text, 'shogird'::text, 'kuzatuvchi'::text, 'egasi'::text])))
);


ALTER TABLE public.members OWNER TO diagnostika;

--
-- Name: payouts; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.payouts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    diag_id uuid NOT NULL,
    user_id uuid NOT NULL,
    dir text DEFAULT ''::text NOT NULL,
    work text DEFAULT ''::text NOT NULL,
    amount numeric DEFAULT 0 NOT NULL,
    paid boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.payouts OWNER TO diagnostika;

--
-- Name: q_overrides; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.q_overrides (
    id bigint NOT NULL,
    kind text NOT NULL,
    op text NOT NULL,
    loc jsonb DEFAULT '{}'::jsonb NOT NULL,
    data jsonb DEFAULT '{}'::jsonb NOT NULL,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT q_overrides_kind_check CHECK ((kind = ANY (ARRAY['cjm'::text, 'ejm'::text]))),
    CONSTRAINT q_overrides_op_check CHECK ((op = ANY (ARRAY['edit'::text, 'addq'::text, 'addsub'::text, 'addblock'::text])))
);


ALTER TABLE public.q_overrides OWNER TO diagnostika;

--
-- Name: q_overrides_id_seq; Type: SEQUENCE; Schema: public; Owner: diagnostika
--

CREATE SEQUENCE public.q_overrides_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.q_overrides_id_seq OWNER TO diagnostika;

--
-- Name: q_overrides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: diagnostika
--

ALTER SEQUENCE public.q_overrides_id_seq OWNED BY public.q_overrides.id;


--
-- Name: service_prices; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.service_prices (
    key text NOT NULL,
    price numeric NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.service_prices OWNER TO diagnostika;

--
-- Name: sessions; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.sessions (
    token_hash text NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL
);


ALTER TABLE public.sessions OWNER TO diagnostika;

--
-- Name: settings; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.settings (
    key text NOT NULL,
    value jsonb NOT NULL,
    updated_by uuid,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.settings OWNER TO diagnostika;

--
-- Name: snapshots; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.snapshots (
    diag_id uuid NOT NULL,
    day date NOT NULL,
    data jsonb NOT NULL
);


ALTER TABLE public.snapshots OWNER TO diagnostika;

--
-- Name: ssp_facts; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.ssp_facts (
    diag_id uuid NOT NULL,
    row_id text NOT NULL,
    day date NOT NULL,
    value numeric NOT NULL,
    user_id uuid,
    at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.ssp_facts OWNER TO diagnostika;

--
-- Name: tasks; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.tasks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    diag_id uuid NOT NULL,
    sort double precision DEFAULT 0 NOT NULL,
    title text NOT NULL,
    dir text DEFAULT ''::text NOT NULL,
    r text DEFAULT ''::text NOT NULL,
    a text DEFAULT ''::text NOT NULL,
    c text DEFAULT ''::text NOT NULL,
    i text DEFAULT ''::text NOT NULL,
    start_day date,
    end_day date,
    status text DEFAULT 'Reja'::text NOT NULL,
    weight integer,
    note text DEFAULT ''::text NOT NULL,
    link text DEFAULT ''::text NOT NULL,
    done_day date,
    src text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT tasks_status_check CHECK ((status = ANY (ARRAY['Reja'::text, 'Jarayonda'::text, 'Tekshiruvda'::text, 'Tayyor'::text])))
);


ALTER TABLE public.tasks OWNER TO diagnostika;

--
-- Name: users; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    login text NOT NULL,
    name text NOT NULL,
    pass_hash text NOT NULL,
    role text NOT NULL,
    dirs jsonb DEFAULT '[]'::jsonb NOT NULL,
    perms jsonb DEFAULT '[]'::jsonb NOT NULL,
    active boolean DEFAULT true NOT NULL,
    must_change boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    phone text,
    CONSTRAINT users_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'rahbar'::text, 'yordamchi'::text, 'pm'::text, 'pm_yordamchi'::text, 'shogird'::text, 'xodim'::text, 'ega'::text])))
);


ALTER TABLE public.users OWNER TO diagnostika;

--
-- Name: history id; Type: DEFAULT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.history ALTER COLUMN id SET DEFAULT nextval('public.history_id_seq'::regclass);


--
-- Name: q_overrides id; Type: DEFAULT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.q_overrides ALTER COLUMN id SET DEFAULT nextval('public.q_overrides_id_seq'::regclass);


--
-- Data for Name: benchmarks; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.benchmarks (industry, key, past, ortacha, yaxshi, ship, updated_at) FROM stdin;
universal	kliklar	1	2	3	5	2026-11-11 09:34:36.315067+00
universal	qiziqish	15	25	35	45	2026-11-11 09:34:36.315067+00
universal	murojaat	20	30	40	50	2026-11-11 09:34:36.315067+00
universal	diagnostika	15	30	45	60	2026-11-11 09:34:36.315067+00
universal	shartnoma	20	30	40	55	2026-11-11 09:34:36.315067+00
universal	qayta	75	85	92	97	2026-11-11 09:34:36.315067+00
universal	tavsiya	0.5	1.5	3	5	2026-11-11 09:34:36.315067+00
oquv	kliklar	1	2	3	5	2026-11-12 04:19:05.261103+00
oquv	qiziqish	15	25	35	45	2026-11-12 04:19:05.261103+00
oquv	murojaat	20	30	40	50	2026-11-12 04:19:05.261103+00
oquv	diagnostika	15	30	45	60	2026-11-12 04:19:05.261103+00
oquv	shartnoma	20	30	40	55	2026-11-12 04:19:05.261103+00
oquv	qayta	75	85	92	97	2026-11-12 04:19:05.261103+00
oquv	tavsiya	0.5	1.5	3	5	2026-11-12 04:19:05.261103+00
\.


--
-- Data for Name: content_items; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.content_items (id, diag_id, kind, day, "time", goal, ctype, vtype, format, status, title, hook, script, cta, ref, link, owner, score, views, comments, created_by, created_at, updated_at) FROM stdin;
d2d53c80-2d72-4ad5-9dce-1f0db252e025	a174bbe9-cff6-4a80-82d9-3de32084c7cd	plan	2026-11-16		Tanilish	Expertniy	Montaj reels	Podcast	Ssenariy yozilgan	To'y	xcvzxcvx	zxcv zvzv	xcxcxcv			Nigina	2	\N	\N	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 10:04:27.684777+00	2026-11-12 10:04:55.641898+00
\.


--
-- Data for Name: diagnostics; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.diagnostics (id, name, cjm, ejm, funnel, sim, created_at, updated_at, prices, contract, share_token, created_by, ssp, pm, fin, mkt, tier, tier_request) FROM stdin;
a174bbe9-cff6-4a80-82d9-3de32084c7cd	Bolajon xususiy maktabi — 2026 noyabr	{"v": 1, "ans": {"B01-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "«Nega aynan Bolajon?» degan savolga aniq javob yo‘q"}, "B03-0-4": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-0": {"v": "HA", "ev": "Screenshot", "note": "Instagram sahifa faol, ≈ 11 000 obunachi"}, "B03-2-1": {"v": "HA", "ev": "Screenshot", "note": "Business account yoqilgan"}, "B03-2-2": {"v": "HA", "ev": "Screenshot", "note": "Bio to‘liq: yosh, sinflar, manzil"}, "B03-2-3": {"v": "HA", "ev": "Screenshot", "note": "Telefon, manzil va Telegram profilda bor"}, "B03-2-4": {"v": "HA", "ev": "Screenshot", "note": "Highlightlar bir xil dizaynda"}, "B03-2-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-2-6": {"v": "HA", "ev": "Screenshot", "note": "Haftasiga 4–5 ta post"}, "B03-2-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-2-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-2-9": {"v": "HA", "ev": "Screenshot", "note": "Postlarda «Direktga yozing» chaqiruvi bor"}, "B03-3-0": {"v": "HA", "ev": "Screenshot", "note": "Telegram kanal ≈ 600 obunachi"}, "B03-3-1": {"v": "HA", "ev": "Screenshot", "note": "Nom, logotip, tavsif bor"}, "B03-3-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Veb-sayt yo‘q"}, "B03-4-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-5-0": {"v": "HA", "ev": "Screenshot", "note": "Google Maps’da bor: reyting 4.6, 41 ta sharh"}, "B03-5-1": {"v": "HA", "ev": "Screenshot", "note": "Manzil, telefon, ish vaqti to‘g‘ri"}, "B03-5-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-5-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-5-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-5-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-5-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-7-0": {"v": "HA", "ev": "Screenshot", "note": "Meta Ads har oy ishlaydi"}, "B03-7-1": {"v": "HA", "ev": "Statistika", "note": "Reklama byudjeti ≈ 8 mln so‘m/oy (namunaviy)"}, "B03-7-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-7-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Reklama to‘lanadi, lekin bitta murojaat narxi va undan nechta shartnoma chiqqani hisoblanmaydi"}, "B03-7-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Bitta o‘quvchini jalb qilish narxi noma’lum"}, "B03-7-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-7-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-7-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": "Ota-onalar fikri faqat Instagram izohlarida"}, "B04-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Bolalar natijalari (o‘qish tezligi, ingliz tili) ko‘rsatilmaydi"}, "B04-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Instagram xabarlari SMM mutaxassisida, qo‘ng‘iroqlar administratorda — bitta joyda emas"}, "B05-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Instagram xabarlariga 3–24 soatda javob beriladi, kechqurun va dam olish kunlari javob yo‘q"}, "B05-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Ish vaqtidan keyin kelgan xabarlarga ertasi kuni javob beriladi yoki umuman berilmaydi"}, "B05-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Javobsiz qolgan xabarlar sanalmaydi"}, "B05-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "CRM yo‘q. Murojaatlar Instagram chatlarida qolib ketadi"}, "B05-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Nega ota-ona kelmagani yozilmaydi"}, "B05-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Skript yo‘q, birinchi savolga narx aytiladi va suhbat tugaydi"}, "B05-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Maktabni ko‘rib ketganlarga qayta qo‘ng‘iroq qilinmaydi"}, "B05-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-4-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-3": {"v": "HA", "ev": "Statistika", "note": "Oylik to‘lov 2,5 mln so‘m (namunaviy)"}, "B05-4-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "To‘lov Click/Payme, shartnoma o‘sha kuni"}, "B06-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-5": {"v": "HA", "ev": "Shartnoma", "note": "Ikkinchi farzand uchun 15% chegirma"}, "B07-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "O‘quv yili davomida ≈ 20% o‘quvchi ketadi (taxmin), hisob yo‘q"}, "B07-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Ketgan oilalardan sabab so‘ralmaydi"}, "B07-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Tavsiya dasturi yo‘q"}, "B08-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-1-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-2-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-5": {"v": "HA", "ev": "Tasdiqlangan hujjat", "note": "Maktabning alohida hisob raqami bor"}, "B10-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-2-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-2-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-3-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-3-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-3-3": {"v": "HA", "ev": "Shartnoma", "note": "Shartnomada to‘lov muddati belgilangan"}, "B11-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B11-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B11-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B11-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-2": {"v": "HA", "ev": "Screenshot", "note": "SMM mutaxassisi post matnlarini AI bilan tayyorlaydi"}, "B11-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B12-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B12-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-0": {"v": "HA", "ev": "Tasdiqlangan hujjat", "note": "Davlat standarti + ingliz tili va mental arifmetika dasturi"}, "IND-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Sinov dars stsenariysi yo‘q"}, "IND-0-5": {"v": "HA", "ev": "Google Sheets / dashboard", "note": "Davomat Google Sheets’da yuritiladi"}, "IND-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "O‘quvchi ketish sabablari yozilmaydi"}, "IND-0-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-2-10": {"v": "HA", "ev": "Screenshot", "note": "SMM mutaxassisi qamrovni oyma-oy yozib boradi"}, "B03-2-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-10": {"v": "N/A", "ev": "Dalil yo‘q", "note": "Maktab uchun qo‘llanilmaydi"}, "IND-0-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}}, "ind": "oquv", "screen": "audit", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "12 oy ichida yangi shartnomalarni oyiga 7 tadan 21 taga yetkazish (3 barobar), o‘quvchilarni 140 dan 225 ga yetkazish", "name": "Bolajon xususiy maktabi", "check": "2 500 000 so‘m/oy (namunaviy)", "model": "B2C", "pains": "1. Reklamaga har oy pul ketadi, Instagramga ko‘p yozishadi, lekin shartnoma kam — oyiga 6–7 ta\\n2. Instagram xabarlariga kech javob beriladi, ko‘p ota-ona javobsiz qoladi\\n3. O‘quv yili o‘rtasida o‘quvchilar ketadi (yiliga ≈ 20%), sababi noma’lum", "staff": "26 (16 o‘qituvchi va tarbiyachi, 10 ma’muriy-texnik xodim)", "years": "4", "region": "Toshkent shahri", "auditor": "Tizim Markaz", "clients": "140 o‘quvchi (sig‘im — 240 o‘rin)", "revenue": "≈ 350 mln so‘m/oy (namunaviy)", "branches": "1", "channels": "Instagram (faol, target reklama), Telegram kanal, Click/Payme orqali to‘lov, tanishlar tavsiyasi", "industry": "Ta’lim — xususiy boshlang‘ich maktab (tayyorlov guruhi + 1–4-sinf)", "products": "Maktabga tayyorlov guruhi (5–6 yosh), 1–4-sinf, ingliz tili, mental arifmetika, to‘liq kun rejimi, yozgi lager"}, "curBlock": "B01", "discount": 0, "services": {"SRV_AI": true, "SRV_JD": true, "SRV_CJM": true, "SRV_CRM": true, "SRV_FIN": true, "SRV_KPI": true, "SRV_LID": true, "SRV_NPS": true, "SRV_OKR": true, "SRV_ONB": true, "SRV_REP": false, "SRV_RET": true, "SRV_SOP": true, "SRV_WEB": false, "SRV_RISK": false, "SRV_SWOT": true, "SRV_MEDIA": true, "SRV_MIJOZ": true, "SRV_STRAT": true, "SRV_SKRIPT": true, "SRV_TAKTIK": true, "SRV_KONTENT": true, "SRV_RAQOBAT": true, "SRV_CHATPLACE": true}}	{"v": 1, "ans": {"B01-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Vakansiyalarda maosh ko‘rsatilmaydi"}, "B01-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-1-4": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-1-8": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-2-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-2-7": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-2-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-0-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Suhbatda KPI tushuntirilmaydi, chunki KPI yo‘q"}, "B02-1-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-5": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-1-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-1-9": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-2-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-2-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-9": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-1-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "O‘qituvchi va administratorlar uchun KPI yo‘q"}, "B04-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-0": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-1-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "O‘quvchini saqlab qolish xodimlar KPIsiga kirmaydi"}, "B04-3-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-4-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-4-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-4-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-3": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B05-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Xodimlar almashinuvi hisoblanmaydi (tarbiyachilar tez-tez almashadi — taxmin)"}, "B05-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-0": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B05-3-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-3-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B05-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-4": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B05-3-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-3-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B05-3-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B05-3-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-0-4": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-0-6": {"v": "HA", "ev": "Shartnoma", "note": "Mehnat shartnomalari yagona namunada"}, "B06-0-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-9": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-1-0": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-1-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-2-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-2-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-2-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-2-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-2-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-1-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B08-0-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "SMM va administrator matnlarni AI bilan tayyorlaydi"}, "B08-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B08-0-6": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B08-0-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B08-0-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B08-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-0": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-6": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-1-6": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-0": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-5": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-2-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-9": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-0-10": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-11": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-15": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-0-16": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-17": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-18": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-0-19": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-20": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-21": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-1-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-10": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-12": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-14": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-15": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-16": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-17": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-18": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-19": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-10": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-11": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-0-12": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-10": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-3-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-12": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-13": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-13": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-10": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-3-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-12": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-3-13": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-15": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-16": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-17": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-18": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-3-19": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-20": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-21": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-3-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-3-12": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-13": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B05-3-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-10": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-0-11": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-0-13": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B08-0-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B08-0-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-10": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-14": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-15": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-16": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-17": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-18": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-19": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-1-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-1-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-1-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}}, "ind": "oquv", "screen": "dash", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "Qabul (sotuv) xodimini KPI bilan yollash, onboarding va xodimlarni ushlab qolish tizimini joriy qilish", "name": "Bolajon xususiy maktabi", "check": "2 500 000 so‘m/oy (namunaviy)", "model": "B2C", "pains": "1. Tarbiyachi va o‘qituvchilar tez-tez almashadi\\n2. Xodimlar uchun KPI va baholash tizimi yo‘q\\n3. Administrator va SMM mutaxassisi sotuvga o‘qitilmagan", "staff": "26 (16 o‘qituvchi va tarbiyachi, 10 ma’muriy-texnik xodim)", "years": "4", "region": "Toshkent shahri", "auditor": "Tizim Markaz", "clients": "140 o‘quvchi (sig‘im — 240 o‘rin)", "revenue": "≈ 350 mln so‘m/oy (namunaviy)", "branches": "1", "channels": "Instagram (faol, target reklama), Telegram kanal, Click/Payme orqali to‘lov, tanishlar tavsiyasi", "industry": "Ta’lim — xususiy boshlang‘ich maktab (tayyorlov guruhi + 1–4-sinf)", "products": "Maktabga tayyorlov guruhi (5–6 yosh), 1–4-sinf, ingliz tili, mental arifmetika, to‘liq kun rejimi, yozgi lager"}, "curBlock": "B01", "discount": 0, "services": {"SRV_AI": false, "SRV_KPI": true, "SRV_SOP": false, "SRV_JALB": false, "SRV_MIJOZ": false, "SRV_NATIJA": false, "SRV_HRHUJJAT": true, "SRV_QONIQISH": false, "SRV_SARALASH": true, "SRV_MADANIYAT": false, "SRV_RAHBARLIK": false, "SRV_RETENTION": true, "SRV_VAKANSIYA": true, "SRV_ONBOARDING": true, "SRV_MOTIVATSIYA": false, "SRV_RIVOJLANISH": false}}	{"u": {"qayta": 1, "kliklar": 1.2, "tavsiya": 1.5, "murojaat": 0.4, "qiziqish": 0.3, "shartnoma": 0.5, "diagnostika": 0.5, "xabardorlik": 4}, "vals": {"qayta": 1, "kliklar": 6000, "tavsiya": 5, "murojaat": 460, "qiziqish": 1300, "shartnoma": 40, "diagnostika": 103, "xabardorlik": 90000}, "price": 3200000, "labels": {"qayta": "Qayta sotuv", "kliklar": "Sahifaga kirgan", "tavsiya": "Tavsiya orqali kelgan", "murojaat": "Murojaat (yozgan / qo‘ng‘iroq)", "qiziqish": "Qiziqgan (yozgan)", "shartnoma": "Shartnoma", "diagnostika": "Maktabga kelgan / sinov dars", "xabardorlik": "Reklama/postni ko‘rgan"}, "target": {"goal": 500, "mode": "manual", "level": "ortacha", "locks": {"qayta": 10, "tavsiya": 5}, "rates": {}, "months": 3, "values": {"qayta": 10, "kliklar": 22536, "tavsiya": 5, "murojaat": 1690, "qiziqish": 5634, "shartnoma": 152, "diagnostika": 507, "xabardorlik": 1126800}, "goalType": "total", "confirmed": true}, "usdRate": 12800, "adBudget": 40, "adPeriod": "day", "capacity": 300, "students": 46, "maxGrowth": 3, "adCurrency": "USD"}	{"cjm": {"B03-4-0": "HA", "B03-4-1": "HA", "B03-4-2": "HA", "B03-4-3": "HA", "B03-4-4": "HA", "B03-4-5": "HA", "B03-4-6": "HA", "B03-4-7": "HA", "B03-4-8": "HA", "B03-4-9": "HA", "B03-6-0": "HA", "B03-6-1": "HA", "B03-6-2": "HA", "B03-6-3": "HA", "B03-6-4": "HA"}}	2026-11-11 05:13:42.625904+00	2026-11-13 03:32:58.499821+00	{"cjm:SRV_ONB": 70000000}	{"date": "2026-11-12", "amount": 500000000, "signed": true}	LrzJHPCxAA1J57PZ6wdis36ohqMlyK1pm4PvLqEdo9o	\N	{"rows": [{"id": "xabardorlik", "key": "xabardorlik", "dept": "Marketing", "name": "Reklama/postni ko‘rgan", "plan": [230467, 370933, 511400]}, {"id": "kliklar", "key": "kliklar", "dept": "Marketing", "name": "Sahifaga kirgan", "plan": [7409, 8819, 10228]}, {"id": "qiziqish", "key": "qiziqish", "dept": "Marketing", "name": "Qiziqgan (yozgan)", "plan": [1719, 2138, 2557]}, {"id": "murojaat", "key": "murojaat", "dept": "Sotuv", "name": "Murojaat (yozgan / qo‘ng‘iroq)", "plan": [562, 665, 767]}, {"id": "diagnostika", "key": "diagnostika", "dept": "Sotuv", "name": "Maktabga kelgan / sinov dars", "plan": [145, 188, 230]}, {"id": "shartnoma", "key": "shartnoma", "dept": "Sotuv", "name": "Shartnoma", "plan": [50, 59, 69]}, {"id": "qayta", "key": "qayta", "dept": "Sotuv", "name": "Qayta sotuv", "plan": [4, 7, 10]}, {"id": "tavsiya", "key": "tavsiya", "dept": "Sotuv", "name": "Tavsiya orqali kelgan", "plan": [5, 5, 5]}, {"id": "jami", "key": "jami", "auto": true, "dept": "Sotuv", "name": "Jami sotuv", "plan": [59, 71, 84]}, {"id": "daromad", "key": "daromad", "dept": "Moliya", "name": "Daromad, so‘m", "plan": [188800000, 227200000, 268800000], "money": true}, {"id": "xarajat", "key": "xarajat", "dept": "Moliya", "name": "Reklama xarajati, so‘m", "plan": [39334400, 63308800, 87283200], "money": true}, {"id": "foyda", "key": "foyda", "auto": true, "dept": "Moliya", "name": "Foyda (daromad − xarajat), so‘m", "plan": [149465600, 163891200, 181516800], "money": true}], "start": "2026-11-12", "months": 3}	{}	{"tannarx": {"tax": 5, "once": [{"qty": 30, "name": "Stol", "price": 400000}, {"qty": 30, "name": "Stul", "price": 150000}, {"qty": 3, "name": "Doska", "price": 500000}, {"qty": 1, "name": "Kompyuter (admin)", "price": 6000000}, {"qty": 3, "name": "Konditsioner", "price": 3500000}], "amort": 24, "fixed": [{"val": 12000000, "name": "Bino ijarasi"}, {"val": 250000, "name": "Internet"}, {"val": 700000, "name": "Elektr toki"}, {"val": 5000000, "name": "Admin oyligi"}, {"val": 2500000, "name": "Buxgalter oyligi"}], "items": [{"id": "sn9df384", "cap": 10, "mat": "", "comm": 40, "name": "Ingliz tili", "other": "", "price": 1000000}, {"id": "om21z315", "cap": 10, "mat": "", "comm": 40, "name": "Matematika", "other": "", "price": 900000}, {"id": "s2tmnfwt", "cap": 10, "mat": "", "comm": 40, "name": "Maktabgacha tayyorlov", "other": "", "price": 700000}]}}	{"strategy": {"cells": {"2026-01": {"tanilish": {"m": "SMM marketing", "on": "Saytlar"}}, "2026-02": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "Virusli marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-03": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-04": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-05": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-06": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-07": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-08": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-09": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-10": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-11": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}, "2026-12": {"sotuv": {"m": "", "on": "", "off": ""}, "ishonch": {"m": "", "on": "", "off": ""}, "tavsiya": {"m": "", "on": "", "off": ""}, "tanilish": {"m": "SMM marketing", "on": "Saytlar", "off": ""}, "gamxorlik": {"m": "", "on": "", "off": ""}}}, "start": 2026, "years": 3}}	\N	\N
448d37fe-2ef6-4134-920c-ae845e06ea75	Alfa o'quv markazi	{"ans": {"B01-0-0": {"v": "HA"}, "B01-0-1": {"v": "HA"}, "B02-0-0": {"v": "HA"}, "B02-0-4": {"v": "YO'Q"}, "B03-0-0": {"v": "YO'Q"}, "B03-0-1": {"v": "YO'Q"}, "B03-1-0": {"v": "YO'Q"}, "B04-0-0": {"v": "HA", "ev": "Tanlanmagan", "note": ""}, "B04-0-2": {"v": "HA", "ev": "Tanlanmagan", "note": ""}, "B04-0-3": {"v": "HA", "ev": "Tanlanmagan", "note": ""}, "B05-0-0": {"v": "BILMAYMAN"}, "B05-0-1": {"v": "QISMAN"}, "B06-0-0": {"v": "YO'Q"}, "B07-0-0": {"v": "QISMAN"}, "B07-0-4": {"v": "QISMAN"}, "B08-0-0": {"v": "QISMAN"}, "B09-0-0": {"v": "QISMAN"}, "B10-0-0": {"v": "YO'Q"}, "B10-0-1": {"v": "HA"}, "B11-0-1": {"v": "HA"}, "B11-0-4": {"v": "QISMAN"}, "B12-0-2": {"v": "QISMAN"}}, "ind": "oquv", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-12-09", "goal": "", "name": "Alfa o'quv markazi", "check": "550 000 so‘m", "model": "B2C", "pains": "", "staff": "", "years": "", "region": "", "auditor": "Tizim Markaz", "clients": "200", "revenue": "", "branches": "", "channels": "", "industry": "", "products": ""}, "curBlock": "B01", "discount": 0, "services": {"SRV_AI": false, "SRV_JD": true, "SRV_CJM": false, "SRV_CRM": false, "SRV_FIN": false, "SRV_KPI": false, "SRV_LID": false, "SRV_NPS": true, "SRV_OKR": false, "SRV_ONB": false, "SRV_REP": true, "SRV_RET": true, "SRV_SOP": false, "SRV_WEB": false, "SRV_RISK": false, "SRV_SWOT": false, "SRV_MEDIA": false, "SRV_MIJOZ": true, "SRV_STRAT": true, "SRV_SKRIPT": false, "SRV_TAKTIK": false, "SRV_KONTENT": false, "SRV_RAQOBAT": false, "SRV_CHATPLACE": false}}	{"ans": {"B01-0-7": {"v": "QISMAN"}, "B01-2-6": {"v": "YO'Q"}, "B02-1-2": {"v": "QISMAN"}, "B02-1-3": {"v": "HA"}, "B03-0-1": {"v": "QISMAN"}, "B03-0-9": {"v": "QISMAN"}, "B04-0-0": {"v": "QISMAN"}, "B04-0-1": {"v": "QISMAN"}, "B05-1-2": {"v": "YO'Q"}, "B05-1-9": {"v": "QISMAN"}, "B06-0-2": {"v": "HA"}, "B07-0-0": {"v": "QISMAN"}, "B08-0-3": {"v": "HA"}, "IND-0-10": {"v": "QISMAN"}, "IND-0-13": {"v": "HA"}}, "ind": "oquv", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-12-09", "goal": "", "name": "Alfa o'quv markazi", "check": "550 000 so‘m", "model": "B2C", "pains": "", "staff": "", "years": "", "region": "", "auditor": "Tizim Markaz", "clients": "200", "revenue": "", "branches": "", "channels": "", "industry": "", "products": ""}, "curBlock": "B01", "discount": 0, "services": {"SRV_AI": false, "SRV_KPI": false, "SRV_SOP": false, "SRV_JALB": false, "SRV_MIJOZ": false, "SRV_NATIJA": false, "SRV_HRHUJJAT": false, "SRV_QONIQISH": false, "SRV_SARALASH": false, "SRV_MADANIYAT": false, "SRV_RAHBARLIK": false, "SRV_RETENTION": false, "SRV_VAKANSIYA": true, "SRV_ONBOARDING": true, "SRV_MOTIVATSIYA": false, "SRV_RIVOJLANISH": false}}	{"vals": {"qayta": 2, "kliklar": 6000, "tavsiya": 0, "murojaat": 1331, "qiziqish": 2421, "shartnoma": 217, "diagnostika": 426, "xabardorlik": 35000}, "churn": 10, "price": 550000, "hidden": [], "labels": {"qayta": "Qayta sotuv", "kliklar": "Sahifaga kirgan", "tavsiya": "Tavsiya orqali kelgan", "murojaat": "Murojaat (yozgan / qo‘ng‘iroq)", "qiziqish": "Qiziqqan (yozgan)", "shartnoma": "Shartnoma", "diagnostika": "Diagnostika / uchrashuv", "xabardorlik": "Reklama/postni ko‘rgan"}, "target": {"goal": 500, "mode": "manual", "level": "yaxshi", "locks": {"shartnoma": 400}, "rates": {}, "months": 3, "values": {"qayta": 2, "kliklar": 15880, "tavsiya": 6, "murojaat": 2223, "qiziqish": 5558, "shartnoma": 400, "diagnostika": 1000, "xabardorlik": 529334}, "goalType": "total", "confirmed": true}, "usdRate": 12800, "adBudget": 0, "adPeriod": "month", "capacity": 480, "students": 200, "adCurrency": "UZS"}	{}	2026-12-09 16:20:31.249726+00	2026-12-09 18:37:33.882419+00	{}	{}	\N	99238520-d4f9-4bf1-9077-c2e2d11b0007	{}	{}	{}	{}	standart	{"at": "2026-12-09T18:46:33.472Z", "name": "Nurali", "tier": "toliq", "phone": "998994428358", "user_id": "99238520-d4f9-4bf1-9077-c2e2d11b0007"}
\.


--
-- Data for Name: directions; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.directions (key, name, sort) FROM stdin;
marketing	Marketing	1
sotuv	Sotuv	2
moliya	Moliya	3
hr	HR	4
boshqaruv	Boshqaruv	5
product	Product	6
ai	AI	7
\.


--
-- Data for Name: history; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.history (id, diag_id, user_id, at, answers, what) FROM stdin;
1	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:47:08.490291+00	0	jamoa, shartnoma, ssp
2	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	0	70 ta vazifa qo‘shildi
3	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 04:05:24.518083+00	0	ssp, narxlar
4	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 04:24:27.272306+00	0	funnel
5	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 04:30:37.885517+00	0	jamoa
6	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 04:30:51.349307+00	0	jamoa
7	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 04:31:02.591935+00	0	jamoa
8	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 04:31:16.9266+00	0	jamoa
9	a174bbe9-cff6-4a80-82d9-3de32084c7cd	18db7494-8ee7-40b6-8667-b1068dc49c9e	2026-11-12 04:36:27.385975+00	0	jamoa
10	a174bbe9-cff6-4a80-82d9-3de32084c7cd	18db7494-8ee7-40b6-8667-b1068dc49c9e	2026-11-12 04:40:39.19463+00	0	jamoa, cjm
11	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 05:26:12.748691+00	0	fin
12	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 10:17:25.586496+00	0	mkt
13	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 10:34:31.766034+00	0	fin
14	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7076bde1-49a6-466c-9f2b-9adc960f4b70	2026-11-12 10:50:12.66596+00	0	shartnoma
15	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 12:44:57.49323+00	0	funnel
16	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	2026-11-13 03:32:22.044504+00	0	funnel
18	448d37fe-2ef6-4134-920c-ae845e06ea75	99238520-d4f9-4bf1-9077-c2e2d11b0007	2026-12-09 17:02:10.608165+00	0	cjm, ejm, funnel
19	448d37fe-2ef6-4134-920c-ae845e06ea75	7611987c-a118-4aba-b746-30e22f62787f	2026-12-09 17:26:55.932671+00	0	cjm, ejm
20	448d37fe-2ef6-4134-920c-ae845e06ea75	99238520-d4f9-4bf1-9077-c2e2d11b0007	2026-12-09 17:27:53.764018+00	0	funnel
21	448d37fe-2ef6-4134-920c-ae845e06ea75	7611987c-a118-4aba-b746-30e22f62787f	2026-12-09 17:46:21.8854+00	0	funnel, cjm, ejm
22	448d37fe-2ef6-4134-920c-ae845e06ea75	7611987c-a118-4aba-b746-30e22f62787f	2026-12-09 18:07:43.016634+00	0	cjm, ejm
23	448d37fe-2ef6-4134-920c-ae845e06ea75	7611987c-a118-4aba-b746-30e22f62787f	2026-12-09 18:37:33.882419+00	3	funnel
17	448d37fe-2ef6-4134-920c-ae845e06ea75	99238520-d4f9-4bf1-9077-c2e2d11b0007	2026-12-09 16:26:41.609678+00	39	
\.


--
-- Data for Name: members; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.members (diag_id, user_id, role, blocks) FROM stdin;
a174bbe9-cff6-4a80-82d9-3de32084c7cd	18db7494-8ee7-40b6-8667-b1068dc49c9e	pm	\N
a174bbe9-cff6-4a80-82d9-3de32084c7cd	ccf83b8c-386d-445d-a8e5-29a0cb97a894	shogird	{"cjm": ["B01", "B02", "B03", "B04", "B05"], "ejm": []}
a174bbe9-cff6-4a80-82d9-3de32084c7cd	7611987c-a118-4aba-b746-30e22f62787f	shogird	{"cjm": ["B10", "B11", "B12", "IND", "B09"], "ejm": []}
a174bbe9-cff6-4a80-82d9-3de32084c7cd	37a86074-828b-4062-be93-72f53a12f101	shogird	{"cjm": [], "ejm": ["B01", "B02", "B03", "B05", "B04"]}
a174bbe9-cff6-4a80-82d9-3de32084c7cd	35880ae5-bc60-4385-8df6-6aa3d61285b3	kuzatuvchi	\N
448d37fe-2ef6-4134-920c-ae845e06ea75	99238520-d4f9-4bf1-9077-c2e2d11b0007	egasi	\N
\.


--
-- Data for Name: payouts; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.payouts (id, diag_id, user_id, dir, work, amount, paid, created_at) FROM stdin;
\.


--
-- Data for Name: q_overrides; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.q_overrides (id, kind, op, loc, data, created_by, created_at) FROM stdin;
\.


--
-- Data for Name: service_prices; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.service_prices (key, price, updated_by, updated_at) FROM stdin;
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.sessions (token_hash, user_id, created_at, expires_at) FROM stdin;
c0668f82bbf2dc4e4ecbeeaecda2ffb681e2cafda6ea6b8a5585b885a723acd5	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 18:33:48.776132+00	2026-12-11 18:33:48.776132+00
92f59cce315b2182b281b3ae03e5fb39408f0a68bae9ab5057b0f8177e9c0147	34eb5064-38ff-4194-a97f-a1a1f95389b1	2026-11-12 10:53:52.776826+00	2026-12-12 10:53:52.776826+00
8cc4c0471648d8d2820526ee16dc006b8e1a07ce85a2ff0cac466bef20dcbfe4	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 10:56:14.287211+00	2026-12-12 10:56:14.287211+00
ef39fa48014078e5cbebbc31aa75493af93942412e53d39e4f0caa07d572e7c0	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 12:43:38.390092+00	2026-12-12 12:43:38.390092+00
ce7411caa25055d4df6d65681f3193e597e47ebd21cd947be265e3d053b021bd	f4dc397e-cc3f-4bb4-b8c5-e1a44bd90dc8	2026-11-12 12:49:47.37458+00	2026-12-12 12:49:47.37458+00
0cf2be1dff3de61391e643b02efaf7cbab17bb17583a4a58cfe385a2819609a6	7611987c-a118-4aba-b746-30e22f62787f	2026-11-12 14:01:30.392211+00	2026-12-12 14:01:30.392211+00
02da717c28ecf55b15e68ac0520afc1d07a30ad10a06fbf92d22c710ed78a7be	7611987c-a118-4aba-b746-30e22f62787f	2026-11-13 03:30:22.819015+00	2026-12-13 03:30:22.819015+00
fb1b5dc9b93f21b99b786ae078a51bbb01523764313b9b99b085f1c6e93f63f3	7611987c-a118-4aba-b746-30e22f62787f	2026-12-09 16:08:16.777989+00	2027-01-08 16:08:16.777989+00
59af86d8a7e99c882df0091770e900e78266b35bad3f005ad91337212277775a	99238520-d4f9-4bf1-9077-c2e2d11b0007	2026-12-09 16:20:31.317436+00	2027-01-08 16:20:31.317436+00
\.


--
-- Data for Name: settings; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.settings (key, value, updated_by, updated_at) FROM stdin;
\.


--
-- Data for Name: snapshots; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.snapshots (diag_id, day, data) FROM stdin;
a174bbe9-cff6-4a80-82d9-3de32084c7cd	2026-11-11	{"cjm": 21.9, "ejm": 29.8, "blocks": {"cjm": {"B01": 17.3, "B02": 19.1, "B03": 36.1, "B04": 23.2, "B05": 4.9, "B06": 25, "B07": 16.9, "B08": 0, "B09": 27.6, "B10": 28.1, "B11": 10.1, "B12": 14.1, "IND": 40.9}, "ejm": {"B01": 20.6, "B02": 31.8, "B03": 21.3, "B04": 28.4, "B05": 19.4, "B06": 47.8, "B07": 12.2, "B08": 39.4, "IND": 47.4}}, "overall": 25.9}
a174bbe9-cff6-4a80-82d9-3de32084c7cd	2026-11-12	{"cjm": 21.9, "ejm": 29.8, "blocks": {"cjm": {"B01": 17.3, "B02": 19.1, "B03": 36.1, "B04": 23.2, "B05": 4.9, "B06": 25, "B07": 16.9, "B08": 0, "B09": 27.6, "B10": 28.1, "B11": 10.1, "B12": 14.1, "IND": 40.9}, "ejm": {"B01": 20.6, "B02": 31.8, "B03": 21.3, "B04": 28.4, "B05": 19.4, "B06": 47.8, "B07": 12.2, "B08": 39.4, "IND": 47.4}}, "overall": 25.9}
a174bbe9-cff6-4a80-82d9-3de32084c7cd	2026-11-13	{"cjm": 21.9, "ejm": 29.8, "blocks": {"cjm": {"B01": 17.3, "B02": 19.1, "B03": 36.1, "B04": 23.2, "B05": 4.9, "B06": 25, "B07": 16.9, "B08": 0, "B09": 27.6, "B10": 28.1, "B11": 10.1, "B12": 14.1, "IND": 40.9}, "ejm": {"B01": 20.6, "B02": 31.8, "B03": 21.3, "B04": 28.4, "B05": 19.4, "B06": 47.8, "B07": 12.2, "B08": 39.4, "IND": 47.4}}, "overall": 25.9}
448d37fe-2ef6-4134-920c-ae845e06ea75	2026-12-09	{"cjm": 50.9, "ejm": 56.7, "blocks": {"cjm": {"B01": 100, "B02": 50, "B03": 0, "B04": 100, "B05": 25, "B06": 0, "B07": 50, "B08": 50, "B09": 50, "B10": 50, "B11": 75, "B12": 50}, "ejm": {"B01": 25, "B02": 75, "B03": 50, "B04": 50, "B05": 25, "B06": 100, "B07": 50, "B08": 100, "IND": 75}}, "overall": 53.8}
a174bbe9-cff6-4a80-82d9-3de32084c7cd	2026-12-09	{"cjm": 21.9, "ejm": 29.8, "blocks": {"cjm": {"B01": 17.3, "B02": 19.1, "B03": 36.1, "B04": 23.2, "B05": 4.9, "B06": 25, "B07": 16.9, "B08": 0, "B09": 27.6, "B10": 28.1, "B11": 10.1, "B12": 14.1, "IND": 40.9}, "ejm": {"B01": 20.6, "B02": 31.8, "B03": 21.3, "B04": 28.4, "B05": 19.4, "B06": 47.8, "B07": 12.2, "B08": 39.4, "IND": 47.4}}, "overall": 25.9}
\.


--
-- Data for Name: ssp_facts; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.ssp_facts (diag_id, row_id, day, value, user_id, at) FROM stdin;
\.


--
-- Data for Name: tasks; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.tasks (id, diag_id, sort, title, dir, r, a, c, i, start_day, end_day, status, weight, note, link, done_day, src, created_by, created_at, updated_at) FROM stdin;
7b570a69-b4ab-4366-8be5-1c60fe13162b	a174bbe9-cff6-4a80-82d9-3de32084c7cd	1	Google Business Profile optimizatsiyasi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-11-22	Reja	5	Natija: To‘liq profil, foto, ish vaqti, sharh yig‘ish va javob berish reglamenti. KPI: Reyting ≥4.5; oyiga Mapsdan ≥N murojaat		\N	cjm:B03:Google Maps	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
70d33c38-1174-44b9-bbf2-b64eacb1ebb0	a174bbe9-cff6-4a80-82d9-3de32084c7cd	2	Job Description tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	5	Natija: Har bir lavozim uchun vazifa, javobgarlik, vakolat va KPI hujjati. KPI: Lavozimlarning 100% hujjatlashtirilishi		\N	cjm:B02:Lavozim vazifalari	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
29d321ac-5fc9-473d-8a85-fd4f2719aebd	a174bbe9-cff6-4a80-82d9-3de32084c7cd	3	Sales Script System ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	5	Natija: Kirish, kvalifikatsiya, prezentatsiya, e’tiroz, closing va follow-up skriptlari. KPI: Menejerlar konversiyasi orasidagi farq ≤15%		\N	cjm:B05:Skript va muloqot	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
0ba249be-5e10-4e31-9aab-302b55f5c390	a174bbe9-cff6-4a80-82d9-3de32084c7cd	4	Follow-up pipeline va tijorat taklifi shabloni ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-11-26	Reja	5	Natija: KP shabloni, follow-up jadvali, CRM avtomatik eslatmalari. KPI: Follow-up qamrovi ≥95%		\N	cjm:B05:Tijorat taklifi va follow-up	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
0c1e0e55-eb71-4077-96ae-d8cdab2cf615	a174bbe9-cff6-4a80-82d9-3de32084c7cd	5	Qayta sotuv va retention tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-12	Reja	5	Natija: Qayta murojaat stsenariylari, upsell/cross-sell takliflari, reminder tizimi. KPI: Qayta xarid ulushi ≥30%		\N	cjm:B07:Qayta sotuv mexanikasi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
fb7332c9-e043-40c5-9f93-2ca5a3c35a6e	a174bbe9-cff6-4a80-82d9-3de32084c7cd	6	Mijoz bazasi va segmentatsiya tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	5	Natija: Yagona baza, segmentlar, aloqa tarixi, teglar tizimi. KPI: Baza to‘liqligi ≥95%		\N	cjm:B07:Mijoz bazasi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
dbd5cee7-417a-4f7b-912a-c21f2a56da74	a174bbe9-cff6-4a80-82d9-3de32084c7cd	7	Vakansiya shabloni va ish beruvchi brendi standarti ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-11-26	Reja	5	Natija: Har lavozim uchun to‘liq vakansiya shabloni, brend matni, dizayn andozasi. KPI: Vakansiyaga tushgan arizalar soni va sifati oshishi		\N	ejm:B01:Ish beruvchi brendi va vakansiya	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
a612625b-66c7-4f58-ac3b-3d2d0d9ed6fc	a174bbe9-cff6-4a80-82d9-3de32084c7cd	8	Kuratorlik va ota-ona bilan aloqa tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	5	Natija: Aloqa reglamenti, standart xabar shablonlari, shikoyat tartibi. KPI: O‘quvchi qayta ro‘yxatdan o‘tish (retention) foizi oshishi		\N	ejm:IND:Kuratorlik va ota-ona bilan aloqa	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
28a32918-b8be-4ecd-a027-2b906bc909f3	a174bbe9-cff6-4a80-82d9-3de32084c7cd	9	Employee Onboarding System ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	5	Natija: 1/3/7/14/30 kunlik onboarding checklist va o‘quv materiallari. KPI: Yangi xodimning 30 kunda samaradorlikka chiqishi ≥80%		\N	cjm:B02:Yollash va onboarding	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
ccecc8c6-5a1d-4406-866c-4f4b785be75d	a174bbe9-cff6-4a80-82d9-3de32084c7cd	10	Mijoz tahlili va raqobatchilar tahlili ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	5	Natija: Mijoz portreti, ehtiyoj va e’tirozlar ro‘yxati, raqobatchilar taqqoslash jadvali. KPI: Lead sifati (kvalifikatsiyadan o‘tish) ≥60%		\N	cjm:B03:Mijoz va raqobat tahlili	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
b3e50e7a-b83a-424f-b98f-0f780cefbbf6	a174bbe9-cff6-4a80-82d9-3de32084c7cd	11	Kontent reja va SMM tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-11-26	Reja	5	Natija: Kontent kalendari, rubrikalar, senariylar, CTA shablonlari. KPI: Haftasiga ≥3 post va ≥3 reels; oyiga ≥N lead		\N	cjm:B03:Instagram	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
e4d70f28-eb12-47c4-a1b4-27035ab34ebd	a174bbe9-cff6-4a80-82d9-3de32084c7cd	12	Pre-boarding checklisti ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-11-26	Reja	5	Natija: Pre-boarding checklist, xush kelibsiz xabari shabloni. KPI: Ishga chiqmay qolgan nomzodlar foizi pasayishi		\N	ejm:B03:Pre-boarding	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
01377e7e-bedb-4361-8abd-8d76253146f1	a174bbe9-cff6-4a80-82d9-3de32084c7cd	13	Boshqaruv ritmi: haftalik/oylik yig‘ilish va hisobot tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-11-26	Reja	4	Natija: Yig‘ilish reglamenti, hisobot shablonlari, qaror jurnali. KPI: Yig‘ilish qarorlarining ≥90% bajarilishi		\N	cjm:B01:Rejalashtirish va nazorat ritmi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
f2e7d0c8-02aa-4246-9733-f338a6c5026a	a174bbe9-cff6-4a80-82d9-3de32084c7cd	14	Ishonch va reputatsiya paketi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	4	Natija: Video fikr yig‘ish reglamenti, case study shabloni, sharh so‘rash stsenariysi. KPI: Oyiga ≥5 yangi fikr yoki sharh		\N	cjm:B04:Ijtimoiy dalil	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
cff351fa-73fa-4da3-a6e5-a4c537741249	a174bbe9-cff6-4a80-82d9-3de32084c7cd	15	NPS va tavsiya (referral) dasturi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	4	Natija: NPS so‘rovnomasi, tavsiya dasturi mexanikasi, bonus modeli, tracking. KPI: Tavsiya orqali kelgan mijozlar ulushi ≥20%		\N	cjm:B08:Tavsiya va NPS	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
1020eba4-6044-4b18-ac04-b955e8fdd49b	a174bbe9-cff6-4a80-82d9-3de32084c7cd	16	Motivatsiya va rag‘batlantirish tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-03	Reja	4	Natija: Motivatsiya reglamenti, bonus/jarima mezonlari. KPI: Xodimlar qoniqishi (motivatsiya bo‘yicha) oshishi		\N	ejm:B04:Motivatsiya va rag‘bat	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
20905adb-70a9-4bae-8d85-ce640831ae1a	a174bbe9-cff6-4a80-82d9-3de32084c7cd	17	Xodimlar qoniqishi so‘rovnoma tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-12-12	Reja	4	Natija: Muntazam so‘rovnoma, natija tahlili va chora-tadbir rejasi. KPI: Xodimlar qoniqish indeksi oshishi		\N	ejm:B05:Qoniqish va sodiqlik	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
75c4435c-0e1b-4d5a-8e50-3c0a680acf52	a174bbe9-cff6-4a80-82d9-3de32084c7cd	18	Debitor va kreditor nazorati ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-11-12	2026-11-26	Reja	4	Natija: Qarzdorlik reyestri, undirish tartibi, to‘lov jadvali. KPI: Muddati o‘tgan debitor ≤5%		\N	cjm:B10:Debitor va kreditor	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
417ed7de-cf8c-470a-9b6e-0222d48b7a0c	a174bbe9-cff6-4a80-82d9-3de32084c7cd	19	Nomzod uchun tanishtiruv paketi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2026-12-26	Reja	4	Natija: Lavozim profili, kompaniya taqdimoti, jamoa videosi. KPI: Sinov muddatida ishdan ketish foizi pasayishi		\N	ejm:B01:Boʻlimlar tanilishi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
ad2141e3-c0fd-404f-95c8-11ff3bb8067b	a174bbe9-cff6-4a80-82d9-3de32084c7cd	20	Telegram kontent va bot tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2026-12-26	Reja	4	Natija: Kanal rubrikalari, e’lon jadvali, bot stsenariysi. KPI: Haftasiga ≥3 post, obunachi o‘sishi oyiga ≥5%		\N	cjm:B03:Telegram	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
f6d26a5a-f7f9-4d89-b5c8-f8d0fc011563	a174bbe9-cff6-4a80-82d9-3de32084c7cd	21	Ichki aloqa va madaniyat reglamenti ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-02	Reja	4	Natija: Yig‘ilish jadvali, fikr-mulohaza tartibi, nizo hal qilish yo‘riqnomasi. KPI: Xodimlar qoniqishi (jamoa muhiti) oshishi		\N	ejm:B04:Ichki aloqa va madaniyat	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
a3a8dd90-ab71-4e41-bbcf-e8b0c440cb5a	a174bbe9-cff6-4a80-82d9-3de32084c7cd	22	Davomat va intizom nazorati tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2026-12-26	Reja	4	Natija: Davomat hisobot shabloni, intizomiy chora reglamenti. KPI: Kechikish va intizom buzilishlari soni pasayishi		\N	ejm:B06:Davomat va intizom	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
8f17db16-8006-4cf5-8bb0-343e4921f24b	a174bbe9-cff6-4a80-82d9-3de32084c7cd	23	Ta’til va ish jadvali reglamenti ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2026-12-26	Reja	4	Natija: Yillik ta’til rejasi, jadval o‘zgarishi tartibi. KPI: Jadval bilan bog‘liq nizolar soni pasayishi		\N	ejm:B06:Ta’til va ish jadvali	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
20870943-e5df-4f60-843d-c0076bb4f736	a174bbe9-cff6-4a80-82d9-3de32084c7cd	24	Strategik sessiya + 12 oylik maqsadlar va OKR tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: Yozma strategiya hujjati, yillik maqsadlar, OKR jadvali. KPI: OKR bajarilishi ≥80%		\N	cjm:B01:Strategik maqsadlar	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
380064a2-4ae9-42a1-8b95-8ba81cc5dd86	a174bbe9-cff6-4a80-82d9-3de32084c7cd	25	KPI va motivatsiya tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: Bo‘limlar bo‘yicha KPI xaritasi, hisoblash metodikasi, bonus modeli. KPI: KPI qamrovi ≥90% xodimlar		\N	cjm:B02:Baholash, KPI va motivatsiya	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
45e1e16f-0c67-49f7-b318-8a091c0f79d2	a174bbe9-cff6-4a80-82d9-3de32084c7cd	26	Marketing strategik va taktik reja ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: Pozitsiyalanish, maqsadli auditoriya, kanallar, taktik reja va nazorat ko‘rsatkichlari. KPI: Marketing reja bajarilishi ≥85%		\N	cjm:B03:Marketing strategiyasi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
5b5d3d28-3864-4cbf-a8e1-2513d498e41f	a174bbe9-cff6-4a80-82d9-3de32084c7cd	27	Media reja va reklama boshqaruvi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-02	Reja	4	Natija: Media reja, byudjet taqsimoti, CPL/CTR nazorat jadvali. KPI: CPL rejadan oshmasligi; ROMI ≥ 1		\N	cjm:B03:Reklama va PR	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
c4f459d8-b1f1-4887-b2a1-bfac6fd505d6	a174bbe9-cff6-4a80-82d9-3de32084c7cd	28	Omnikanal murojaat tizimi (Chatplace) ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-02	Reja	4	Natija: Barcha kanallarni bitta oynaga ulash, javob berish reglamenti va nazorat. KPI: Javobsiz lidlar 0%; birinchi javob ≤15 daqiqa		\N	cjm:B05:Lidlarni qabul qilish	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
edfe12aa-d7a0-4e1d-8400-7825c081ff32	a174bbe9-cff6-4a80-82d9-3de32084c7cd	29	CJM — mijoz yo‘li xaritasi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: Bosqichlar, touchpointlar, mijoz savollari, muammolar, mas’ullar va KPI. KPI: Har bir bosqich uchun mas’ul va KPI belgilanishi 100%		\N	cjm:B06:CJM hujjati	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
56f48d91-bba9-4098-aaea-b24cb4f38c62	a174bbe9-cff6-4a80-82d9-3de32084c7cd	30	Chatplace — omnikanal muloqot tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-02	Reja	4	Natija: Barcha kanallarni bitta oynaga ulash, javob nazorati, yozishma arxivi. KPI: Birinchi javob vaqti ≤15 daqiqa		\N	cjm:B11:Omnikanal muloqot	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
7e2dcd28-e40c-48db-8af0-2cd7fbfcc512	a174bbe9-cff6-4a80-82d9-3de32084c7cd	31	Risk va nazorat tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: Risk reyestri, vakolatlar matritsasi, xavfsizlik qoidalari, favqulodda holat rejasi. KPI: Kritik risklar bo‘yicha choralar 100% belgilanishi		\N	cjm:B12:Risklar va xavfsizlik	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
c706a6b6-f627-4f59-899b-f36d65408959	a174bbe9-cff6-4a80-82d9-3de32084c7cd	32	O‘quv metodikasi va standart tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: Kurs dasturi, dars strukturasi, baholash tizimi. KPI: Kursni tugatish darajasi ≥80%		\N	cjm:IND:O‘quv jarayoni	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
8bbf0593-94eb-4318-916b-c4ea014264e8	a174bbe9-cff6-4a80-82d9-3de32084c7cd	33	KPI va vazifa nazorati tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: KPI jadvali, vazifa kuzatuv tizimi, yakka suhbat reglamenti. KPI: KPI bajarilish darajasi oshishi		\N	ejm:B04:Boshqaruv va nazorat	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
a67c7150-e723-459c-9274-adc16c955b47	a174bbe9-cff6-4a80-82d9-3de32084c7cd	34	Turnover nazorati va ushlab qolish tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: Turnover hisobot shabloni, ketish xavfi belgilari ro‘yxati. KPI: Yillik xodimlar almashinuvi foizi pasayishi		\N	ejm:B05:Xodimni ushlab qolish	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
eff8f16c-a442-48e4-b5c9-b091f7b815f4	a174bbe9-cff6-4a80-82d9-3de32084c7cd	35	O‘quv metodikasi va standart tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: SOP va metodik materiallar bazasi, ish sifati audit varag‘i. KPI: Dars sifati auditi bahosi oshishi		\N	ejm:IND:Ish sifati va metodikasi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
fa2cae48-15c8-4987-8415-25f77c60a7fb	a174bbe9-cff6-4a80-82d9-3de32084c7cd	36	O‘quvchi natijasi monitoring tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-11	Reja	4	Natija: Natija ko‘rsatkichlari paneli, past natija bo‘yicha reja shabloni. KPI: O‘rtacha o‘quvchi natijasi oshishi		\N	ejm:IND:O‘quvchi natijasi bilan ishlash	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
d91271d1-503d-4bfa-a37a-01dccd7e9fe3	a174bbe9-cff6-4a80-82d9-3de32084c7cd	37	Ekspert kontent va shaffoflik paketi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-02	Reja	4	Natija: Jamoa sahifasi, sertifikatlar, metodologiya tavsifi, FAQ. KPI: Ekspert kontent oyiga ≥4 birlik		\N	cjm:B04:Ekspertlik va shaffoflik	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
3be5b812-3543-46d6-b4ee-5cebee0a35a4	a174bbe9-cff6-4a80-82d9-3de32084c7cd	38	Birlamchi saralash checklisti va skripti ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2026-12-26	Reja	4	Natija: Standart savollar ro‘yxati, baholash varag‘i. KPI: Saralashdan suhbatga o‘tish konversiyasi oshishi		\N	ejm:B02:Dastlabki saralash	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
d2f45da2-ed24-4c3d-bc9d-dda23677e871	a174bbe9-cff6-4a80-82d9-3de32084c7cd	39	Ishdan chiqish (offboarding) tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-02	Reja	4	Natija: Exit-interview shabloni, offboarding checklist. KPI: Ketish sabablari bo‘yicha oylik tahlil mavjudligi		\N	ejm:B05:Ishdan chiqish	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
3ffa8f58-7efa-4098-93d6-5f865564dbeb	a174bbe9-cff6-4a80-82d9-3de32084c7cd	40	Unit economics modeli ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2026-12-12	2027-01-02	Reja	4	Natija: Tannarx, gross/net margin, CAC, LTV, break-even hisob-kitobi. KPI: LTV/CAC ≥ 3		\N	cjm:B10:Birlik iqtisodiyoti	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
0a82ad17-3276-413a-af61-3d1c47d5ac2e	a174bbe9-cff6-4a80-82d9-3de32084c7cd	41	Org struktura va vakolatlar matritsasi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-01	Reja	3	Natija: Org struktura sxemasi, RACI matritsasi, delegatsiya ro‘yxati. KPI: Rahbar vaqtining ≥60% strategik ishga sarflanishi		\N	cjm:B01:Struktura va delegatsiya	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
dc9d0936-861d-4402-88f0-aa3594858758	a174bbe9-cff6-4a80-82d9-3de32084c7cd	42	Sotuv dashboardi va KPI tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-01	Reja	3	Natija: Kunlik/haftalik sotuv hisoboti, menejer KPI, sales forecast. KPI: Prognoz aniqligi ±15%		\N	cjm:B05:Sotuv nazorati va prognoz	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
c5afa4fb-eeed-4131-9951-2e848ed32880	a174bbe9-cff6-4a80-82d9-3de32084c7cd	43	Byudjetlashtirish va reja/fakt nazorati ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-01	Reja	3	Natija: Yillik va oylik byudjet, reja/fakt hisoboti, chetlanish tahlili. KPI: Byudjetdan chetlanish ≤10%		\N	cjm:B10:Byudjet va reja/fakt	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
b44aa25f-50de-4fdc-bdb8-8f0cd25066f8	a174bbe9-cff6-4a80-82d9-3de32084c7cd	44	Suhbat savollari va baholash shakli tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-01	Reja	3	Natija: Har lavozim uchun suhbat savollari, yagona baholash varag‘i. KPI: Ishga olingan xodimlarning sinov muddatidan o‘tish foizi oshishi		\N	ejm:B02:Suhbat jarayoni	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
b34e34ed-f59a-47f6-9f99-eae3e1a86df9	a174bbe9-cff6-4a80-82d9-3de32084c7cd	45	Sinov topshiriqlari banki va baholash mezonlari ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-01	Reja	3	Natija: Lavozim bo‘yicha sinov topshiriqlari, baholash shkalasi. KPI: Sinov topshirig‘idan o‘tish va ish sifati bog‘liqligi yaxshilanishi		\N	ejm:B02:Sinov topshiriq va baholash	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
8fadad6a-35e7-4c96-aca4-7f37115ff7a3	a174bbe9-cff6-4a80-82d9-3de32084c7cd	46	Lavozim bo‘yicha onboarding va mentor tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Lavozim onboarding rejasi, mentor biriktirish tartibi. KPI: Yangi xodimning mustaqil ishga tushish muddati qisqarishi		\N	ejm:B03:Bo‘limlar moslashtirishi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
82444221-409f-436d-85a2-0d7f864c81f0	a174bbe9-cff6-4a80-82d9-3de32084c7cd	47	Bo‘lim ishlash nazorati tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Oylik natija hisoboti, ish sifati audit varag‘i. KPI: Bo‘lim KPI bajarilishi oshishi		\N	ejm:B04:Boʻlimlar ishlashi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
56944dae-27b8-42e9-85de-cb45361987fa	a174bbe9-cff6-4a80-82d9-3de32084c7cd	48	HR hujjatlari tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Lavozim yo‘riqnomalari, yagona HR bazasi, hujjat reglamenti. KPI: Lavozimlarning 100% hujjatlashtirilishi		\N	ejm:B06:HR hujjatlari	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
1ae70d79-f6c9-4f52-8f06-b45a0880ebf8	a174bbe9-cff6-4a80-82d9-3de32084c7cd	49	Rahbarlik sifatini baholash tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Rahbar KPI, 360 baholash, boshqaruv treningi rejasi. KPI: Rahbarlar bo‘yicha jamoa turnover pasayishi		\N	ejm:B07:Rahbarlik sifati	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
dc7306ad-2bb8-4062-a38a-496c94fb6d1e	a174bbe9-cff6-4a80-82d9-3de32084c7cd	50	Birinchi kun dasturi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-01-25	Reja	3	Natija: Birinchi kun checklisti, tanishtiruv rejasi. KPI: Birinchi kun yakunidagi xodim qoniqishi oshishi		\N	ejm:B03:Birinchi kun	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
c8d65bd0-9f89-4a6b-911e-4af6ff89dbee	a174bbe9-cff6-4a80-82d9-3de32084c7cd	51	30 kunlik onboarding rejasi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Haftalik reja, moslashuv kuzatuv varag‘i, 30-kun baholash. KPI: Sinov muddatida ishdan ketish foizi pasayishi		\N	ejm:B03:30 kunlik moslashtirish	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
13447e0e-d580-4a90-bad1-8f836569ea06	a174bbe9-cff6-4a80-82d9-3de32084c7cd	52	Kalit lavozimlar uchun ushlab qolish rejasi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Kalit lavozimlar ro‘yxati, alohida rivojlanish va ushlab qolish rejasi. KPI: Kalit lavozimlar bo‘yicha turnover pasayishi		\N	ejm:B05:Boʻlim sodiqligi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
6689e747-ee8f-4b15-b743-efe549f743e4	a174bbe9-cff6-4a80-82d9-3de32084c7cd	53	Amaliy sinov tizimi va baholash mezonlari ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-01	Reja	3	Natija: Amaliy sinov vazifalari banki, baholash varag‘i. KPI: Amaliy sinovdan o‘tganlarning ish natijasidagi muvaffaqiyat foizi		\N	ejm:B02:Boʻlimlar saralashi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
a510bc1d-20fe-4d25-a905-def02355a05a	a174bbe9-cff6-4a80-82d9-3de32084c7cd	54	Xodimlar uchun AI savodxonligi dasturi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: AI bo‘yicha ichki trening dasturi, foydalanish qo‘llanmasi. KPI: AI vositalaridan muntazam foydalanuvchi xodimlar ulushi oshishi		\N	ejm:B08:Xodimlar AI'ni bilish darajasi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
db361c6b-342c-468f-967e-0c162033dc9f	a174bbe9-cff6-4a80-82d9-3de32084c7cd	55	Xizmat standartlari va CJM bo‘yicha jarayon reglamenti ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Har bir bosqich uchun standart, skript va checklist. KPI: Mijoz qoniqishi (CSAT) ≥4.5/5		\N	cjm:B06:Bosqichlar bo‘yicha tajriba	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
bb151d63-8711-46e3-8f56-8f34ab14d3ed	a174bbe9-cff6-4a80-82d9-3de32084c7cd	56	Churn va LTV monitoring tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-01	Reja	3	Natija: Churn hisoblash metodikasi, ketish sabablari reyestri, LTV hisoboti. KPI: Churn oyiga ≤5%		\N	cjm:B07:Churn va LTV	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
747f76f0-cb98-433b-b262-f9d6994e1677	a174bbe9-cff6-4a80-82d9-3de32084c7cd	57	Sifat nazorati tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Sifat mezonlari, nazorat nuqtalari, xatolar reyestri. KPI: Takroriy xatolar soni oyiga ≤N		\N	cjm:B09:Sifat nazorati	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
0ec3d234-72ea-4be7-a4b3-f64ff0c6bb2e	a174bbe9-cff6-4a80-82d9-3de32084c7cd	58	Boshqaruv dashboardi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Asosiy KPI dashboard, avtomatik ma’lumot yig‘ish, hisobot ritmi. KPI: Dashboard kunlik yangilanishi		\N	cjm:B11:Data va dashboard	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
d2e08260-cdcb-4cbd-9a81-73836ea47a80	a174bbe9-cff6-4a80-82d9-3de32084c7cd	59	Nomzod jalb qilish kanallari va konversiya tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-01	Reja	3	Natija: Kanal bo‘yicha hisobot shabloni, konversiya va xarajat hisob-kitobi. KPI: Bitta nomzod jalb qilish xarajati (CPA) pasayishi		\N	ejm:B01:Nomzodlarni jalb qilish kanallari	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
a59fe85a-03c0-44dc-a2ad-50a90e376ede	a174bbe9-cff6-4a80-82d9-3de32084c7cd	60	Xodim rivojlanish va karyera yo‘li tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Lavozim o‘sish xaritasi, individual rivojlanish reja shabloni. KPI: Ichki lavozim o‘sishi holatlari soni oshishi		\N	ejm:B04:Rivojlanish	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
c0190f0c-bd82-474c-86af-aa754ee9bf6a	a174bbe9-cff6-4a80-82d9-3de32084c7cd	61	CRM joriy qilish va CRM Governance ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Voronka bosqichlari, majburiy maydonlar, avtomatik vazifalar, yo‘qotish sabablari. KPI: CRM to‘ldirilishi ≥95%		\N	cjm:B05:CRM va sotuv voronkasi	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
d1d38ae6-2d05-4b75-81fe-0d034062bb7b	a174bbe9-cff6-4a80-82d9-3de32084c7cd	62	Management Finance System ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: P&L, Cash Flow, Balans, reja/fakt va moliyaviy dashboard. KPI: Hisobot har oy 5-kungacha tayyor bo‘lishi		\N	cjm:B10:Boshqaruv hisoboti	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
8e7b15c7-9949-4068-afd5-bc3345178a98	a174bbe9-cff6-4a80-82d9-3de32084c7cd	63	SOP va biznes jarayonlar reglamenti ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Jarayonlar xaritasi, SOP hujjatlari, checklistlar, jarayon egalari. KPI: Asosiy jarayonlarning ≥80% SOP bilan qamralishi		\N	cjm:B09:Jarayonlar va SOP	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
b10e3c63-60d6-43ea-9ccb-fb178a24d81b	a174bbe9-cff6-4a80-82d9-3de32084c7cd	64	Raqamli infratuzilma va integratsiyalar ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	3	Natija: Tizimlar xaritasi, integratsiyalar, kirish huquqlari, ma’lumot standartlari. KPI: Qo‘lda ma’lumot ko‘chirish 0 ga yaqin		\N	cjm:B11:Raqamli infratuzilma	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
08bac7ad-9e4b-4037-8892-e6891061f723	a174bbe9-cff6-4a80-82d9-3de32084c7cd	65	AI yechimlarini joriy qilish ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	2	Natija: AI qo‘llash xaritasi, avtomatik javob va tahlil yechimlari, xodimlar treningi. KPI: AI yordamida tejalgan vaqt oyiga ≥N soat		\N	cjm:B11:Sun’iy intellekt	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
87bac275-78ae-42a5-9f0d-7ffd183244f3	a174bbe9-cff6-4a80-82d9-3de32084c7cd	66	Zaxira kadrlar (succession plan) tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	2	Natija: Zaxira kadrlar bazasi, individual rivojlanish rejasi. KPI: Ichki nomzod bilan to‘ldirilgan rahbarlik lavozimlari foizi		\N	ejm:B07:Zaxira kadrlar	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
25bfea7b-10e8-4fa2-a95b-991de7a0e231	a174bbe9-cff6-4a80-82d9-3de32084c7cd	67	Trening va karera rivojlanish tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	2	Natija: Yillik o‘quv rejasi, karera xaritasi, ichki bilim bazasi. KPI: Xodim boshiga yiliga ≥16 soat trening		\N	cjm:B02:Trening va madaniyat	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
5b03f48b-4326-4c51-bfa2-ed957359a938	a174bbe9-cff6-4a80-82d9-3de32084c7cd	68	Konversiyaga yo‘naltirilgan sayt / lending ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	2	Natija: Sayt strukturasi, kontent, lead formalari, analitika ulanishi. KPI: Sayt konversiyasi ≥2%		\N	cjm:B03:Veb-sayt	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
10ba4f3f-cfc2-4a16-a06d-d6138143eb0d	a174bbe9-cff6-4a80-82d9-3de32084c7cd	69	Jarayonlarni avtomatlashtirish ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	2	Natija: Avtomatlashtirish xaritasi, integratsiyalar, botlar va shablonlar. KPI: Qo‘lda bajariladigan ishlarning ≥30% qisqarishi		\N	cjm:B09:Avtomatlashtirish	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
d97efe26-1b44-45ed-b7b3-e1ba391951f0	a174bbe9-cff6-4a80-82d9-3de32084c7cd	70	Video kontent tizimi ishlab chiqilsin va joriy qilinsin			Adxambek Azimovich			2027-01-11	2027-02-10	Reja	2	Natija: Video rubrikalar, senariy shablonlari, e’lon jadvali. KPI: Oyiga ≥4 video		\N	cjm:B03:YouTube va video	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 19:48:05.689032+00	2026-11-11 19:48:05.689032+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.users (id, login, name, pass_hash, role, dirs, perms, active, must_change, created_at, phone) FROM stdin;
28d0d2f6-fe4a-4410-a3a4-0395bb658ecd	Hamidillo	Hamidillo	scrypt$e38a2c0a078eeafa04c57755f6dd2a63$b98243113b37865084982ce9b9548df870f34c03ea49990fa6da99bd9761a8e33c2704720adb07c5c5faffa6811430a8f86bdbf8b12bb9fe6bbb623ccf50899b	shogird	[]	[]	t	t	2026-11-12 04:16:34.853893+00	\N
ccf83b8c-386d-445d-a8e5-29a0cb97a894	Nigina	Nigina	scrypt$a076f742fae704309d9da3d43be4e011$aa07cd30577f1473a336265e40c47c486fba92c47e4541ab8411e06260cd49e66e4f592a0f53631cead1202fb2b5bcaac8937ac7e162820d90eabfd071adf5fe	shogird	[]	[]	t	t	2026-11-12 04:17:15.372547+00	\N
37a86074-828b-4062-be93-72f53a12f101	Shaxzoda	Shaxzoda	scrypt$44ceb6175d0052f3e60c58ef15740f27$66b9de2fc035a31740c9b7cb044bdcd426ea6828f8865923081cb68744e7e5a8d7ec4dc94b783b739bc237a4d525a7342d4db3928cc104aa4fc75069c630cc37	shogird	[]	[]	t	t	2026-11-12 04:18:24.881171+00	\N
35880ae5-bc60-4385-8df6-6aa3d61285b3	investor	Investor (demo)	scrypt$95a86fb8cc48766b7343a2b3c059e96f$19e355439ad20f2a51016ebfbe2f1b13620a752bae616b3c7af0e8edf8a36832ff53e80bffd5757fdcf56e2735b06413e5bb930edcce08cf38625218a4c8b845	xodim	[]	[]	t	f	2026-11-12 10:44:19.958829+00	\N
34eb5064-38ff-4194-a97f-a1a1f95389b1	Nurali1	Nurali	scrypt$29c06d29cd4183e22740bcb97bcae180$8e7f6c409a549634dde6a17a269a93dde767b8c6bface5526921cf9744e20c773ea4b9cda575d09e201bb0c897ecfeb4ada5543c8e3eb6a233bb4ec7a153e509	shogird	[]	[]	t	f	2026-11-12 04:17:46.035637+00	\N
7611987c-a118-4aba-b746-30e22f62787f	Nurali	Nurali Ishburiyev	scrypt$c38b3722984f08f1cdc15da385864680$7339c4295afbe6a8346a8713eb79056399130211791abbb6a184cea44a15e7b5918dea24103caa03a28d2ec1542573468d04edbf4b5b106cb36214ddfe02e7bb	admin	[]	[]	t	f	2026-11-11 18:33:48.720196+00	\N
7076bde1-49a6-466c-9f2b-9adc960f4b70	Ustoz	Axrolxo'ja Raxmatxo'jayev	scrypt$66b16e510a1a109c169d2ea2ba52a289$d24c5a7a2eb1d1d914cee966867a7642358ba483e3dfeec852db4bf8a62d93e9c56d25286d4447ba23ab02df7143a9ed65139ff2cd2f8d8cfdf42c67811c44b5	rahbar	[]	[]	t	t	2026-11-11 18:35:04.918769+00	\N
18db7494-8ee7-40b6-8667-b1068dc49c9e	Adxambek	Adxambek Azimovich	scrypt$07164f6a1fa9e2ddbfde5ff3683d8c8f$21115cda2dc23b2a0d4d441460acbef3601a8ebf39788b929e1ac289e2605bdba7be00d6a365d4b704e27a758c4afcd407263a2003e03e9c567f81af24cc317a	pm	[]	[]	t	t	2026-11-11 18:44:14.061459+00	\N
f4dc397e-cc3f-4bb4-b8c5-e1a44bd90dc8	Ahmadjon	Ahmadjon	scrypt$a3face152fe1cdaccb7c726df6d93857$9339b6063995f6c24895d7d76196c8fa1605123ee19190a76fb62769ef952e97a7c625d6da7daaafe544876b134d67771de4e2c8cfa56b959be1e6f2889cd59e	yordamchi	[]	[]	t	f	2026-11-12 04:15:27.666257+00	\N
99238520-d4f9-4bf1-9077-c2e2d11b0007	998994428358	Nurali	scrypt$0accabbedcad071f47326713bed62972$8c1c0b7bfce924eea3528f06d93eb05fb2b7bbd7a3387112a2f8e11d6d768cbb23c8f18f5f966b167cca6f0628ce0dbcaeaafb8ed8a81c262a065ec9c236e38c	ega	[]	[]	t	f	2026-12-09 16:20:31.249726+00	998994428358
\.


--
-- Name: history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: diagnostika
--

SELECT pg_catalog.setval('public.history_id_seq', 23, true);


--
-- Name: q_overrides_id_seq; Type: SEQUENCE SET; Schema: public; Owner: diagnostika
--

SELECT pg_catalog.setval('public.q_overrides_id_seq', 1, false);


--
-- Name: benchmarks benchmarks_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.benchmarks
    ADD CONSTRAINT benchmarks_pkey PRIMARY KEY (industry, key);


--
-- Name: content_items content_items_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.content_items
    ADD CONSTRAINT content_items_pkey PRIMARY KEY (id);


--
-- Name: diagnostics diagnostics_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.diagnostics
    ADD CONSTRAINT diagnostics_pkey PRIMARY KEY (id);


--
-- Name: directions directions_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.directions
    ADD CONSTRAINT directions_pkey PRIMARY KEY (key);


--
-- Name: history history_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.history
    ADD CONSTRAINT history_pkey PRIMARY KEY (id);


--
-- Name: members members_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_pkey PRIMARY KEY (diag_id, user_id);


--
-- Name: payouts payouts_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.payouts
    ADD CONSTRAINT payouts_pkey PRIMARY KEY (id);


--
-- Name: q_overrides q_overrides_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.q_overrides
    ADD CONSTRAINT q_overrides_pkey PRIMARY KEY (id);


--
-- Name: service_prices service_prices_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.service_prices
    ADD CONSTRAINT service_prices_pkey PRIMARY KEY (key);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (token_hash);


--
-- Name: settings settings_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.settings
    ADD CONSTRAINT settings_pkey PRIMARY KEY (key);


--
-- Name: snapshots snapshots_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.snapshots
    ADD CONSTRAINT snapshots_pkey PRIMARY KEY (diag_id, day);


--
-- Name: ssp_facts ssp_facts_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.ssp_facts
    ADD CONSTRAINT ssp_facts_pkey PRIMARY KEY (diag_id, row_id, day);


--
-- Name: tasks tasks_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: content_diag_ix; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE INDEX content_diag_ix ON public.content_items USING btree (diag_id, kind, day);


--
-- Name: diagnostics_owner_name_uq; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE UNIQUE INDEX diagnostics_owner_name_uq ON public.diagnostics USING btree (COALESCE(created_by, '00000000-0000-0000-0000-000000000000'::uuid), lower(name));


--
-- Name: diagnostics_share_uq; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE UNIQUE INDEX diagnostics_share_uq ON public.diagnostics USING btree (share_token) WHERE (share_token IS NOT NULL);


--
-- Name: history_diag_ix; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE INDEX history_diag_ix ON public.history USING btree (diag_id, at DESC);


--
-- Name: payouts_diag_ix; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE INDEX payouts_diag_ix ON public.payouts USING btree (diag_id);


--
-- Name: tasks_diag_ix; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE INDEX tasks_diag_ix ON public.tasks USING btree (diag_id, sort);


--
-- Name: tasks_src_uq; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE UNIQUE INDEX tasks_src_uq ON public.tasks USING btree (diag_id, src) WHERE (src IS NOT NULL);


--
-- Name: users_login_uq; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE UNIQUE INDEX users_login_uq ON public.users USING btree (lower(login));


--
-- Name: content_items content_items_diag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.content_items
    ADD CONSTRAINT content_items_diag_id_fkey FOREIGN KEY (diag_id) REFERENCES public.diagnostics(id) ON DELETE CASCADE;


--
-- Name: history history_diag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.history
    ADD CONSTRAINT history_diag_id_fkey FOREIGN KEY (diag_id) REFERENCES public.diagnostics(id) ON DELETE CASCADE;


--
-- Name: history history_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.history
    ADD CONSTRAINT history_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: members members_diag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_diag_id_fkey FOREIGN KEY (diag_id) REFERENCES public.diagnostics(id) ON DELETE CASCADE;


--
-- Name: members members_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.members
    ADD CONSTRAINT members_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: payouts payouts_diag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.payouts
    ADD CONSTRAINT payouts_diag_id_fkey FOREIGN KEY (diag_id) REFERENCES public.diagnostics(id) ON DELETE CASCADE;


--
-- Name: payouts payouts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.payouts
    ADD CONSTRAINT payouts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: snapshots snapshots_diag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.snapshots
    ADD CONSTRAINT snapshots_diag_id_fkey FOREIGN KEY (diag_id) REFERENCES public.diagnostics(id) ON DELETE CASCADE;


--
-- Name: ssp_facts ssp_facts_diag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.ssp_facts
    ADD CONSTRAINT ssp_facts_diag_id_fkey FOREIGN KEY (diag_id) REFERENCES public.diagnostics(id) ON DELETE CASCADE;


--
-- Name: ssp_facts ssp_facts_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.ssp_facts
    ADD CONSTRAINT ssp_facts_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: tasks tasks_diag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.tasks
    ADD CONSTRAINT tasks_diag_id_fkey FOREIGN KEY (diag_id) REFERENCES public.diagnostics(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict 5eOz9hVni7ciV3pun4nzWkxEXT2ZpPRxpHAjpIiz5xKWDn1Qoc0M8bY6zFzm5fu

