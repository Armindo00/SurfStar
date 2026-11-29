# Briefing — trabalho feito de noite + o que preciso de ti

Atualizado automaticamente após a sessão overnight.

## Feito (sem precisares estar online)

1. **Docs de lançamento em `main`** (PR #72): `LAUNCH_TO_100.md`, `WORK_PLAN_SESSIONS.md`
2. **Stripe Live cutover** documentado em `STRIPE_FIX_CHECKLIST.md` §8
3. **Signup copy** distingue fluxo manual vs Stripe (PT/EN/ES/FR) — PR overnight
4. **npm scripts:** `ops:apply-manual`, `ops:smoke-pairing`
5. **`.env.example`** com notas Test vs Live

## Preciso de ti amanhã (bloqueios externos)

Trazer / ter à mão:

| Item | Para |
|------|------|
| Stripe Dashboard em **Live** | Sessão 1 — prices, `sk_live`, webhook |
| Acesso **Vercel** Production | `VITE_MANUAL_PAYMENTS=false` + redeploy |
| Password **SMTP** Amen (`contact@surfstar.app`) | Sessão 2 — emails |
| **NIF + morada + nome legal** da empresa | Sessão 3 — Vercel legal |
| **IBAN** (recomendado) | Backup / Academy |
| Confirmação: caminho **Stripe** (recomendado) vs só manual | Define a ordem |

## Próximo passo quando acordares

Escreve **começar Live** (ou **começar emails** se preferires).  
Eu guio passo a passo no Dashboard; a parte de secrets/deploy faço eu quando tiveres o token/secret certos.

## O que NÃO dá para adiantar sem ti

- Criar Prices / webhook no Stripe **Live**
- Meter `sk_live` / `whsec` Live no Supabase
- Configurar SMTP real
- Preencher NIF/morada reais na Vercel
- Smoke com cartão real
