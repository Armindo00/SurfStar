-- SurfStar: verifica quais migrations SQL ja foram corridas
-- Supabase → SQL Editor → cola ISTO → Run

create temp table if not exists _surfstar_migration_check (
  ordem int,
  ficheiro text,
  estado text,
  o_que_verifica text
);

truncate _surfstar_migration_check;

insert into _surfstar_migration_check values
(
  1,
  'schema.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'profiles'
  ) and exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'training_sessions'
  )
  then 'OK' else 'FALTA' end,
  'Tabelas base: profiles, training_sessions'
),
(
  2,
  'fix-missing-profiles.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'ensure_my_profile'
  )
  then 'OK' else 'FALTA' end,
  'Funcao ensure_my_profile'
),
(
  3,
  'add-coach-athlete-pairing.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'coach_athlete_links'
  )
  then 'OK' else 'FALTA' end,
  'Tabela coach_athlete_links (pairing)'
),
(
  4,
  'fix-rls-pairing-policies.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'get_my_athlete_id'
  )
  then 'OK' else 'FALTA' end,
  'Funcao get_my_athlete_id'
),
(
  5,
  'add-athlete-management.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'clear_must_change_password'
  )
  then 'OK' else 'FALTA' end,
  'Funcao clear_must_change_password'
),
(
  6,
  'add-athlete-share-settings.sql',
  case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'athletes' and column_name = 'share_settings'
  )
  then 'OK' else 'FALTA' end,
  'Coluna athletes.share_settings'
),
(
  7,
  'fix-pairing-share-settings.sql',
  case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'coach_athlete_links' and column_name = 'share_settings'
  )
  then 'OK' else 'FALTA' end,
  'Coluna coach_athlete_links.share_settings'
),
(
  8,
  'add-subscriptions.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'coach_subscriptions'
  )
  then 'OK' else 'FALTA' end,
  'Tabelas subscription_plans + coach_subscriptions'
),
(
  9,
  'fix-subscription-security.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'app_settings'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'create_pending_coach_subscription'
  )
  then 'OK' else 'FALTA' end,
  'app_settings + create_pending_coach_subscription'
),
(
  10,
  'add-custom-templates.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'custom_training_templates'
  )
  then 'OK' else 'FALTA' end,
  'Tabela custom_training_templates'
),
(
  11,
  'add-organizations.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'organizations'
  )
  then 'OK' else 'FALTA' end,
  'Tabela organizations (Team Academy)'
),
(
  12,
  'add-organization-plan-requests.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'organization_plan_requests'
  )
  then 'OK' else 'FALTA' end,
  'Tabela organization_plan_requests'
),
(
  13,
  'add-platform-admin.sql',
  case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'is_platform_admin'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'admin_get_dashboard_stats'
  )
  then 'OK' else 'FALTA' end,
  'Coluna profiles.is_platform_admin + RPC admin_get_dashboard_stats'
),
(
  14,
  'add-athlete-equipment-feedback.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'athlete_boards'
  ) and exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'session_athlete_feedback'
  )
  then 'OK' else 'FALTA' end,
  'Tabelas athlete_boards + session_athlete_feedback'
),
(
  15,
  'add-contact-messages.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'contact_messages'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'submit_contact_message'
  )
  then 'OK' else 'FALTA' end,
  'Tabela contact_messages + RPC submit_contact_message'
),
(
  145,
  'add-psychology-survey-scores.sql',
  case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'session_athlete_feedback'
      and column_name = 'psychology_scores'
  )
  then 'OK' else 'FALTA' end,
  'Coluna session_athlete_feedback.psychology_scores (0-5 survey)'
),
(
  16,
  'add-manual-payments.sql',
  case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'organization_plan_requests'
      and column_name = 'payment_status'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'fetch_coach_plan_request'
  )
  then 'OK' else 'FALTA' end,
  'Billing manual: payment_status + fetch_coach_plan_request'
),
(
  17,
  'add-billing-details.sql',
  case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'tax_id'
  )
  then 'OK' else 'FALTA' end,
  'NIF / tax_id em profiles e payment requests'
),
(
  18,
  'patch-billing-address-fields.sql',
  case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'billing_street'
  )
  then 'OK' else 'FALTA' end,
  'Morada estruturada (rua, codigo postal, cidade, pais)'
),
(
  19,
  'patch-admin-plan-display.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname = 'admin_list_accounts'
      and p.pronargs = 4
  )
  then 'OK' else 'FALTA' end,
  'Admin accounts: plano pedido visivel na lista'
),
(
  20,
  'patch-admin-billing-management.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'admin_list_billing_subscriptions'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'admin_confirm_subscription_renewal'
  )
  then 'OK' else 'FALTA' end,
  'Admin renovacoes + billing subscriptions tab'
),
(
  21,
  'add-subscription-renewal-automation.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'subscription_renewal_reminders'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'run_daily_subscription_renewal_lifecycle'
  )
  then 'OK' else 'FALTA' end,
  'Emails renovacao automaticos + auto-block'
),
(
  22,
  'add-admin-notification-emails.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'admin_notification_queue'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'get_admin_notification_emails'
  )
  then 'OK' else 'FALTA' end,
  'Alertas email para contact@surfstar.app'
),
(
  23,
  'add-coach-notification-emails.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'coach_notification_queue'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'fetch_pending_coach_notifications'
  )
  then 'OK' else 'FALTA' end,
  'Emails transaccionais ao coach (pedido, IBAN, activacao)'
),
(
  24,
  'add-coach-manual-subscription-cancel.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'coach_cancel_manual_subscription'
  )
  then 'OK' else 'FALTA' end,
  'Cancelamento manual de subscricao pelo coach'
),
(
  25,
  'add-account-deletion.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'account_deletion_requests'
  ) and exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'request_account_deletion'
  )
  then 'OK' else 'FALTA' end,
  'Pedidos GDPR de eliminacao de conta'
),
(
  26,
  'add-admin-manual-payment-settings.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'admin_update_manual_payment_details'
  )
  then 'OK' else 'FALTA' end,
  'Admin: editar IBAN / MB Way nos emails ao coach'
),
(
  27,
  'patch-coach-renewal-confirmed-email.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'queue_coach_renewal_confirmed_notification'
  )
  then 'OK' else 'FALTA' end,
  'Email ao coach quando admin confirma renovacao'
),
(
  29,
  'patch-admin-subscriptions-past-due.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'admin_list_billing_subscriptions'
  )
  then 'OK' else 'FALTA' end,
  'Admin subscriptions: past_due / renewals list'
),
(
  30,
  'patch-business-email-recipients.sql',
  case when exists (
    select 1 from public.app_settings where key = 'admin_notification_emails'
  )
  then 'OK' else 'FALTA' end,
  'Business inbox recipients in admin_notification_emails'
),
(
  31,
  'patch-renewal-period-stack-on-period-end.sql',
  case when exists (
    select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'admin_confirm_subscription_renewal'
  ) and pg_get_functiondef(
    (select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname = 'admin_confirm_subscription_renewal'
     limit 1)
  ) ilike '%greatest%'
  then 'OK' else 'FALTA' end,
  'Renovacao empilha em current_period_end (nao now())'
);

-- Passo 32: security hardening
insert into _surfstar_migration_check
select 32, 'harden-security-rls-secrets.sql',
  case when exists (
    select 1 from pg_trigger t
    join pg_class c on c.oid = t.tgrelid
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relname = 'profiles'
      and t.tgname = 'trg_protect_profile_privileged_columns'
      and not t.tgisinternal
  ) and exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'app_settings'
      and policyname = 'app_settings_select_public_flags'
  ) and not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'athletes'
      and policyname = 'athletes_coach_all'
  )
  then 'OK' else 'FALTA' end,
  'Profile privilege guard + app_settings secrets locked + athletes_coach_all removed';

-- Passo 33: rate limits
insert into _surfstar_migration_check
select 33, 'harden-security-rate-limits.sql',
  case when exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'api_rate_limits'
  ) and exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'check_rate_limit'
  )
  then 'OK' else 'FALTA' end,
  'api_rate_limits + check_rate_limit for contact/pairing/plan abuse';

-- Passo 34: equipment evaluation board+fins combo
insert into _surfstar_migration_check
select 34, 'patch-equipment-evaluation-combo.sql',
  case when exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'equipment_evaluations'
      and column_name = 'board_id'
  ) and exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'equipment_evaluations'
      and column_name = 'fin_id'
  )
  then 'OK' else 'FALTA' end,
  'equipment_evaluations.board_id + fin_id (combo rating)';

-- Passo 28 (opcional): demo mode para checkout sem Stripe
do $$
begin
  if not exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'app_settings'
  ) then
    insert into _surfstar_migration_check values (
      28, 'enable-demo-mode.sql', 'FALTA',
      'Primeiro corre fix-subscription-security.sql (passo 9)'
    );
  elsif exists (
    select 1 from public.app_settings
    where key = 'demo_subscriptions'
      and coalesce(value #>> '{}', 'false') = 'true'
  ) then
    insert into _surfstar_migration_check values (
      28, 'enable-demo-mode.sql', 'OK', 'Demo activo (checkout sem Stripe)'
    );
  else
    insert into _surfstar_migration_check values (
      28, 'enable-demo-mode.sql', 'OPCIONAL', 'So para dev — enable-demo-mode.sql'
    );
  end if;
end $$;

select ordem, ficheiro, estado, o_que_verifica
from _surfstar_migration_check
order by ordem;

-- Corre APENAS os ficheiros com estado FALTA, por ordem (1 → 32)
-- Passo 145 (psychology) corre depois do 14 e antes do 16 se ainda faltar
