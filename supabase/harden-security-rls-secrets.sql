-- SurfStar migration 32 — security hardening
-- Run once in Supabase → SQL Editor AFTER migrations 1–31.
--
-- Fixes:
-- 1) Privilege escalation: clients could UPDATE profiles.is_platform_admin / role / blocked
-- 2) Secrets leak: authenticated SELECT on all app_settings (webhook secrets, IBAN, admin emails)
-- 3) Leftover athletes_coach_all FOR ALL policy
-- 4) create_pending_coach_subscription could downgrade an active paid plan to pending
-- 5) sync_platform_admin_bootstrap could be called for arbitrary profile IDs

-- ---------------------------------------------------------------------------
-- 1) Lock privileged profile columns for the authenticated role
--    Security-definer RPCs run as the table owner and keep full write access.
-- ---------------------------------------------------------------------------

revoke insert on table public.profiles from authenticated, anon;
revoke update on table public.profiles from authenticated, anon;

grant update (
  name,
  must_change_password,
  tax_id,
  billing_street,
  billing_address_line2,
  billing_postal_code,
  billing_city,
  billing_region,
  billing_country,
  billing_address
) on table public.profiles to authenticated;

-- Defense in depth: reject privileged column changes from non-owner sessions
create or replace function public.protect_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Only enforce for direct client roles. SECURITY DEFINER RPCs run as postgres /
  -- supabase_admin and must keep the ability to block users, link athletes, etc.
  if current_setting('app.bypass_profile_guards', true) = '1' then
    return new;
  end if;

  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if coalesce(new.is_platform_admin, false) then
      raise exception 'Cannot set is_platform_admin on insert';
    end if;
    if coalesce(new.blocked, false) then
      raise exception 'Cannot set blocked on insert';
    end if;
    if new.role is not null and new.role not in ('treinador', 'atleta') then
      raise exception 'Invalid role';
    end if;
    return new;
  end if;

  if new.is_platform_admin is distinct from old.is_platform_admin then
    raise exception 'Cannot change is_platform_admin';
  end if;
  if new.blocked is distinct from old.blocked then
    raise exception 'Cannot change blocked';
  end if;
  if new.role is distinct from old.role then
    raise exception 'Cannot change role';
  end if;
  if new.email is distinct from old.email then
    raise exception 'Cannot change email';
  end if;
  if new.athlete_id is distinct from old.athlete_id then
    raise exception 'Cannot change athlete_id';
  end if;
  if new.coach_id is distinct from old.coach_id then
    raise exception 'Cannot change coach_id';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileged_columns on public.profiles;
create trigger trg_protect_profile_privileged_columns
  before insert or update on public.profiles
  for each row
  execute function public.protect_profile_privileged_columns();

-- Security-definer RPCs that legitimately change privileged columns must set the bypass flag.
-- Patch the ones that update blocked / is_platform_admin / athlete_id / role.

create or replace function public.sync_platform_admin_bootstrap(p_profile_id uuid default auth.uid())
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_profile_id is null then
    return;
  end if;

  -- Only allow bootstrapping the caller's own profile (or service_role with null auth).
  if auth.uid() is not null and p_profile_id is distinct from auth.uid() then
    raise exception 'Not allowed';
  end if;

  perform set_config('app.bypass_profile_guards', '1', true);

  update public.profiles p
  set is_platform_admin = true
  where p.id = p_profile_id
    and lower(p.email) in (
      select lower(jsonb_array_elements_text(s.value))
      from public.app_settings s
      where s.key = 'platform_admin_emails'
    );
end;
$$;

grant execute on function public.sync_platform_admin_bootstrap(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 2) app_settings: stop leaking secrets / IBAN / admin emails to every user
-- ---------------------------------------------------------------------------

drop policy if exists "app_settings_select_authenticated" on public.app_settings;
drop policy if exists app_settings_select_authenticated on public.app_settings;
drop policy if exists app_settings_select_public_flags on public.app_settings;
drop policy if exists app_settings_select_admin on public.app_settings;

-- Only non-sensitive feature flags are readable by authenticated clients.
create policy app_settings_select_public_flags
  on public.app_settings for select
  to authenticated
  using (key in ('demo_subscriptions'));

-- No direct client writes; admins use dedicated RPCs.
revoke insert, update, delete on table public.app_settings from authenticated, anon;

-- ---------------------------------------------------------------------------
-- 3) Remove leftover broad athletes FOR ALL policy (pairing uses linked SELECT + RPCs)
-- ---------------------------------------------------------------------------

drop policy if exists "athletes_coach_all" on public.athletes;
drop policy if exists athletes_coach_all on public.athletes;

-- Athletes may read their own row by owner_user_id (pairing portal).
drop policy if exists athletes_owner_select on public.athletes;
create policy athletes_owner_select
  on public.athletes for select
  using (owner_user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 4) create_pending must not destroy an active / trialing subscription
-- ---------------------------------------------------------------------------

create or replace function public.create_pending_coach_subscription(p_plan_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_coach_id uuid := auth.uid();
  v_existing public.coach_subscriptions%rowtype;
  v_row public.coach_subscriptions%rowtype;
begin
  if v_coach_id is null then
    return jsonb_build_object('ok', false, 'error', 'Not authenticated');
  end if;

  if not exists (select 1 from public.profiles where id = v_coach_id and role = 'treinador') then
    return jsonb_build_object('ok', false, 'error', 'Only coaches can subscribe');
  end if;

  if not exists (select 1 from public.subscription_plans where id = p_plan_id) then
    return jsonb_build_object('ok', false, 'error', 'Invalid plan');
  end if;

  select * into v_existing
  from public.coach_subscriptions
  where coach_id = v_coach_id;

  if found and v_existing.status in ('active', 'trialing') then
    return jsonb_build_object(
      'ok', false,
      'error', 'You already have an active subscription. Manage billing instead of creating a pending plan.',
      'plan_id', v_existing.plan_id,
      'status', v_existing.status
    );
  end if;

  insert into public.coach_subscriptions (coach_id, plan_id, status, updated_at)
  values (v_coach_id, p_plan_id, 'pending', now())
  on conflict (coach_id) do update set
    plan_id = excluded.plan_id,
    status = case
      when public.coach_subscriptions.status in ('active', 'trialing')
        then public.coach_subscriptions.status
      else 'pending'
    end,
    updated_at = now()
  returning * into v_row;

  return jsonb_build_object(
    'ok', true,
    'coach_id', v_row.coach_id,
    'plan_id', v_row.plan_id,
    'status', v_row.status,
    'current_period_end', v_row.current_period_end
  );
end;
$$;

grant execute on function public.create_pending_coach_subscription(text) to authenticated;

-- Re-assert: client must never self-activate via the old RPC
revoke execute on function public.activate_coach_subscription(text) from authenticated, anon, public;

-- ---------------------------------------------------------------------------
-- 5) Longer pairing codes (existing codes remain valid until regenerated)
-- ---------------------------------------------------------------------------

create or replace function public.generate_pairing_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  candidate text;
  taken boolean;
begin
  loop
    -- 8 hex chars ≈ 4.3B space (was 6 ≈ 16M)
    candidate := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    select exists(select 1 from public.athletes a where a.pairing_code = candidate) into taken;
    exit when not taken;
  end loop;
  return candidate;
end;
$$;

-- ---------------------------------------------------------------------------
-- 6) Helper for security-definer profile updates that need the bypass flag
--    (call from future RPCs: perform public.profile_guard_bypass();)
-- ---------------------------------------------------------------------------

create or replace function public.profile_guard_bypass()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform set_config('app.bypass_profile_guards', '1', true);
end;
$$;

revoke all on function public.profile_guard_bypass() from public;
grant execute on function public.profile_guard_bypass() to service_role;
