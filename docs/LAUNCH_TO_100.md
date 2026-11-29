# SurfStar — checklist até 100% (go-live)

Progresso estimado actual após o trabalho Stripe Test: **~25%** (fase 0 feita).

Canvas interactivo: marcar itens no Cursor canvas “SurfStar — checklist até 100%”.

---

## 0 · Já concluído (Test) — ~25%

- [x] Checkout Session + redirect `/checkout?success=1`
- [x] `sync_checkout` activa conta sem depender só do webhook
- [x] Prices EUR Test (Coach €49/€490, Premium €89/€890)
- [x] Webhook Test a entregar (`constructEventAsync`)
- [x] PR #70 + #71 merged · produção com `sync_checkout`

---

## 1 · Stripe Live (dinheiro real) — peso 25%

Passo a passo completo: [`STRIPE_FIX_CHECKLIST.md`](./STRIPE_FIX_CHECKLIST.md) §8.

- [ ] Stripe Live: criar/confirmar Prices EUR (mesmos montantes)
- [ ] Secrets `STRIPE_PRICE_TEAM`, `STRIPE_PRICE_CLUB`, `STRIPE_PRICE_TEAM_ANNUAL`, `STRIPE_PRICE_CLUB_ANNUAL` (4 IDs Live)
- [ ] Secret key Live `sk_live_…` → `STRIPE_SECRET_KEY`
- [ ] Webhook **Live** (não Test) → `…/functions/v1/stripe-webhook` + `STRIPE_WEBHOOK_SECRET` desse endpoint
- [ ] `APP_URL=https://www.surfstar.app` (+ `SUPABASE_URL` / service role / anon nas functions)
- [ ] Redeploy `stripe-webhook --no-verify-jwt` + `subscription-manage`
- [ ] Vercel: `VITE_MANUAL_PAYMENTS=false` · `VITE_DEMO_SUBSCRIPTION=false` · redeploy
- [ ] Smoke Live: pagamento → conta `active` automática

Eventos webhook: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.

---

## 2 · Emails & Auth — peso 20%

- [ ] Auth: Confirm email ON · Site URL `www.surfstar.app` · redirects reset/forgot
- [ ] SMTP Auth + Edge: `contact@surfstar.app`
- [ ] Secrets: `SMTP_*` + `CRON_SECRET` + `COACH_NOTIFY_BCC`
- [ ] Deploy `admin-notify`, `coach-notify`, `subscription-renewal-cron` (`--no-verify-jwt`)
- [ ] `app_settings`: `admin_notify_webhook` + `coach_notify_webhook` enabled
- [ ] Cron diário `0 9 * * *` no `subscription-renewal-cron`
- [ ] `platform_admin_emails` + `admin_notification_emails`

Ver: `LAUNCH_OPS.md` secção C–D · `supabase/ADMIN_NOTIFY.md` · `COACH_EMAILS.md` · `RENEWAL_EMAILS.md`.

---

## 3 · Ops produção — peso 15%

- [ ] Migrations 1–31 + `check-migrations.sql` tudo OK
- [ ] `demo_subscriptions=false` · `cleanup-test-data.sql`
- [ ] Vercel: `VITE_SUPABASE_*` · `VITE_APP_URL` · `VITE_CONTACT_EMAIL`
- [ ] Vercel legal: `VITE_LEGAL_ENTITY_NAME` · NIF · ADDRESS (reais)
- [ ] Domínio `www.surfstar.app` + Auth redirects alinhados
- [ ] `npm run ops:verify`

---

## 4 · Smoke test final — peso 10%

**Se Stripe** (`VITE_MANUAL_PAYMENTS=false`):

- [ ] Registo coach → email confirmação chega
- [ ] Pagar Coach → conta `active` automática
- [ ] Coach: pairing atleta + 1ª sessão no telemóvel
- [ ] Portal billing / cancelar no fim do período
- [ ] Atleta: login + stats partilhadas

**Se manual** (`VITE_MANUAL_PAYMENTS=true`): seguir [`LAUNCH_OPS.md`](../LAUNCH_OPS.md) §F (aprovar → IBAN → activar) em vez do cartão.

---

## 5 · Team Academy — peso 3%

- [ ] Processo admin: pedido Academy → review → activar
- [ ] Confirmar: **sem** `VITE_STRIPE_LINK_ORGANIZATION` (aprovação only)

---

## 6 · Pós-lançamento — peso 2%

- [ ] Sentry DSN em produção (opcional)
- [ ] Livro de reclamações URL (opcional)
- [ ] Faturas/recibos a partir dos dados de faturação
- [ ] Offline queue psicologia / spots

---

## Ordem recomendada

1. Stripe Live (prices + keys + webhook + Vercel)
2. SMTP + notify functions + cron
3. Migrations / limpeza / legal Vercel
4. Smoke A→Z no telemóvel
5. Só então convidar coaches reais

---

## Critério “100%”

Todas as fases **1–4** concluídas + smoke verde. Academy (5) e polish (6) podem ficar abertas sem bloquear o go-live de Coach / Coach Premium.
