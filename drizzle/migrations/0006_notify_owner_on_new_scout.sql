CREATE OR REPLACE FUNCTION public.queue_new_scout_owner_notification()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM net.http_post(
    url := 'https://aigdnfpfcixaeyxaefmt.supabase.co/functions/v1/notify-new-scout',
    headers := '{"Content-Type": "application/json"}'::jsonb,
    body := jsonb_build_object('profileId', NEW.id)
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- Email delivery must never prevent a scout from signing up.
  RAISE WARNING 'Could not queue new scout owner notification for %: %', NEW.id, SQLERRM;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.queue_new_scout_owner_notification() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS notify_owner_on_new_scout ON public.profiles;
CREATE TRIGGER notify_owner_on_new_scout
AFTER INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.queue_new_scout_owner_notification();

COMMENT ON FUNCTION public.queue_new_scout_owner_notification() IS 'Queues one owner email for each newly created scout profile; asynchronous so notification failures never block signup.';