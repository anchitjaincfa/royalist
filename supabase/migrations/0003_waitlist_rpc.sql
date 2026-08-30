-- Waitlist submission RPC: lets the app run entirely on the anon/publishable
-- key (no service-role secret needed). Honeypot + 24h de-dup happen inside
-- Postgres so anon never gets a direct INSERT grant on waitlist_signups.
create or replace function royalist.submit_waitlist_signup(
  p_email text,
  p_consent boolean,
  p_honeypot text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = royalist, pg_temp
as $$
declare
  v_existing uuid;
begin
  if p_honeypot is not null and length(trim(p_honeypot)) > 0 then
    return jsonb_build_object('ok', true, 'status', 'accepted');
  end if;

  if p_consent is distinct from true then
    return jsonb_build_object('ok', false, 'error', 'consent_required');
  end if;

  if p_email is null or p_email !~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' then
    return jsonb_build_object('ok', false, 'error', 'invalid_email');
  end if;

  select id into v_existing
  from royalist.waitlist_signups
  where email = lower(p_email)
    and created_at > now() - interval '24 hours'
  limit 1;

  if v_existing is not null then
    return jsonb_build_object('ok', true, 'status', 'already_on_list');
  end if;

  insert into royalist.waitlist_signups (email, source)
  values (lower(p_email), 'attorneys_page');

  return jsonb_build_object('ok', true, 'status', 'added');
end;
$$;

grant execute on function royalist.submit_waitlist_signup(text, boolean, text) to anon, authenticated;
