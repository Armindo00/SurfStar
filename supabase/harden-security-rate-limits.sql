-- SurfStar migration 33 — rate limits + public abuse hardening
-- Run after harden-security-rls-secrets.sql (migration 32)

-- ---------------------------------------------------------------------------
-- 1) Generic rate-limit helper (per bucket key)
-- ---------------------------------------------------------------------------

create table if not exists public.api_rate_limits (
  bucket text primary key,
  window_started_at timestamptz not null default now(),
  hit_count int not null default 0
);

alter table public.api_rate_limits enable row level security;
-- No client policies: only security definer functions touch this table.
revoke all on table public.api_rate_limits from anon, authenticated;

create or replace function public.check_rate_limit(
  p_bucket text,
  p_max_hits int,
  p_window_seconds int
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.api_rate_limits%rowtype;
  v_window interval := make_interval(secs => greatest(p_window_seconds, 1));
begin
  if p_bucket is null or length(trim(p_bucket)) = 0 then
    return false;
  end if;

  insert into public.api_rate_limits (bucket, window_started_at, hit_count)
  values (p_bucket, now(), 1)
  on conflict (bucket) do update
    set
      window_started_at = case
        when public.api_rate_limits.window_started_at <= now() - v_window
          then now()
        else public.api_rate_limits.window_started_at
      end,
      hit_count = case
        when public.api_rate_limits.window_started_at <= now() - v_window
          then 1
        else public.api_rate_limits.hit_count + 1
      end
  returning * into v_row;

  return v_row.hit_count <= greatest(p_max_hits, 1);
end;
$$;

revoke all on function public.check_rate_limit(text, int, int) from public;
grant execute on function public.check_rate_limit(text, int, int) to service_role;

-- ---------------------------------------------------------------------------
-- 2) Contact form — limit spam (by user and by email)
-- ---------------------------------------------------------------------------

create or replace function public.submit_contact_message(
  p_kind text,
  p_name text,
  p_email text,
  p_subject text,
  p_message text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_user_id uuid;
  v_role text;
  v_name text;
  v_email text;
begin
  if p_kind not in ('feedback', 'support', 'bug', 'billing', 'other') then
    return jsonb_build_object('ok', false, 'error', 'Invalid message type.');
  end if;

  v_name := nullif(trim(p_name), '');
  v_email := nullif(trim(lower(p_email)), '');
  p_subject := nullif(trim(p_subject), '');
  p_message := nullif(trim(p_message), '');

  if v_name is null then
    return jsonb_build_object('ok', false, 'error', 'Name is required.');
  end if;
  if v_email is null or position('@' in v_email) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Valid email is required.');
  end if;
  if p_subject is null then
    return jsonb_build_object('ok', false, 'error', 'Subject is required.');
  end if;
  if p_message is null or length(p_message) < 10 then
    return jsonb_build_object('ok', false, 'error', 'Message must be at least 10 characters.');
  end if;
  if length(p_message) > 4000 then
    return jsonb_build_object('ok', false, 'error', 'Message is too long (max 4000 characters).');
  end if;

  v_user_id := auth.uid();

  -- Authenticated: 8 messages / hour. Anonymous: 3 / email / hour + soft soft cap.
  if v_user_id is not null then
    if not public.check_rate_limit('contact:user:' || v_user_id::text, 8, 3600) then
      return jsonb_build_object('ok', false, 'error', 'Too many messages. Try again later.');
    end if;
  else
    if not public.check_rate_limit('contact:email:' || v_email, 3, 3600) then
      return jsonb_build_object('ok', false, 'error', 'Too many messages. Try again later.');
    end if;
    if not public.check_rate_limit('contact:anon:global', 30, 3600) then
      return jsonb_build_object('ok', false, 'error', 'Too many messages. Try again later.');
    end if;
  end if;

  if v_user_id is not null then
    select p.role into v_role from public.profiles p where p.id = v_user_id;
  end if;

  insert into public.contact_messages (kind, name, email, subject, message, user_id, user_role)
  values (p_kind, v_name, v_email, p_subject, p_message, v_user_id, v_role)
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

grant execute on function public.submit_contact_message(text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3) Pairing — slow down code guessing
-- ---------------------------------------------------------------------------

create or replace function public.coach_request_pairing(p_code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  coach public.profiles%rowtype;
  athlete_row public.athletes%rowtype;
  normalized text;
  link_id uuid;
  link_status text;
  v_limit int;
  v_count int;
begin
  select * into coach from public.profiles where id = auth.uid();
  if not found or coach.role <> 'treinador' then
    return json_build_object('ok', false, 'error', 'Sign in as coach first.');
  end if;

  -- 20 attempts / hour per coach (includes failures)
  if not public.check_rate_limit('pairing:coach:' || coach.id::text, 20, 3600) then
    return json_build_object('ok', false, 'error', 'Too many pairing attempts. Try again later.');
  end if;

  v_limit := public.coach_athlete_limit(coach.id);
  if v_limit is not null then
    v_count := public.coach_active_athlete_count(coach.id) + (
      select count(*)::int
      from public.coach_athlete_links
      where coach_id = coach.id and status = 'pending'
    );
    if v_count >= v_limit then
      return json_build_object(
        'ok', false,
        'error', 'Athlete limit reached for your plan. Upgrade or remove an athlete first.'
      );
    end if;
  end if;

  normalized := upper(trim(p_code));
  if length(normalized) < 6 or length(normalized) > 12 then
    return json_build_object('ok', false, 'error', 'Enter a valid athlete code.');
  end if;
  if normalized !~ '^[A-Z0-9]+$' then
    return json_build_object('ok', false, 'error', 'Enter a valid athlete code.');
  end if;

  select * into athlete_row
  from public.athletes
  where pairing_code = normalized;

  if not found then
    return json_build_object('ok', false, 'error', 'No athlete found with this code.');
  end if;

  select id, status
  into link_id, link_status
  from public.coach_athlete_links
  where coach_id = coach.id and athlete_id = athlete_row.id;

  if link_status = 'active' then
    return json_build_object('ok', false, 'error', 'This athlete is already on your team.');
  end if;

  if link_status = 'pending' then
    return json_build_object(
      'ok', true,
      'link_id', link_id,
      'athlete_name', athlete_row.name,
      'status', 'pending'
    );
  end if;

  insert into public.coach_athlete_links (coach_id, athlete_id, status, initiated_by)
  values (coach.id, athlete_row.id, 'pending', 'coach')
  on conflict (coach_id, athlete_id) do update
  set status = 'pending', initiated_by = 'coach', blocked = false
  returning id into link_id;

  return json_build_object(
    'ok', true,
    'link_id', link_id,
    'athlete_name', athlete_row.name,
    'status', 'pending'
  );
end;
$$;

grant execute on function public.coach_request_pairing(text) to authenticated;

-- Rotate short legacy pairing codes to 8 chars
update public.athletes a
set pairing_code = public.generate_pairing_code()
where a.pairing_code is not null
  and length(a.pairing_code) < 8;

-- ---------------------------------------------------------------------------
-- 4) Plan / payment requests — rate limit by email
-- ---------------------------------------------------------------------------

create or replace function public.submit_organization_plan_request(
  p_contact_name text,
  p_email text,
  p_organization_name text,
  p_coaches_count int default null,
  p_message text default null,
  p_plan_id text default 'organization',
  p_billing_interval text default 'monthly',
  p_tax_id text default null,
  p_billing_street text default null,
  p_billing_address_line2 text default null,
  p_billing_postal_code text default null,
  p_billing_city text default null,
  p_billing_region text default null,
  p_billing_country text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(p_email));
  v_name text := trim(p_contact_name);
  v_org text := trim(p_organization_name);
  v_plan text := coalesce(nullif(trim(p_plan_id), ''), 'organization');
  v_interval text := coalesce(nullif(trim(p_billing_interval), ''), 'monthly');
  v_tax_id text := upper(regexp_replace(coalesce(trim(p_tax_id), ''), '\s+', '', 'g'));
  v_street text := trim(p_billing_street);
  v_line2 text := nullif(trim(p_billing_address_line2), '');
  v_postal text := trim(p_billing_postal_code);
  v_city text := trim(p_billing_city);
  v_region text := nullif(trim(p_billing_region), '');
  v_country text := upper(trim(p_billing_country));
  v_address text;
begin
  if length(v_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Enter your name.');
  end if;

  if v_email is null or length(v_email) < 5 or position('@' in v_email) = 0 then
    return jsonb_build_object('ok', false, 'error', 'Enter a valid email.');
  end if;

  if length(v_org) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Enter your organization name.');
  end if;

  if not public.check_rate_limit('plan_request:email:' || v_email, 5, 86400) then
    return jsonb_build_object('ok', false, 'error', 'Too many payment requests. Try again tomorrow.');
  end if;

  if not public.check_rate_limit('plan_request:global', 60, 3600) then
    return jsonb_build_object('ok', false, 'error', 'Too many payment requests. Try again later.');
  end if;

  if v_tax_id is null or length(v_tax_id) < 3 then
    return jsonb_build_object('ok', false, 'error', 'Enter a valid tax ID or VAT number.');
  end if;

  if length(v_street) < 3 then
    return jsonb_build_object('ok', false, 'error', 'Enter address line 1.');
  end if;

  if length(v_postal) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Enter a valid postal or ZIP code.');
  end if;

  if length(v_city) < 2 then
    return jsonb_build_object('ok', false, 'error', 'Enter your city.');
  end if;

  if v_country is null or length(v_country) <> 2 then
    return jsonb_build_object('ok', false, 'error', 'Select your billing country.');
  end if;

  if v_plan not in ('team', 'club', 'organization') then
    return jsonb_build_object('ok', false, 'error', 'Invalid plan.');
  end if;

  if v_interval not in ('monthly', 'annual') then
    return jsonb_build_object('ok', false, 'error', 'Invalid billing interval.');
  end if;

  if exists (
    select 1
    from public.organization_plan_requests
    where lower(email) = v_email
      and status in ('pending', 'approved')
      and activated_at is null
      and created_at > now() - interval '30 days'
  ) then
    return jsonb_build_object('ok', false, 'error', 'A pending payment request already exists for this email.');
  end if;

  v_address := v_street
    || case when v_line2 is not null then ', ' || v_line2 else '' end
    || ', ' || v_postal || ' ' || v_city
    || case when v_region is not null then ', ' || v_region else '' end
    || ', ' || v_country;

  insert into public.organization_plan_requests (
    contact_name,
    email,
    organization_name,
    coaches_count,
    message,
    plan_id,
    billing_interval,
    tax_id,
    billing_address,
    billing_street,
    billing_address_line2,
    billing_postal_code,
    billing_city,
    billing_region,
    billing_country
  )
  values (
    v_name,
    v_email,
    v_org,
    nullif(p_coaches_count, 0),
    nullif(trim(p_message), ''),
    v_plan,
    v_interval,
    v_tax_id,
    v_address,
    v_street,
    v_line2,
    v_postal,
    v_city,
    v_region,
    v_country
  );

  perform set_config('app.bypass_profile_guards', '1', true);

  update public.profiles
  set
    tax_id = v_tax_id,
    billing_address = v_address,
    billing_street = v_street,
    billing_address_line2 = v_line2,
    billing_postal_code = v_postal,
    billing_city = v_city,
    billing_region = v_region,
    billing_country = v_country
  where lower(email) = v_email and role = 'treinador';

  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.submit_organization_plan_request(text, text, text, int, text, text, text, text, text, text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 5) Lock down sensitive tables from direct client writes
-- ---------------------------------------------------------------------------

revoke insert, update, delete on table public.contact_messages from anon, authenticated;
revoke insert, update, delete on table public.organization_plan_requests from anon, authenticated;
revoke insert, update, delete on table public.admin_notification_queue from anon, authenticated;
revoke insert, update, delete on table public.coach_notification_queue from anon, authenticated;

-- Ensure demo self-activation stays off in production
update public.app_settings
set value = 'false'::jsonb
where key = 'demo_subscriptions';

-- Re-assert: never allow client self-activation RPC
do $$
begin
  if exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'activate_coach_subscription'
  ) then
    execute 'revoke execute on function public.activate_coach_subscription(text) from authenticated, anon, public';
  end if;
end $$;
