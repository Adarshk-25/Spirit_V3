--
-- PostgreSQL database dump
--

\restrict EUw1xjpnA867calLQQ6aYnr2cPyTXIdn2ArIstxVTgadvA8GXSFmRajmSBbREHh

-- Dumped from database version 17.6
-- Dumped by pg_dump version 17.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: tablefunc; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS tablefunc WITH SCHEMA public;


--
-- Name: EXTENSION tablefunc; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION tablefunc IS 'functions that manipulate whole tables, including crosstab';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: get_asset_list(); Type: PROCEDURE; Schema: public; Owner: -
--

CREATE PROCEDURE public.get_asset_list()
    LANGUAGE plpgsql
    AS $$
BEGIN
PERFORM id, name, location, type
FROM assets;
END;
$$;


--
-- Name: pivot_asset_data(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.pivot_asset_data(p_asset_id uuid) RETURNS SETOF record
    LANGUAGE plpgsql
    AS $_$
DECLARE
    col_list text;
    dyn_sql text;
BEGIN
    -- Build the list of tag names dynamically
    SELECT string_agg(format('"%s" numeric', name), ', ')
    INTO col_list
    FROM tags
    WHERE asset_id = p_asset_id;

    -- Build dynamic SQL for crosstab
    dyn_sql := format(
        $f$
        SELECT *
        FROM crosstab(
            'SELECT d.timestamp, t.name, d.value
             FROM data d
             JOIN tags t ON d.tag_id = t.id
             WHERE t.asset_id = %L
             ORDER BY d.timestamp, t.name',
            'SELECT name FROM tags WHERE asset_id = %L ORDER BY name'
        ) AS ct(timestamp timestamp, %s)
        $f$,
        p_asset_id::text,  -- safely injected as literal
        p_asset_id::text,  -- safely injected as literal
        col_list           -- dynamic tag list
    );

    -- Execute and return result
    RETURN QUERY EXECUTE dyn_sql;
END;
$_$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: anomaly; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.anomaly (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    tagid uuid NOT NULL,
    anomalyid uuid NOT NULL,
    datetime timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: assets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.assets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying NOT NULL,
    type character varying NOT NULL,
    location character varying NOT NULL,
    created_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: data; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.data (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tag_id uuid NOT NULL,
    value double precision NOT NULL,
    "timestamp" timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: machinestate; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.machinestate (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    assetid uuid NOT NULL,
    state bigint NOT NULL,
    "timestamp" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: master_anomaly; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.master_anomaly (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    name character varying NOT NULL,
    description character varying
);


--
-- Name: rul; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.rul (
    id uuid DEFAULT public.uuid_generate_v4() NOT NULL,
    assetid uuid NOT NULL,
    rul double precision NOT NULL,
    datetime timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    "AHLY" double precision,
    "LL" double precision,
    "AHLX" timestamp without time zone
);


--
-- Name: tags; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tags (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    asset_id uuid NOT NULL,
    name character varying NOT NULL,
    unit character varying NOT NULL,
    high_limit double precision,
    low_limit double precision,
    created_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: anomaly anomaly_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.anomaly
    ADD CONSTRAINT anomaly_pkey PRIMARY KEY (id);


--
-- Name: assets assets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.assets
    ADD CONSTRAINT assets_pkey PRIMARY KEY (id);


--
-- Name: data data_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data
    ADD CONSTRAINT data_pkey PRIMARY KEY (id);


--
-- Name: machinestate machinestate_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.machinestate
    ADD CONSTRAINT machinestate_pkey PRIMARY KEY (id);


--
-- Name: master_anomaly master_anomaly_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.master_anomaly
    ADD CONSTRAINT master_anomaly_pkey PRIMARY KEY (id);


--
-- Name: rul rul_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rul
    ADD CONSTRAINT rul_pkey PRIMARY KEY (id);


--
-- Name: tags tags_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);


--
-- Name: idx_assets_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_assets_name ON public.assets USING btree (name);


--
-- Name: idx_data_tag_id_timestamp; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_data_tag_id_timestamp ON public.data USING btree (tag_id, "timestamp" DESC);


--
-- Name: idx_tags_asset_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tags_asset_id ON public.tags USING btree (asset_id);


--
-- Name: idx_tags_name_asset; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tags_name_asset ON public.tags USING btree (name, asset_id);


--
-- Name: anomaly anomaly_anomalyid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.anomaly
    ADD CONSTRAINT anomaly_anomalyid_fkey FOREIGN KEY (anomalyid) REFERENCES public.master_anomaly(id) ON DELETE CASCADE;


--
-- Name: anomaly anomaly_tagid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.anomaly
    ADD CONSTRAINT anomaly_tagid_fkey FOREIGN KEY (tagid) REFERENCES public.tags(id) ON DELETE CASCADE;


--
-- Name: data data_tag_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.data
    ADD CONSTRAINT data_tag_id_fkey FOREIGN KEY (tag_id) REFERENCES public.tags(id) ON DELETE CASCADE;


--
-- Name: machinestate machinestate_assetid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.machinestate
    ADD CONSTRAINT machinestate_assetid_fkey FOREIGN KEY (assetid) REFERENCES public.assets(id) ON DELETE CASCADE;


--
-- Name: rul rul_assetid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.rul
    ADD CONSTRAINT rul_assetid_fkey FOREIGN KEY (assetid) REFERENCES public.assets(id) ON DELETE CASCADE;


--
-- Name: tags tags_asset_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_asset_id_fkey FOREIGN KEY (asset_id) REFERENCES public.assets(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict EUw1xjpnA867calLQQ6aYnr2cPyTXIdn2ArIstxVTgadvA8GXSFmRajmSBbREHh

