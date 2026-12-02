CREATE OR REPLACE FUNCTION public.ensure_account_access(browser_started_at timestamptz DEFAULT NULL)
RETURNS SETOF public.account_access LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 INSERT INTO public.account_access(user_id) VALUES(auth.uid()) ON CONFLICT(user_id) DO NOTHING;
 RETURN QUERY SELECT * FROM public.account_access WHERE user_id=auth.uid();
END; $$;
CREATE FUNCTION public.create_pulaar_signup_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE dob date; years integer;
BEGIN
 IF NEW.raw_user_meta_data->>'birth_date' IS NULL THEN RETURN NEW; END IF;
 BEGIN dob:=(NEW.raw_user_meta_data->>'birth_date')::date; EXCEPTION WHEN OTHERS THEN RAISE EXCEPTION 'Invalid birth date'; END;
 years:=date_part('year',age(current_date,dob));
 IF years<12 OR years>120 OR dob>current_date THEN RAISE EXCEPTION 'Age must be at least 12'; END IF;
 IF length(trim(NEW.raw_user_meta_data->>'first_name')) NOT BETWEEN 1 AND 80 OR length(trim(NEW.raw_user_meta_data->>'last_name')) NOT BETWEEN 1 AND 80 THEN RAISE EXCEPTION 'Invalid name'; END IF;
 IF years<18 AND (COALESCE(NEW.raw_user_meta_data->>'parent_email','') !~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' OR lower(NEW.raw_user_meta_data->>'parent_email')=lower(NEW.email)) THEN RAISE EXCEPTION 'Guardian email required'; END IF;
 INSERT INTO public.profiles(id,first_name,last_name,birth_date,parent_email) VALUES(NEW.id,trim(NEW.raw_user_meta_data->>'first_name'),trim(NEW.raw_user_meta_data->>'last_name'),dob,CASE WHEN years<18 THEN lower(NEW.raw_user_meta_data->>'parent_email') ELSE NULL END) ON CONFLICT(id) DO NOTHING;
 RETURN NEW;
END; $$;
CREATE TRIGGER pulaar_signup_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_pulaar_signup_profile();