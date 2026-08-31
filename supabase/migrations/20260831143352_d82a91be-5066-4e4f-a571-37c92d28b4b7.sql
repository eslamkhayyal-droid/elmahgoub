DROP POLICY IF EXISTS "public update push token" ON public.push_tokens;
DROP POLICY IF EXISTS "public register push token" ON public.push_tokens;
REVOKE INSERT, UPDATE ON public.push_tokens FROM anon;

CREATE OR REPLACE FUNCTION public.register_push_token(_token text, _platform text DEFAULT 'android', _language text DEFAULT 'ar')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF _token IS NULL OR length(_token) < 10 OR length(_token) > 500 THEN
    RAISE EXCEPTION 'invalid token';
  END IF;

  INSERT INTO public.push_tokens (token, platform, language, last_seen_at)
  VALUES (_token, coalesce(_platform, 'android'), coalesce(_language, 'ar'), now())
  ON CONFLICT (token) DO UPDATE
    SET platform = excluded.platform,
        language = excluded.language,
        last_seen_at = now();
END;
$$;

GRANT EXECUTE ON FUNCTION public.register_push_token(text, text, text) TO anon, authenticated;