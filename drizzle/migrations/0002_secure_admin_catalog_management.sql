CREATE TYPE public.app_role AS ENUM ('admin');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE, role public.app_role NOT NULL, UNIQUE(user_id, role));
REVOKE ALL ON public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own assigned roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
DO $$ DECLARE t text; BEGIN FOREACH t IN ARRAY ARRAY['store_settings','categories','products','hero_slides','promo_banners'] LOOP
EXECUTE format('GRANT INSERT, UPDATE, DELETE ON public.%I TO authenticated',t);
EXECUTE format('CREATE POLICY "Admin insert" ON public.%I FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), ''admin'')))',t);
EXECUTE format('CREATE POLICY "Admin update" ON public.%I FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), ''admin''))) WITH CHECK ((select public.has_role((select auth.uid()), ''admin'')))',t);
EXECUTE format('CREATE POLICY "Admin delete" ON public.%I FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), ''admin'')))',t);
END LOOP; END $$;
GRANT SELECT ON public.orders TO authenticated;
CREATE POLICY "Admin order read" ON public.orders FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE FUNCTION public.apply_catalog_changes(_changes jsonb) RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE c jsonb; t text; current_row jsonb; columns_sql text; updates_sql text;
BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Admin permission required' USING ERRCODE='42501'; END IF;
IF jsonb_typeof(_changes) <> 'array' OR jsonb_array_length(_changes) > 500 THEN RAISE EXCEPTION 'Invalid change list'; END IF;
PERFORM pg_advisory_xact_lock(918273645);
FOR c IN SELECT value FROM jsonb_array_elements(_changes) LOOP
 t := c->>'table';
 IF t NOT IN ('store_settings','categories','products','hero_slides','promo_banners') THEN RAISE EXCEPTION 'Invalid catalog table'; END IF;
 EXECUTE format('SELECT to_jsonb(r) FROM public.%I r WHERE id::text = $1',t) INTO current_row USING c->>'id';
 IF COALESCE(current_row,'null'::jsonb) IS DISTINCT FROM c->'before' THEN RAISE EXCEPTION 'This record changed. Reload before saving.' USING ERRCODE='40001'; END IF;
 IF c->'after' = 'null'::jsonb THEN
  EXECUTE format('DELETE FROM public.%I WHERE id::text = $1',t) USING c->>'id';
 ELSE
  IF c->'after'->>'id' IS DISTINCT FROM c->>'id' THEN RAISE EXCEPTION 'Record ID mismatch'; END IF;
  SELECT string_agg(format('%I',column_name),', ' ORDER BY ordinal_position), string_agg(format('%I = EXCLUDED.%I',column_name,column_name),', ' ORDER BY ordinal_position) FILTER (WHERE column_name <> 'id') INTO columns_sql,updates_sql FROM information_schema.columns WHERE table_schema='public' AND table_name=t;
  EXECUTE format('INSERT INTO public.%I (%s) SELECT %s FROM jsonb_populate_record(NULL::public.%I,$1) ON CONFLICT (id) DO UPDATE SET %s',t,columns_sql,columns_sql,t,updates_sql) USING c->'after';
 END IF;
END LOOP;
END $$;
REVOKE ALL ON FUNCTION public.apply_catalog_changes(jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.apply_catalog_changes(jsonb) TO authenticated;