REVOKE EXECUTE ON FUNCTION public.cleanup_last_week_matches(boolean) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.restore_archived_matches(text, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_expired_agent_results() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.cleanup_expired_mcp_codes() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.auto_approve_first_user() FROM PUBLIC, anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.mcp_create_auth_code(text, text, text, text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.mcp_get_client(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.mcp_list_my_connections() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.mcp_revoke_connection(uuid, text) FROM PUBLIC, anon;

CREATE OR REPLACE FUNCTION public.create_profile_for_signup(_user_id uuid, _name text, _team_number integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  -- A signed-in caller may only create their own profile.
  IF auth.uid() IS NOT NULL AND auth.uid() <> _user_id THEN
    RAISE EXCEPTION 'Cannot create a profile for another user';
  END IF;

  -- Without a session (email not confirmed yet) only a sign-up that just happened may be completed.
  IF auth.uid() IS NULL AND NOT EXISTS (
    SELECT 1 FROM auth.users WHERE id = _user_id AND created_at > now() - interval '15 minutes'
  ) THEN
    RAISE EXCEPTION 'Sign in to complete your profile';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _user_id) THEN
    RAISE EXCEPTION 'Invalid user ID';
  END IF;

  IF _name IS NULL OR length(_name) > 100 THEN
    RAISE EXCEPTION 'Invalid name';
  END IF;

  IF _team_number IS NOT NULL AND (_team_number < 1 OR _team_number > 99999) THEN
    RAISE EXCEPTION 'Invalid team number';
  END IF;

  IF EXISTS (SELECT 1 FROM profiles WHERE id = _user_id) THEN
    RAISE EXCEPTION 'Profile already exists';
  END IF;

  INSERT INTO profiles (id, name, team_number, role, status)
  VALUES (_user_id, _name, _team_number, 'scout', 'pending');
END;
$function$;