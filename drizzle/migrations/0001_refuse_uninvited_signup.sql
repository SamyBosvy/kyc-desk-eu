-- Sign-up is invite-only in the database too: an auth user can only be created for an email on
-- allowed_emails (not revoked). Roles and profiles are still written by registerInvitedAccount;
-- this trigger only refuses, so a direct Auth API sign-up with the public key can't create an account.
CREATE OR REPLACE FUNCTION public.refuse_uninvited_signup()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.allowed_emails WHERE email = lower(trim(NEW.email)) AND NOT revoked) THEN
    RAISE EXCEPTION 'INVITE_REQUIRED';
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS refuse_uninvited_signup ON auth.users;
CREATE TRIGGER refuse_uninvited_signup BEFORE INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.refuse_uninvited_signup();
