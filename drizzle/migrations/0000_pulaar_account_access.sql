CREATE TABLE public.account_access (
 user_id uuid PRIMARY KEY,
 trial_started_at timestamptz NOT NULL DEFAULT now(),
 trial_ends_at timestamptz NOT NULL DEFAULT (now() + interval '15 minutes'),
 paid_until timestamptz,
 subscription_status text NOT NULL DEFAULT 'inactive'
);
GRANT SELECT ON public.account_access TO authenticated;
GRANT ALL ON public.account_access TO service_role;
ALTER TABLE public.account_access ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own access" ON public.account_access FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE FUNCTION public.ensure_account_access(browser_started_at timestamptz DEFAULT NULL)
RETURNS SETOF public.account_access LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE start_time timestamptz;
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 start_time := LEAST(now(), COALESCE(browser_started_at, now()));
 INSERT INTO public.account_access (user_id, trial_started_at, trial_ends_at)
 VALUES (auth.uid(), start_time, start_time + interval '15 minutes') ON CONFLICT (user_id) DO NOTHING;
 RETURN QUERY SELECT * FROM public.account_access WHERE user_id = auth.uid();
END;
$$;
REVOKE ALL ON FUNCTION public.ensure_account_access(timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_account_access(timestamptz) TO authenticated;