--
-- PostgreSQL database dump
--

\restrict mnf0OtrABgYwzFUHvuOGYhcqA59EdDdrdHxEay7xoQbI8K6l11NUEKZArHMQ7Zs

-- Dumped from database version 16.15
-- Dumped by pg_dump version 16.15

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
    created_by uuid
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
    CONSTRAINT members_role_check CHECK ((role = ANY (ARRAY['pm'::text, 'pm_yordamchi'::text, 'shogird'::text])))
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
-- Name: snapshots; Type: TABLE; Schema: public; Owner: diagnostika
--

CREATE TABLE public.snapshots (
    diag_id uuid NOT NULL,
    day date NOT NULL,
    data jsonb NOT NULL
);


ALTER TABLE public.snapshots OWNER TO diagnostika;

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
    CONSTRAINT users_role_check CHECK ((role = ANY (ARRAY['admin'::text, 'rahbar'::text, 'yordamchi'::text, 'pm'::text, 'pm_yordamchi'::text, 'shogird'::text, 'xodim'::text])))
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
oquv	kliklar	1	2	3	5	2026-11-11 09:34:36.315067+00
universal	kliklar	1	2	3	5	2026-11-11 09:34:36.315067+00
oquv	qiziqish	15	25	35	45	2026-11-11 09:34:36.315067+00
universal	qiziqish	15	25	35	45	2026-11-11 09:34:36.315067+00
oquv	murojaat	20	30	40	50	2026-11-11 09:34:36.315067+00
universal	murojaat	20	30	40	50	2026-11-11 09:34:36.315067+00
oquv	diagnostika	15	30	45	60	2026-11-11 09:34:36.315067+00
universal	diagnostika	15	30	45	60	2026-11-11 09:34:36.315067+00
oquv	shartnoma	20	30	40	55	2026-11-11 09:34:36.315067+00
universal	shartnoma	20	30	40	55	2026-11-11 09:34:36.315067+00
oquv	qayta	75	85	92	97	2026-11-11 09:34:36.315067+00
universal	qayta	75	85	92	97	2026-11-11 09:34:36.315067+00
oquv	tavsiya	0.5	1.5	3	5	2026-11-11 09:34:36.315067+00
universal	tavsiya	0.5	1.5	3	5	2026-11-11 09:34:36.315067+00
\.


--
-- Data for Name: diagnostics; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.diagnostics (id, name, cjm, ejm, funnel, sim, created_at, updated_at, prices, contract, share_token, created_by) FROM stdin;
1ce8c4fb-e479-46a7-bac4-e4acedee664e	Tizim markaz noyabr 2026	{"v": 1, "ans": {}, "ind": "universal", "screen": "audit", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "", "name": "Tizim markaz noyabr 2026", "check": "", "model": "B2C", "pains": "", "staff": "", "years": "", "region": "", "auditor": "Tizim Markaz", "clients": "", "revenue": "", "branches": "", "channels": "", "industry": "", "products": ""}, "curBlock": "B01", "discount": 0, "services": {}}	{"v": 1, "ans": {}, "ind": "universal", "screen": "profile", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "", "name": "Tizim markaz noyabr 2026", "check": "", "model": "B2C", "pains": "", "staff": "", "years": "", "region": "", "auditor": "Tizim Markaz", "clients": "", "revenue": "", "branches": "", "channels": "", "industry": "", "products": ""}, "curBlock": "B01", "discount": 0, "services": {}}	{}	{}	2026-11-11 04:56:31.839535+00	2026-11-11 04:57:41.333665+00	{}	{}	\N	\N
a174bbe9-cff6-4a80-82d9-3de32084c7cd	Bolajon xususiy maktabi — 2026 noyabr	{"v": 1, "ans": {"B01-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "«Nega aynan Bolajon?» degan savolga aniq javob yo‘q"}, "B03-0-4": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-0": {"v": "HA", "ev": "Screenshot", "note": "Instagram sahifa faol, ≈ 11 000 obunachi"}, "B03-2-1": {"v": "HA", "ev": "Screenshot", "note": "Business account yoqilgan"}, "B03-2-2": {"v": "HA", "ev": "Screenshot", "note": "Bio to‘liq: yosh, sinflar, manzil"}, "B03-2-3": {"v": "HA", "ev": "Screenshot", "note": "Telefon, manzil va Telegram profilda bor"}, "B03-2-4": {"v": "HA", "ev": "Screenshot", "note": "Highlightlar bir xil dizaynda"}, "B03-2-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-2-6": {"v": "HA", "ev": "Screenshot", "note": "Haftasiga 4–5 ta post"}, "B03-2-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-2-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-2-9": {"v": "HA", "ev": "Screenshot", "note": "Postlarda «Direktga yozing» chaqiruvi bor"}, "B03-3-0": {"v": "HA", "ev": "Screenshot", "note": "Telegram kanal ≈ 600 obunachi"}, "B03-3-1": {"v": "HA", "ev": "Screenshot", "note": "Nom, logotip, tavsif bor"}, "B03-3-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Veb-sayt yo‘q"}, "B03-4-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-4-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-5-0": {"v": "HA", "ev": "Screenshot", "note": "Google Maps’da bor: reyting 4.6, 41 ta sharh"}, "B03-5-1": {"v": "HA", "ev": "Screenshot", "note": "Manzil, telefon, ish vaqti to‘g‘ri"}, "B03-5-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-5-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-5-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-5-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-5-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-6-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-7-0": {"v": "HA", "ev": "Screenshot", "note": "Meta Ads har oy ishlaydi"}, "B03-7-1": {"v": "HA", "ev": "Statistika", "note": "Reklama byudjeti ≈ 8 mln so‘m/oy (namunaviy)"}, "B03-7-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-7-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Reklama to‘lanadi, lekin bitta murojaat narxi va undan nechta shartnoma chiqqani hisoblanmaydi"}, "B03-7-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Bitta o‘quvchini jalb qilish narxi noma’lum"}, "B03-7-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-7-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-7-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": "Ota-onalar fikri faqat Instagram izohlarida"}, "B04-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Bolalar natijalari (o‘qish tezligi, ingliz tili) ko‘rsatilmaydi"}, "B04-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Instagram xabarlari SMM mutaxassisida, qo‘ng‘iroqlar administratorda — bitta joyda emas"}, "B05-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Instagram xabarlariga 3–24 soatda javob beriladi, kechqurun va dam olish kunlari javob yo‘q"}, "B05-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Ish vaqtidan keyin kelgan xabarlarga ertasi kuni javob beriladi yoki umuman berilmaydi"}, "B05-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Javobsiz qolgan xabarlar sanalmaydi"}, "B05-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "CRM yo‘q. Murojaatlar Instagram chatlarida qolib ketadi"}, "B05-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Nega ota-ona kelmagani yozilmaydi"}, "B05-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Skript yo‘q, birinchi savolga narx aytiladi va suhbat tugaydi"}, "B05-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Maktabni ko‘rib ketganlarga qayta qo‘ng‘iroq qilinmaydi"}, "B05-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-4-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-3": {"v": "HA", "ev": "Statistika", "note": "Oylik to‘lov 2,5 mln so‘m (namunaviy)"}, "B05-4-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-4-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "To‘lov Click/Payme, shartnoma o‘sha kuni"}, "B06-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-5": {"v": "HA", "ev": "Shartnoma", "note": "Ikkinchi farzand uchun 15% chegirma"}, "B07-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "O‘quv yili davomida ≈ 20% o‘quvchi ketadi (taxmin), hisob yo‘q"}, "B07-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Ketgan oilalardan sabab so‘ralmaydi"}, "B07-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Tavsiya dasturi yo‘q"}, "B08-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-1-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B09-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B09-2-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-0-5": {"v": "HA", "ev": "Tasdiqlangan hujjat", "note": "Maktabning alohida hisob raqami bor"}, "B10-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-2-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-2-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-3-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-3-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B10-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B10-3-3": {"v": "HA", "ev": "Shartnoma", "note": "Shartnomada to‘lov muddati belgilangan"}, "B11-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B11-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B11-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B11-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-2": {"v": "HA", "ev": "Screenshot", "note": "SMM mutaxassisi post matnlarini AI bilan tayyorlaydi"}, "B11-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B11-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B12-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B12-0-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B12-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-0": {"v": "HA", "ev": "Tasdiqlangan hujjat", "note": "Davlat standarti + ingliz tili va mental arifmetika dasturi"}, "IND-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Sinov dars stsenariysi yo‘q"}, "IND-0-5": {"v": "HA", "ev": "Google Sheets / dashboard", "note": "Davomat Google Sheets’da yuritiladi"}, "IND-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "O‘quvchi ketish sabablari yozilmaydi"}, "IND-0-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-2-10": {"v": "HA", "ev": "Screenshot", "note": "SMM mutaxassisi qamrovni oyma-oy yozib boradi"}, "B03-2-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-10": {"v": "N/A", "ev": "Dalil yo‘q", "note": "Maktab uchun qo‘llanilmaydi"}, "IND-0-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}}, "ind": "oquv", "screen": "audit", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "12 oy ichida yangi shartnomalarni oyiga 7 tadan 21 taga yetkazish (3 barobar), o‘quvchilarni 140 dan 225 ga yetkazish", "name": "Bolajon xususiy maktabi", "check": "2 500 000 so‘m/oy (namunaviy)", "model": "B2C", "pains": "1. Reklamaga har oy pul ketadi, Instagramga ko‘p yozishadi, lekin shartnoma kam — oyiga 6–7 ta\\n2. Instagram xabarlariga kech javob beriladi, ko‘p ota-ona javobsiz qoladi\\n3. O‘quv yili o‘rtasida o‘quvchilar ketadi (yiliga ≈ 20%), sababi noma’lum", "staff": "26 (16 o‘qituvchi va tarbiyachi, 10 ma’muriy-texnik xodim)", "years": "4", "region": "Toshkent shahri", "auditor": "Tizim Markaz", "clients": "140 o‘quvchi (sig‘im — 240 o‘rin)", "revenue": "≈ 350 mln so‘m/oy (namunaviy)", "branches": "1", "channels": "Instagram (faol, target reklama), Telegram kanal, Click/Payme orqali to‘lov, tanishlar tavsiyasi", "industry": "Ta’lim — xususiy boshlang‘ich maktab (tayyorlov guruhi + 1–4-sinf)", "products": "Maktabga tayyorlov guruhi (5–6 yosh), 1–4-sinf, ingliz tili, mental arifmetika, to‘liq kun rejimi, yozgi lager"}, "curBlock": "B01", "discount": 0, "services": {"SRV_AI": true, "SRV_JD": true, "SRV_CJM": true, "SRV_CRM": true, "SRV_FIN": true, "SRV_KPI": true, "SRV_LID": true, "SRV_NPS": true, "SRV_OKR": true, "SRV_ONB": true, "SRV_REP": false, "SRV_RET": true, "SRV_SOP": true, "SRV_WEB": false, "SRV_RISK": false, "SRV_SWOT": true, "SRV_MEDIA": true, "SRV_MIJOZ": true, "SRV_STRAT": true, "SRV_SKRIPT": true, "SRV_TAKTIK": true, "SRV_KONTENT": true, "SRV_RAQOBAT": true, "SRV_CHATPLACE": true}}	{"v": 1, "ans": {"B01-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Vakansiyalarda maosh ko‘rsatilmaydi"}, "B01-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-1-4": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-1-8": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-2-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-2-7": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-2-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-0-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Suhbatda KPI tushuntirilmaydi, chunki KPI yo‘q"}, "B02-1-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-5": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-1-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-1-9": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-2-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B02-2-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-9": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-1-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-2-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "O‘qituvchi va administratorlar uchun KPI yo‘q"}, "B04-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-0": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-1-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-1-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-2-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "O‘quvchini saqlab qolish xodimlar KPIsiga kirmaydi"}, "B04-3-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-4-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-4-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-4-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-4-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-3": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B05-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-0-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": "Xodimlar almashinuvi hisoblanmaydi (tarbiyachilar tez-tez almashadi — taxmin)"}, "B05-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-1-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-2-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-2-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-0": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B05-3-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-3-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B05-3-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-4": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B05-3-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-3-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B05-3-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B05-3-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-0-4": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-0-6": {"v": "HA", "ev": "Shartnoma", "note": "Mehnat shartnomalari yagona namunada"}, "B06-0-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-9": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-1-0": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-1-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-1-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-2-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-2-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-2-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-2-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-2-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-2-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-2-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-2": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-1-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B07-1-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B07-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B08-0-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "SMM va administrator matnlarni AI bilan tayyorlaydi"}, "B08-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-5": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B08-0-6": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B08-0-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B08-0-8": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B08-0-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-0": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-3": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-6": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-7": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-9": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-0": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-1": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-2": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-4": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-1-6": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-7": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-8": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-1-9": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-0": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-3": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-5": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-2-6": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-2-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-8": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-2-9": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-0-10": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-11": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-15": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-0-16": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-17": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B01-0-18": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B01-0-19": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-20": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-21": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-1-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-10": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-1-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-12": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-14": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-15": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-16": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-17": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B02-3-18": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B02-3-19": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-0-10": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-0-11": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-0-12": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-10": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B03-3-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-12": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B03-3-13": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B03-3-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-0-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-0-13": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-10": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-3-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-12": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-3-13": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-15": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-16": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B04-3-17": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-18": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B04-3-19": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-20": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B04-3-21": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-3-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-11": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B05-3-12": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B05-3-13": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B05-3-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B06-0-10": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-0-11": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "B06-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B06-0-13": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B08-0-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B08-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "B08-0-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-10": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-14": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-15": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-16": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-0-17": {"v": "HA", "ev": "Real jarayon ko‘rsatildi", "note": "Suhbat davomida amalda ko‘rsatildi"}, "IND-0-18": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-0-19": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-10": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-1-11": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-1-12": {"v": "QISMAN", "ev": "Faqat og‘zaki", "note": ""}, "IND-1-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "IND-1-14": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}}, "ind": "oquv", "screen": "dash", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "Qabul (sotuv) xodimini KPI bilan yollash, onboarding va xodimlarni ushlab qolish tizimini joriy qilish", "name": "Bolajon xususiy maktabi", "check": "2 500 000 so‘m/oy (namunaviy)", "model": "B2C", "pains": "1. Tarbiyachi va o‘qituvchilar tez-tez almashadi\\n2. Xodimlar uchun KPI va baholash tizimi yo‘q\\n3. Administrator va SMM mutaxassisi sotuvga o‘qitilmagan", "staff": "26 (16 o‘qituvchi va tarbiyachi, 10 ma’muriy-texnik xodim)", "years": "4", "region": "Toshkent shahri", "auditor": "Tizim Markaz", "clients": "140 o‘quvchi (sig‘im — 240 o‘rin)", "revenue": "≈ 350 mln so‘m/oy (namunaviy)", "branches": "1", "channels": "Instagram (faol, target reklama), Telegram kanal, Click/Payme orqali to‘lov, tanishlar tavsiyasi", "industry": "Ta’lim — xususiy boshlang‘ich maktab (tayyorlov guruhi + 1–4-sinf)", "products": "Maktabga tayyorlov guruhi (5–6 yosh), 1–4-sinf, ingliz tili, mental arifmetika, to‘liq kun rejimi, yozgi lager"}, "curBlock": "B01", "discount": 0, "services": {"SRV_AI": false, "SRV_KPI": true, "SRV_SOP": false, "SRV_JALB": false, "SRV_MIJOZ": false, "SRV_NATIJA": false, "SRV_HRHUJJAT": true, "SRV_QONIQISH": false, "SRV_SARALASH": true, "SRV_MADANIYAT": false, "SRV_RAHBARLIK": false, "SRV_RETENTION": true, "SRV_VAKANSIYA": true, "SRV_ONBOARDING": true, "SRV_MOTIVATSIYA": false, "SRV_RIVOJLANISH": false}}	{"u": {"qayta": 1, "kliklar": 1.2, "tavsiya": 1.5, "murojaat": 0.4, "qiziqish": 0.3, "shartnoma": 0.5, "diagnostika": 0.5, "xabardorlik": 4}, "vals": {"qayta": 1, "kliklar": 6000, "tavsiya": 5, "murojaat": 460, "qiziqish": 1300, "shartnoma": 40, "diagnostika": 103, "xabardorlik": 90000}, "price": 3200000, "labels": {"qayta": "Qayta sotuv", "kliklar": "Sahifaga kirgan", "tavsiya": "Tavsiya orqali kelgan", "murojaat": "Murojaat (yozgan / qo‘ng‘iroq)", "qiziqish": "Qiziqgan (yozgan)", "shartnoma": "Shartnoma", "diagnostika": "Maktabga kelgan / sinov dars", "xabardorlik": "Reklama/postni ko‘rgan"}, "target": {"goal": 250, "mode": "manual", "level": "ortacha", "locks": {"qayta": 10, "tavsiya": 5}, "rates": {}, "months": 3, "values": {"qayta": 10, "kliklar": 10228, "tavsiya": 5, "murojaat": 767, "qiziqish": 2557, "shartnoma": 69, "diagnostika": 230, "xabardorlik": 511400}, "goalType": "total", "confirmed": true}, "usdRate": 12800, "adBudget": 40, "adPeriod": "day", "capacity": 300, "students": 46, "maxGrowth": 3, "adCurrency": "USD"}	{"cjm": {"B03-0-0": "HA", "B03-0-1": "HA", "B03-0-2": "HA", "B03-0-3": "HA", "B03-0-5": "HA", "B03-0-6": "HA", "B03-4-0": "HA", "B03-4-1": "HA", "B03-4-2": "HA", "B03-4-3": "HA", "B03-4-4": "HA", "B03-4-5": "HA", "B03-4-6": "HA", "B03-4-7": "HA", "B03-4-8": "HA", "B03-4-9": "HA", "B04-1-0": "HA", "B04-1-1": "HA", "B04-1-2": "HA", "B04-1-3": "HA", "B04-1-4": "HA", "B04-1-5": "HA", "B05-2-0": "HA", "B05-2-1": "HA", "B05-2-2": "HA", "B05-2-3": "HA", "B05-2-4": "HA", "B05-2-5": "HA", "B05-2-6": "HA", "B07-0-0": "HA", "B07-0-1": "HA", "B07-0-2": "HA", "B07-0-3": "HA", "B07-0-4": "HA", "B07-1-0": "HA", "B07-1-1": "HA", "B07-1-2": "HA", "B07-1-3": "HA", "B07-1-4": "HA", "B07-1-6": "HA"}, "ejm": {"B03-0-0": "HA", "B03-0-1": "HA", "B03-0-3": "HA", "B03-0-4": "HA", "B03-0-5": "HA", "B03-0-6": "HA", "B03-0-7": "HA", "B03-0-8": "HA", "B03-1-0": "HA", "B03-1-1": "HA", "B03-1-2": "HA", "B03-1-3": "HA", "B03-1-4": "HA", "B03-1-5": "HA", "B03-1-6": "HA", "B03-1-8": "HA", "B03-1-9": "HA", "B03-2-0": "HA", "B03-2-1": "HA", "B03-2-2": "HA", "B03-2-3": "HA", "B03-2-4": "HA", "B03-0-10": "HA", "B03-0-12": "HA"}}	2026-11-11 05:13:42.625904+00	2026-11-11 16:54:44.366927+00	{}	{}	\N	\N
cce74b8a-5868-4d1f-a6fb-828c5c789e7b	BA holding	{"v": 1, "ans": {"B01-0-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-1-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-0": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-1": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-2": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-3": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-4": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-2-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}}, "ind": "ishlab", "screen": "roadmap", "profile": {"crm": "Bor", "erp": "Bor", "date": "2026-11-11", "goal": "", "name": "BA holding", "check": "100000000", "model": "Aralash", "pains": "", "staff": "7800", "years": "15", "region": "O'zbekiston", "auditor": "Tizim Markaz", "clients": "500000", "revenue": "500000000000-800000000000", "branches": "15", "channels": "Tavsiya", "industry": "Metallurgiya", "products": "Konchilik"}, "curBlock": "B01", "discount": 0, "services": {"SRV_JD": true, "SRV_CJM": true, "SRV_KPI": true, "SRV_LID": true, "SRV_OKR": true, "SRV_ONB": true, "SRV_TAKTIK": true, "SRV_KONTENT": true}}	{"v": 1, "ans": {"B01-0-0": {"v": "HA", "ev": "Statistika", "note": ""}, "B01-0-1": {"v": "HA", "ev": "Tanlanmagan", "note": ""}, "B01-0-2": {"v": "QISMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-0-3": {"v": "QISMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-0-4": {"v": "HA", "ev": "Tanlanmagan", "note": ""}, "B01-0-5": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-6": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-7": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-9": {"v": "BILMAYMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-0-11": {"v": "N/A", "ev": "Dalil yo‘q", "note": ""}, "B01-0-12": {"v": "N/A", "ev": "Dalil yo‘q", "note": ""}, "B01-0-13": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-14": {"v": "N/A", "ev": "Dalil yo‘q", "note": ""}, "B01-0-15": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-16": {"v": "QISMAN", "ev": "Dalil yo‘q", "note": ""}, "B01-0-18": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-19": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-20": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-21": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}, "B01-0-22": {"v": "YO'Q", "ev": "Dalil yo‘q", "note": ""}}, "ind": "universal", "screen": "proposal", "profile": {"crm": "Bor", "erp": "Bor", "date": "2026-11-11", "goal": "", "name": "BA holding", "check": "100000000", "model": "Aralash", "pains": "", "staff": "7800", "years": "15", "region": "O'zbekiston", "auditor": "Tizim Markaz", "clients": "500000", "revenue": "500000000000-800000000000", "branches": "15", "channels": "Tavsiya", "industry": "Metallurgiya", "products": "Konchilik"}, "curBlock": "B01", "discount": 0, "services": {"SRV_VAKANSIYA": true}}	{"vals": {"qayta": 0, "kliklar": 0, "tavsiya": 0, "murojaat": 0, "qiziqish": 0, "shartnoma": 0, "diagnostika": 0, "xabardorlik": 0}, "price": 0, "labels": {"qayta": "Qayta sotuv", "kliklar": "Sahifaga kirgan", "tavsiya": "Tavsiya orqali kelgan", "murojaat": "Murojaat (yozgan / qo‘ng‘iroq)", "qiziqish": "Qiziqqan (yozgan)", "shartnoma": "Shartnoma", "diagnostika": "Diagnostika / uchrashuv", "xabardorlik": "Reklama/postni ko‘rgan"}, "target": {"goal": 0, "mode": "auto", "level": "yaxshi", "locks": {}, "rates": {}, "months": 3, "values": {"qayta": 0, "kliklar": 0, "tavsiya": 0, "murojaat": 0, "qiziqish": 0, "shartnoma": 0, "diagnostika": 0, "xabardorlik": 0}, "goalType": "monthly", "confirmed": true}, "usdRate": 12800, "adBudget": 0, "adPeriod": "month", "students": 0, "adCurrency": "UZS"}	{"cjm": {"B03-2-0": "HA", "B03-2-1": "HA", "B03-2-2": "HA"}, "ejm": {"B01-0-0": "N/A", "B01-0-1": "N/A", "B01-0-2": "N/A", "B01-0-3": "N/A", "B01-0-4": "N/A", "B01-0-5": "N/A", "B01-0-6": "N/A", "B01-0-7": "N/A", "B01-0-9": "N/A", "B01-0-13": "N/A", "B01-0-15": "N/A", "B01-0-16": "N/A", "B01-0-18": "N/A", "B01-0-19": "N/A", "B01-0-20": "N/A", "B01-0-21": "N/A", "B01-0-22": "N/A"}}	2026-11-11 12:25:08.521123+00	2026-11-11 13:11:03.371225+00	{}	{}	\N	\N
20613ec1-0aa8-4edd-8fd0-4616c6404ba2	Markaz Toshkent	{"v": 1, "ans": {}, "ind": "it", "screen": "proposal", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "", "name": "Markaz Toshkent", "check": "", "model": "B2C", "pains": "", "staff": "", "years": "", "region": "", "auditor": "Tizim Markaz", "clients": "", "revenue": "", "branches": "", "channels": "", "industry": "", "products": ""}, "curBlock": "B01", "discount": 0, "services": {}}	{"ind": "universal", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "", "name": "Markaz Toshkent", "check": "", "model": "B2C", "pains": "", "staff": "", "years": "", "region": "", "auditor": "Tizim Markaz", "clients": "", "revenue": "", "branches": "", "channels": "", "industry": "", "products": ""}, "curBlock": "B01"}	{"vals": {"qayta": 0, "kliklar": 0, "tavsiya": 0, "murojaat": 0, "qiziqish": 0, "shartnoma": 0, "diagnostika": 0, "xabardorlik": 0}, "price": 0, "labels": {"qayta": "Qayta sotuv", "kliklar": "Sahifaga kirgan", "tavsiya": "Tavsiya orqali kelgan", "murojaat": "Murojaat (yozgan / qo‘ng‘iroq)", "qiziqish": "Qiziqqan (yozgan)", "shartnoma": "Shartnoma", "diagnostika": "Diagnostika / uchrashuv", "xabardorlik": "Reklama/postni ko‘rgan"}, "target": {"goal": 0, "mode": "auto", "level": "yaxshi", "locks": {}, "rates": {}, "months": 3, "values": {"qayta": 0, "kliklar": 0, "tavsiya": 0, "murojaat": 0, "qiziqish": 0, "shartnoma": 0, "diagnostika": 0, "xabardorlik": 0}, "goalType": "monthly", "confirmed": true}, "usdRate": 12800, "adBudget": 0, "adPeriod": "month", "students": 0, "adCurrency": "UZS"}	{}	2026-11-11 13:14:08.027671+00	2026-11-11 13:21:36.037063+00	{}	{}	\N	\N
8dd2fedf-6372-4019-9c82-3dcefbfad7b9	Dono - noyabr 2026	{"v": 1, "ans": {}, "ind": "universal", "screen": "profile", "profile": {"crm": "Yo‘q", "erp": "Yo‘q", "date": "2026-11-11", "goal": "", "name": "Dono - noyabr 2026", "check": "", "model": "B2C", "pains": "", "staff": "", "years": "", "region": "", "auditor": "Tizim Markaz", "clients": "", "revenue": "", "branches": "", "channels": "", "industry": "", "products": ""}, "curBlock": "B01", "discount": 0, "services": {}}	{}	{"u": {"qayta": 2, "kliklar": 5, "tavsiya": 2, "murojaat": 5, "qiziqish": 5, "shartnoma": 3, "diagnostika": 4, "xabardorlik": 5}, "vals": {"qayta": 1, "kliklar": 680, "tavsiya": 1, "murojaat": 25, "qiziqish": 320, "shartnoma": 3, "diagnostika": 8, "xabardorlik": 15100}, "labels": {"qayta": "Qayta sotuv", "kliklar": "Sahifaga kirgan", "tavsiya": "Tavsiya orqali kelgan", "murojaat": "Murojaat (yozgan / qo‘ng‘iroq)", "qiziqish": "Qiziqqan (yozgan)", "shartnoma": "Shartnoma", "diagnostika": "Diagnostika / uchrashuv", "xabardorlik": "Reklama/postni ko‘rgan"}}	{}	2026-11-11 06:15:00.282195+00	2026-11-11 07:07:53.837323+00	{}	{}	\N	\N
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
\.


--
-- Data for Name: members; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.members (diag_id, user_id, role, blocks) FROM stdin;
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
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.sessions (token_hash, user_id, created_at, expires_at) FROM stdin;
c0668f82bbf2dc4e4ecbeeaecda2ffb681e2cafda6ea6b8a5585b885a723acd5	7611987c-a118-4aba-b746-30e22f62787f	2026-11-11 18:33:48.776132+00	2026-12-11 18:33:48.776132+00
f74ec6d373e58739a3e7b2bc30778cd1f5be1ca02fd7c322e0f3fbbef5e12001	7076bde1-49a6-466c-9f2b-9adc960f4b70	2026-11-11 18:40:08.117537+00	2026-12-11 18:40:08.117537+00
\.


--
-- Data for Name: snapshots; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.snapshots (diag_id, day, data) FROM stdin;
a174bbe9-cff6-4a80-82d9-3de32084c7cd	2026-11-11	{"cjm": 21.9, "ejm": 29.8, "blocks": {"cjm": {"B01": 17.3, "B02": 19.1, "B03": 36.1, "B04": 23.2, "B05": 4.9, "B06": 25, "B07": 16.9, "B08": 0, "B09": 27.6, "B10": 28.1, "B11": 10.1, "B12": 14.1, "IND": 40.9}, "ejm": {"B01": 20.6, "B02": 31.8, "B03": 21.3, "B04": 28.4, "B05": 19.4, "B06": 47.8, "B07": 12.2, "B08": 39.4, "IND": 47.4}}, "overall": 25.9}
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.users (id, login, name, pass_hash, role, dirs, perms, active, must_change, created_at) FROM stdin;
7611987c-a118-4aba-b746-30e22f62787f	Nurali	Nurali Ishburiyev	scrypt$5c6e12cde74d930084ecfea24852e0f4$b4b3c38545d57642d3b1d23765cd344da2b23558aead5c7fa602ae3d1ff3f38de87f57a1e75f676671bedee9b8a786750e741fdf4215148840b468123c1fa24a	admin	[]	[]	t	f	2026-11-11 18:33:48.720196+00
7076bde1-49a6-466c-9f2b-9adc960f4b70	Ustoz	Axrolxo'ja Raxmatxo'jayev	scrypt$e9499ff406fe02fab2a462a5d4d449d8$d878f7fba350fc9d3aa9a113c90e1c41b5c0d2f5608f9ccbc421b2d7de2675ddb61291416304ce1b283dfb86c2cc37e9e3c28784fb3c80699dc1eac82a5543f5	rahbar	[]	[]	t	f	2026-11-11 18:35:04.918769+00
18db7494-8ee7-40b6-8667-b1068dc49c9e	Adxambek	Adxambek Azimovich	scrypt$41a66b7878850532dee98406d3aefb5a$011b095d3e9e840ec90e67c33bd8f7116879e6d63a1629730a03eddfe4887951485349dcb0f9cc120aa5a423bd131c4cc6da4f14595f2446b031e8635f55378c	pm	[]	[]	t	t	2026-11-11 18:44:14.061459+00
\.


--
-- Name: history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: diagnostika
--

SELECT pg_catalog.setval('public.history_id_seq', 1, false);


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
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (token_hash);


--
-- Name: snapshots snapshots_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.snapshots
    ADD CONSTRAINT snapshots_pkey PRIMARY KEY (diag_id, day);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: diagnostika
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: diagnostics_name_uq; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE UNIQUE INDEX diagnostics_name_uq ON public.diagnostics USING btree (lower(name));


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
-- Name: users_login_uq; Type: INDEX; Schema: public; Owner: diagnostika
--

CREATE UNIQUE INDEX users_login_uq ON public.users USING btree (lower(login));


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
-- PostgreSQL database dump complete
--

\unrestrict mnf0OtrABgYwzFUHvuOGYhcqA59EdDdrdHxEay7xoQbI8K6l11NUEKZArHMQ7Zs

