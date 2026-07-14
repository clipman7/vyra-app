-- Map username to the user's email in auth.users
-- Creates a SECURITY DEFINER function usable from the client via RPC.

create or replace function public.get_email_for_username(p_username text)
returns text
language plpgsql
security definer
as $$
declare
  result text;
begin
  select u.email
  into result
  from auth.users u
  join public.profiles p on p.id = u.id
  where lower(p.username) = lower(p_username)
  limit 1;

  return result;
end;
$$;

-- Grant execute to anon (so the client can call via rpc). Adjust as needed for your security model.
grant execute on function public.get_email_for_username(text) to anon;
