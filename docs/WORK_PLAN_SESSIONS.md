# SurfStar — plano de trabalho até 100%

Estado actual: **~25%** (Stripe Test concluído).  
Produto core (coach / atleta / admin / landing) está construído; o que falta é sobretudo **configuração Live + emails + ops + smoke**.

Canvas: plano de sessões no Cursor (artefacto da conversa de lançamento).

---

## Decisão de caminho

**Recomendado:** Stripe self-serve para Coach / Coach Premium (já validado em Test).

| Caminho | Quando | IBAN |
|---------|--------|------|
| Stripe Live (recomendado) | Queres pagar e activar automático | Recomendado como backup / Academy |
| Só manual (`VITE_MANUAL_PAYMENTS=true`) | Não queres Stripe ainda | **Obrigatório** |

Team Academy continua **só por aprovação admin** (sem Stripe link).

---

## Sessões

### Sessão 0 — feita
Stripe Test: checkout → activação → webhook → EUR.

### Sessão 1 — Stripe Live (próxima)
- Prices EUR Live + `STRIPE_PRICE_*`
- `sk_live` + webhook Live + `STRIPE_WEBHOOK_SECRET`
- Redeploy `stripe-webhook` + `subscription-manage`
- Vercel: `VITE_MANUAL_PAYMENTS=false`, `VITE_DEMO_SUBSCRIPTION=false`
- Smoke: 1 pagamento Live → conta active

**Trazes:** acesso Stripe Live + Vercel.

### Sessão 2 — Emails & Auth
- Confirm email ON, Site URL, redirects
- SMTP Amen → `contact@surfstar.app`
- Secrets `SMTP_*`, `CRON_SECRET`, BCC
- Deploy `admin-notify`, `coach-notify`, `subscription-renewal-cron` + cron `0 9 * * *`

**Trazes:** password SMTP + emails admin finais.

### Sessão 3 — Ops + limpeza
- Migrations 1–31, `check-migrations.sql`, cleanup testes
- `demo_subscriptions=false`
- Vercel legal: nome, NIF, morada
- Opcional: IBAN/MB Way no Admin (backup)
- `npm run ops:verify`

**Trazes:** dados legais reais (+ IBAN se possível).

### Sessão 4 — Smoke A→Z + soft launch
- Coach → pagar → active → pairing → sessão no telemóvel
- Portal billing / cancel
- 1 fluxo Academy manual documentado
- Convidar primeiros coaches reais

### Sessão 5+ — pós-lançamento
Sentry, livro reclamações, faturas na app, offline psicologia/spots.

---

## Exterior / burocracia

### Obrigatório no go-live (Stripe)
- [ ] Nome legal da entidade
- [ ] NIF / VAT
- [ ] Morada fiscal
- [ ] Stripe Live (conta + prices + webhook)
- [ ] SMTP `contact@surfstar.app`
- [ ] Domínio `www.surfstar.app` alinhado com Auth
- [ ] Processo de faturação (Stripe receipts + fatura PT via TOC/Moloni/etc. se precisares)

### Recomendado
- [ ] IBAN + nome da conta (backup / Academy / reembolsos)
- [ ] MB Way (pagamentos manuais PT)
- [ ] Livro de reclamações (URL)
- [ ] Emails em `platform_admin_emails` / `admin_notification_emails`

### Só se lançamento for 100% manual
- [ ] IBAN **obrigatório**
- [ ] MB Way (forte recomendação PT)
- [ ] Disponibilidade admin para aprovar cada pagamento

---

## Critério “pronta a lançar”

1. Pagamento Live → active sem intervenção  
2. Emails Auth + notify OK  
3. Legal Vercel real  
4. Smoke coach + atleta + sessão OK  
5. Sabes tratar Academy manualmente  

Ver também: [`LAUNCH_TO_100.md`](./LAUNCH_TO_100.md), [`../LAUNCH_OPS.md`](../LAUNCH_OPS.md).
