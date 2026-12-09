--
-- PostgreSQL database dump
--

\restrict THjdyLtmMMUKMKcHLKwjOh1cheC9gVOhf8Uq6dwjBdvCBqkCH0ND7XcF2SQZfzN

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
    mkt jsonb DEFAULT '{}'::jsonb NOT NULL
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
    CONSTRAINT members_role_check CHECK ((role = ANY (ARRAY['pm'::text, 'pm_yordamchi'::text, 'shogird'::text, 'kuzatuvchi'::text])))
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
oquv	kliklar	1	2	3	5	2026-12-09 14:22:14.222673+00
universal	kliklar	1	2	3	5	2026-12-09 14:22:14.222673+00
oquv	qiziqish	15	25	35	45	2026-12-09 14:22:14.222673+00
universal	qiziqish	15	25	35	45	2026-12-09 14:22:14.222673+00
oquv	murojaat	20	30	40	50	2026-12-09 14:22:14.222673+00
universal	murojaat	20	30	40	50	2026-12-09 14:22:14.222673+00
oquv	diagnostika	15	30	45	60	2026-12-09 14:22:14.222673+00
universal	diagnostika	15	30	45	60	2026-12-09 14:22:14.222673+00
oquv	shartnoma	20	30	40	55	2026-12-09 14:22:14.222673+00
universal	shartnoma	20	30	40	55	2026-12-09 14:22:14.222673+00
oquv	qayta	75	85	92	97	2026-12-09 14:22:14.222673+00
universal	qayta	75	85	92	97	2026-12-09 14:22:14.222673+00
oquv	tavsiya	0.5	1.5	3	5	2026-12-09 14:22:14.222673+00
universal	tavsiya	0.5	1.5	3	5	2026-12-09 14:22:14.222673+00
\.


--
-- Data for Name: content_items; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.content_items (id, diag_id, kind, day, "time", goal, ctype, vtype, format, status, title, hook, script, cta, ref, link, owner, score, views, comments, created_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: diagnostics; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.diagnostics (id, name, cjm, ejm, funnel, sim, created_at, updated_at, prices, contract, share_token, created_by, ssp, pm, fin, mkt) FROM stdin;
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
-- Data for Name: service_prices; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.service_prices (key, price, updated_by, updated_at) FROM stdin;
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.sessions (token_hash, user_id, created_at, expires_at) FROM stdin;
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
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: diagnostika
--

COPY public.users (id, login, name, pass_hash, role, dirs, perms, active, must_change, created_at) FROM stdin;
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

\unrestrict THjdyLtmMMUKMKcHLKwjOh1cheC9gVOhf8Uq6dwjBdvCBqkCH0ND7XcF2SQZfzN

