CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, first_name text NOT NULL, last_name text NOT NULL, birth_date date NOT NULL, parent_email text, parent_user_id uuid, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own or linked child profiles" ON public.profiles FOR SELECT TO authenticated USING (id=auth.uid() OR parent_user_id=auth.uid());
CREATE TABLE public.parent_controls (child_user_id uuid PRIMARY KEY, parent_user_id uuid NOT NULL, pin_hash text NOT NULL, screen_minutes integer NOT NULL DEFAULT 60);
GRANT ALL ON public.parent_controls TO service_role;
ALTER TABLE public.parent_controls ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.account_bans (user_id uuid PRIMARY KEY, banned_at timestamptz NOT NULL DEFAULT now(), reason text NOT NULL);
GRANT SELECT ON public.account_bans TO authenticated; GRANT ALL ON public.account_bans TO service_role;
ALTER TABLE public.account_bans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own ban" ON public.account_bans FOR SELECT TO authenticated USING (user_id=auth.uid());
CREATE FUNCTION public.register_pulaar_profile(given_name text, family_name text, dob date, guardian_email text DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE age_years integer;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 age_years := date_part('year',age(current_date,dob));
 IF age_years<12 OR dob>current_date OR age_years>120 THEN RAISE EXCEPTION 'Age must be at least 12'; END IF;
 IF length(trim(given_name)) NOT BETWEEN 1 AND 80 OR length(trim(family_name)) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'Invalid name'; END IF;
 IF age_years<18 AND (guardian_email IS NULL OR guardian_email !~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' OR lower(guardian_email)=lower(auth.jwt()->>'email')) THEN RAISE EXCEPTION 'Guardian email required'; END IF;
 INSERT INTO public.profiles(id,first_name,last_name,birth_date,parent_email) VALUES(auth.uid(),trim(given_name),trim(family_name),dob,CASE WHEN age_years<18 THEN lower(trim(guardian_email)) ELSE NULL END) ON CONFLICT(id) DO NOTHING;
END; $$;
REVOKE ALL ON FUNCTION public.register_pulaar_profile(text,text,date,text) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.register_pulaar_profile(text,text,date,text) TO authenticated;
CREATE FUNCTION public.claim_pulaar_child(child_email text, parental_pin text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE child_id uuid;
BEGIN
 IF auth.uid() IS NULL OR parental_pin !~ '^[0-9]{4}$' THEN RAISE EXCEPTION 'Invalid PIN'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND birth_date<=current_date-interval '18 years') THEN RAISE EXCEPTION 'Adult profile required'; END IF;
 SELECT p.id INTO child_id FROM public.profiles p JOIN auth.users u ON u.id=p.id WHERE lower(u.email)=lower(trim(child_email)) AND p.parent_email=lower(auth.jwt()->>'email') AND (p.parent_user_id IS NULL OR p.parent_user_id=auth.uid()) AND p.birth_date>current_date-interval '18 years';
 IF child_id IS NULL THEN RAISE EXCEPTION 'Child not found or guardian mismatch'; END IF;
 UPDATE public.profiles SET parent_user_id=auth.uid() WHERE id=child_id;
 INSERT INTO public.parent_controls(child_user_id,parent_user_id,pin_hash) VALUES(child_id,auth.uid(),extensions.crypt(parental_pin,extensions.gen_salt('bf'))) ON CONFLICT(child_user_id) DO NOTHING;
END; $$;
REVOKE ALL ON FUNCTION public.claim_pulaar_child(text,text) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.claim_pulaar_child(text,text) TO authenticated;
CREATE FUNCTION public.check_parental_pin(child_id uuid,parental_pin text,new_screen_minutes integer DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.parent_controls WHERE child_user_id=child_id AND parent_user_id=auth.uid() AND pin_hash=extensions.crypt(parental_pin,pin_hash)) THEN RETURN false; END IF;
 IF new_screen_minutes IS NOT NULL THEN
 IF new_screen_minutes NOT BETWEEN 1 AND 1440 THEN RAISE EXCEPTION 'Invalid screen time'; END IF;
 UPDATE public.parent_controls SET screen_minutes=new_screen_minutes WHERE child_user_id=child_id;
 END IF;
 RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.check_parental_pin(uuid,text,integer) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.check_parental_pin(uuid,text,integer) TO authenticated;