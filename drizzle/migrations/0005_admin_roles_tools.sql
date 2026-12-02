CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.admin_list_accounts()
RETURNS TABLE(user_id uuid, email text, first_name text, last_name text, created_at timestamptz,
  trial_ends_at timestamptz, paid_until timestamptz, subscription_status text, banned_at timestamptz, ban_reason text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  RETURN QUERY
  SELECT u.id, u.email::text, p.first_name, p.last_name, u.created_at,
         a.trial_ends_at, a.paid_until, a.subscription_status, b.banned_at, b.reason
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.account_access a ON a.user_id = u.id
  LEFT JOIN public.account_bans b ON b.user_id = u.id
  ORDER BY u.created_at DESC LIMIT 500;
END $$;

CREATE OR REPLACE FUNCTION public.admin_grant_days(target uuid, days integer)
RETURNS timestamptz LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE result timestamptz;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  IF days < 1 OR days > 366 THEN RAISE EXCEPTION 'invalid days'; END IF;
  INSERT INTO public.account_access(user_id) VALUES (target) ON CONFLICT (user_id) DO NOTHING;
  UPDATE public.account_access
     SET paid_until = GREATEST(COALESCE(paid_until, now()), now()) + make_interval(days => days),
         subscription_status = 'active'
   WHERE user_id = target RETURNING paid_until INTO result;
  RETURN result;
END $$;

CREATE OR REPLACE FUNCTION public.admin_ban_account(target uuid, reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
  INSERT INTO public.account_bans(user_id, reason) VALUES (target, left(coalesce(reason,'Décision admin'), 300))
  ON CONFLICT (user_id) DO NOTHING;
END $$;

REVOKE EXECUTE ON FUNCTION public.admin_list_accounts() FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.admin_grant_days(uuid, integer) FROM anon, public;
REVOKE EXECUTE ON FUNCTION public.admin_ban_account(uuid, text) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.admin_list_accounts() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_grant_days(uuid, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_ban_account(uuid, text) TO authenticated;