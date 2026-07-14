-- Vyra: self-service account deletion.
-- Both Apple (Guideline 5.1.1v) and Google Play require apps that support
-- account creation to also offer in-app account deletion. This function lets
-- a signed-in user delete their own auth.users row; the existing
-- "on delete cascade" foreign keys (profiles -> posts -> likes) take care of
-- removing everything else that belongs to them.
--
-- Run this after 0001_init.sql.

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

-- Only a signed-in user may call this, and only for their own account
-- (enforced by `auth.uid()` above, not by an argument the caller controls).
grant execute on function public.delete_own_account() to authenticated;
revoke execute on function public.delete_own_account() from anon;
