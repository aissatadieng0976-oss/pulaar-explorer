CREATE FUNCTION public.permanently_ban_account(reason text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF reason IS NULL OR length(trim(reason)) < 3 THEN RAISE EXCEPTION 'A reason is required'; END IF;
  INSERT INTO public.account_bans (user_id, reason)
  VALUES (auth.uid(), left(trim(reason), 200))
  ON CONFLICT (user_id) DO NOTHING;
END; $$;
REVOKE ALL ON FUNCTION public.permanently_ban_account(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.permanently_ban_account(text) TO authenticated;

CREATE RULE account_bans_is_irreversible AS ON DELETE TO public.account_bans DO INSTEAD NOTHING;