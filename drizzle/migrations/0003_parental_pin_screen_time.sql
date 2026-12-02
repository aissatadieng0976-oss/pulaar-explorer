CREATE TABLE public.parental_settings (
  user_id uuid PRIMARY KEY,
  pin_hash text NOT NULL,
  screen_minutes integer NOT NULL DEFAULT 60,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.parental_settings TO authenticated;
GRANT ALL ON public.parental_settings TO service_role;
ALTER TABLE public.parental_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own parental settings" ON public.parental_settings FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.screen_time_usage (
  user_id uuid NOT NULL,
  "day" date NOT NULL,
  seconds integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, "day")
);
GRANT SELECT ON public.screen_time_usage TO authenticated;
GRANT ALL ON public.screen_time_usage TO service_role;
ALTER TABLE public.screen_time_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own screen time" ON public.screen_time_usage FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE FUNCTION public.change_parental_pin(old_pin text, new_pin text, daily_minutes integer DEFAULT NULL)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF new_pin IS NULL OR new_pin !~ '^[0-9]{4}$' THEN RAISE EXCEPTION 'PIN must be exactly 4 digits'; END IF;
  IF daily_minutes IS NOT NULL AND daily_minutes NOT BETWEEN 1 AND 1440 THEN RAISE EXCEPTION 'Screen time must be between 1 and 1440 minutes'; END IF;
  IF EXISTS (SELECT 1 FROM public.parental_settings WHERE user_id = auth.uid()) THEN
    IF old_pin IS NULL OR old_pin !~ '^[0-9]{4}$' THEN RETURN false; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.parental_settings WHERE user_id = auth.uid() AND pin_hash = extensions.crypt(old_pin, pin_hash)) THEN RETURN false; END IF;
  END IF;
  INSERT INTO public.parental_settings (user_id, pin_hash, screen_minutes)
  VALUES (auth.uid(), extensions.crypt(new_pin, extensions.gen_salt('bf')), coalesce(daily_minutes, 60))
  ON CONFLICT (user_id) DO UPDATE
  SET pin_hash = extensions.crypt(new_pin, extensions.gen_salt('bf')),
      screen_minutes = coalesce(daily_minutes, public.parental_settings.screen_minutes),
      updated_at = now();
  RETURN true;
END; $$;
REVOKE ALL ON FUNCTION public.change_parental_pin(text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.change_parental_pin(text, text, integer) TO authenticated;

CREATE FUNCTION public.verify_parental_pin(pin text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL OR pin IS NULL OR pin !~ '^[0-9]{4}$' THEN RETURN false; END IF;
  RETURN EXISTS (
    SELECT 1 FROM public.parental_settings
    WHERE user_id = auth.uid() AND pin_hash = extensions.crypt(pin, pin_hash)
  );
END; $$;
REVOKE ALL ON FUNCTION public.verify_parental_pin(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verify_parental_pin(text) TO authenticated;

CREATE FUNCTION public.add_screen_seconds(added integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF added IS NULL OR added < 0 OR added > 300 THEN RAISE EXCEPTION 'Invalid duration'; END IF;
  INSERT INTO public.screen_time_usage (user_id, "day", seconds)
  VALUES (auth.uid(), current_date, least(added, 86400))
  ON CONFLICT (user_id, "day") DO UPDATE
  SET seconds = least(86400, public.screen_time_usage.seconds + added), updated_at = now();
END; $$;
REVOKE ALL ON FUNCTION public.add_screen_seconds(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.add_screen_seconds(integer) TO authenticated;

CREATE FUNCTION public.get_screen_time_state()
RETURNS TABLE(used_seconds integer, limit_minutes integer, blocked boolean)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE used integer; lim integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  SELECT coalesce(seconds, 0) INTO used FROM public.screen_time_usage WHERE user_id = auth.uid() AND "day" = current_date;
  used := coalesce(used, 0);
  lim := (SELECT screen_minutes FROM public.parental_settings WHERE user_id = auth.uid());
  IF lim IS NULL THEN
    lim := (SELECT screen_minutes FROM public.parent_controls WHERE child_user_id = auth.uid());
  END IF;
  used_seconds := used;
  limit_minutes := lim;
  blocked := (lim IS NOT NULL AND used >= lim * 60);
  RETURN NEXT;
END; $$;
REVOKE ALL ON FUNCTION public.get_screen_time_state() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_screen_time_state() TO authenticated;