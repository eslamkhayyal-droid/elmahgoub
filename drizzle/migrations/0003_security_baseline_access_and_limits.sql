CREATE TABLE public.request_limits (
 subject text PRIMARY KEY,
 hits integer NOT NULL DEFAULT 1,
 expires_at timestamptz NOT NULL
);
GRANT ALL ON public.request_limits TO service_role;
REVOKE ALL ON public.request_limits FROM anon, authenticated;
ALTER TABLE public.request_limits ENABLE ROW LEVEL SECURITY;
CREATE INDEX request_limits_expires_idx ON public.request_limits(expires_at);
CREATE FUNCTION public.consume_request_limit(p_subject text, p_limit integer, p_seconds integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_hits integer; v_expires timestamptz;
BEGIN
 IF length(p_subject) <> 64 OR p_limit < 1 OR p_limit > 1000 OR p_seconds < 1 OR p_seconds > 86400 THEN RAISE EXCEPTION 'Invalid limit'; END IF;
 DELETE FROM public.request_limits WHERE expires_at < now() - interval '1 day';
 INSERT INTO public.request_limits(subject,hits,expires_at) VALUES(p_subject,1,now()+make_interval(secs=>p_seconds))
 ON CONFLICT(subject) DO UPDATE SET
 hits=CASE WHEN request_limits.expires_at<=now() THEN 1 ELSE least(request_limits.hits+1,p_limit+1) END,
 expires_at=CASE WHEN request_limits.expires_at<=now() THEN now()+make_interval(secs=>p_seconds) ELSE request_limits.expires_at END
 RETURNING hits,expires_at INTO v_hits,v_expires;
 RETURN jsonb_build_object('allowed',v_hits<=p_limit,'retry_after',greatest(1,ceil(extract(epoch FROM (v_expires-now())))::integer));
END $$;
REVOKE ALL ON FUNCTION public.consume_request_limit(text,integer,integer) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.consume_request_limit(text,integer,integer) TO service_role;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid,_role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT _user_id=(select auth.uid()) AND EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role)
 AND ((select auth.jwt()->>'aal')='aal2' OR NOT EXISTS(SELECT 1 FROM auth.mfa_factors WHERE user_id=_user_id AND status='verified'))
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid,public.app_role) TO authenticated,service_role;
DROP POLICY IF EXISTS "admins upload media" ON storage.objects;
DROP POLICY IF EXISTS "admins update media" ON storage.objects;