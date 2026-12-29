CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, username text NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_-]{3,40}$'));
GRANT SELECT ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own profile" ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE FUNCTION public.create_username_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id, username) VALUES (NEW.id, COALESCE(NULLIF(lower(NEW.raw_user_meta_data->>'username'),''), 'user_' || replace(NEW.id::text,'-',''))); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.create_username_profile() FROM public, anon, authenticated;
CREATE TRIGGER create_username_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_username_profile();
INSERT INTO public.profiles(id, username) SELECT id, 'user_' || replace(id::text,'-','') FROM auth.users ON CONFLICT (id) DO NOTHING;