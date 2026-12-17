// Supabase Edge Function — coach subscription change / cancel / billing portal
// Deploy: supabase functions deploy subscription-manage
// Secrets: STRIPE_SECRET_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY
// Optional price IDs for in-app plan switches:
// STRIPE_PRICE_TEAM, STRIPE_PRICE_CLUB, STRIPE_PRICE_TEAM_ANNUAL, STRIPE_PRICE_CLUB_ANNUAL

import Stripe from 'npm:stripe@17.7.0'
import { createClient } from 'npm:@supabase/supabase-js@2.49.1'

const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY')
const supabaseUrl = Deno.env.get('SUPABASE_URL')
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')

if (!stripeSecret || !supabaseUrl || !serviceRoleKey || !supabaseAnonKey) {
  throw new Error('Missing required environment variables for subscription-manage')
}

const stripe = new Stripe(stripeSecret, { apiVersion: '2024-06-20' })
const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey)

type PlanId = 'team' | 'club' | 'organization'
type BillingInterval = 'monthly' | 'annual'

type ManageAction = 'portal' | 'cancel' | 'change_plan' | 'create_checkout' | 'sync_checkout'

function isAllowedAppOrigin(origin: string): boolean {
  try {
    const url = new URL(origin)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return false
    const host = url.hostname.toLowerCase()
    if (host === 'localhost' || host === '127.0.0.1') return url.protocol === 'http:'
    if (host === 'www.surfstar.app' || host === 'surfstar.app') return url.protocol === 'https:'
    if (host.endsWith('.vercel.app') && (host.includes('surf') || host.includes('surfstar'))) {
      return url.protocol === 'https:'
    }
    const envOrigin = Deno.env.get('APP_URL')?.trim()
    if (envOrigin) {
      try {
        if (new URL(envOrigin).origin === url.origin) return true
      } catch {
        /* ignore */
      }
    }
    return false
  } catch {
    return false
  }
}

function sanitizeReturnUrl(returnUrl?: string): string {
  const fallback = Deno.env.get('APP_URL')?.trim() || 'https://www.surfstar.app'
  if (typeof returnUrl !== 'string' || !returnUrl.startsWith('http')) return fallback
  try {
    const url = new URL(returnUrl)
    if (!isAllowedAppOrigin(url.origin)) return fallback
    return url.toString()
  } catch {
    return fallback
  }
}

function appBaseUrl(returnUrl?: string): string {
  try {
    return new URL(sanitizeReturnUrl(returnUrl)).origin
  } catch {
    return 'https://www.surfstar.app'
  }
}

function corsHeadersFor(req: Request): Record<string, string> {
  const origin = req.headers.get('Origin')
  const allowed =
    origin && isAllowedAppOrigin(origin) ? origin : 'https://www.surfstar.app'
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    Vary: 'Origin',
  }
}

async function upsertCoachAndOrgSubscription(params: {
  coachId: string
  planId: PlanId
  status: string
  stripeCustomerId?: string | null
  stripeSubscriptionId?: string | null
  currentPeriodEnd?: number | null
}) {
  const periodEnd = params.currentPeriodEnd
    ? new Date(params.currentPeriodEnd * 1000).toISOString()
    : null
  const updatedAt = new Date().toISOString()

  const { error } = await supabaseAdmin.from('coach_subscriptions').upsert(
    {
      coach_id: params.coachId,
      plan_id: params.planId,
      status: params.status,
      stripe_customer_id: params.stripeCustomerId ?? null,
      stripe_subscription_id: params.stripeSubscriptionId ?? null,
      current_period_end: periodEnd,
      updated_at: updatedAt,
    },
    { onConflict: 'coach_id' },
  )
  if (error) throw error

  const { data: membership } = await supabaseAdmin
    .from('organization_members')
    .select('organization_id')
    .eq('profile_id', params.coachId)
    .eq('status', 'active')
    .order('accepted_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (membership?.organization_id) {
    const { error: orgError } = await supabaseAdmin.from('organization_subscriptions').upsert(
      {
        organization_id: membership.organization_id,
        plan_id: params.planId,
        status: params.status,
        stripe_customer_id: params.stripeCustomerId ?? null,
        stripe_subscription_id: params.stripeSubscriptionId ?? null,
        current_period_end: periodEnd,
        updated_at: updatedAt,
      },
      { onConflict: 'organization_id' },
    )
    if (orgError) throw orgError
  }

  return { current_period_end: periodEnd, status: params.status, plan_id: params.planId }
}

function planFromMetadata(metadata: Stripe.Metadata | null | undefined): PlanId | null {
  const plan = metadata?.plan_id ?? metadata?.planId
  if (plan === 'team' || plan === 'club' || plan === 'organization') return plan
  return null
}

async function activateFromCheckoutSession(session: Stripe.Checkout.Session, coachId: string) {
  if (session.client_reference_id && session.client_reference_id !== coachId) {
    return { ok: false as const, error: 'Checkout session belongs to another account.' }
  }

  const paymentOk =
    session.status === 'complete' ||
    session.payment_status === 'paid' ||
    session.payment_status === 'no_charge'
  if (!paymentOk) {
    return { ok: false as const, error: 'Checkout is not complete yet.' }
  }

  let planId =
    planFromMetadata(session.metadata) ??
    ((await getCoachSubscription(coachId))?.plan_id as PlanId | undefined) ??
    null

  if (planId !== 'team' && planId !== 'club' && planId !== 'organization') {
    planId = null
  }

  if (!planId) {
    return { ok: false as const, error: 'Could not resolve plan for this checkout.' }
  }

  let stripeSubscriptionId: string | null = null
  let currentPeriodEnd: number | null = null
  let status = 'active'

  if (session.subscription) {
    const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id
    const sub = await stripe.subscriptions.retrieve(subId)
    stripeSubscriptionId = sub.id
    currentPeriodEnd = sub.current_period_end
    status = sub.status === 'trialing' ? 'trialing' : sub.status === 'active' ? 'active' : sub.status
    planId = planFromMetadata(sub.metadata) ?? planId
  }

  const saved = await upsertCoachAndOrgSubscription({
    coachId,
    planId,
    status,
    stripeCustomerId: typeof session.customer === 'string' ? session.customer : session.customer?.id,
    stripeSubscriptionId,
    currentPeriodEnd,
  })

  return { ok: true as const, activated: true, ...saved }
}

function json(
  body: Record<string, unknown>,
  status = 200,
  cors: Record<string, string> = { 'Access-Control-Allow-Origin': 'https://www.surfstar.app' },
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

function priceIdForPlan(planId: PlanId, interval: BillingInterval = 'monthly'): string | null {
  const suffix = interval === 'annual' ? '_ANNUAL' : ''
  const key = `STRIPE_PRICE_${planId.toUpperCase()}${suffix}`
  const value = Deno.env.get(key)
  return value?.trim() ? value.trim() : null
}

function paymentLinkIdForPlan(planId: PlanId, interval: BillingInterval = 'monthly'): string | null {
  const suffix = interval === 'annual' ? '_ANNUAL' : ''
  const key = `STRIPE_PAYMENT_LINK_ID_${planId.toUpperCase()}${suffix}`
  const value = Deno.env.get(key)
  return value?.trim() ? value.trim() : null
}

async function resolvePriceId(planId: PlanId, interval: BillingInterval): Promise<string | null> {
  const direct = priceIdForPlan(planId, interval)
  if (direct) return direct

  const paymentLinkId = paymentLinkIdForPlan(planId, interval)
  if (!paymentLinkId) return null

  const items = await stripe.paymentLinks.listLineItems(paymentLinkId, { limit: 1 })
  const price = items.data[0]?.price
  return typeof price === 'string' ? price : price?.id ?? null
}

async function getCoachSubscription(coachId: string) {
  const { data, error } = await supabaseAdmin
    .from('coach_subscriptions')
    .select('coach_id, plan_id, status, stripe_customer_id, stripe_subscription_id, current_period_end')
    .eq('coach_id', coachId)
    .maybeSingle()

  if (error) throw error
  return data
}

async function authenticateCoach(req: Request) {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return null

  const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } },
  })

  const { data: userData, error: userError } = await supabaseUser.auth.getUser()
  if (userError || !userData.user) return null

  const coachId = userData.user.id
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', coachId)
    .maybeSingle()

  if (profile?.role !== 'treinador') return null
  return coachId
}

Deno.serve(async (req) => {
  const cors = corsHeadersFor(req)
  const reply = (body: Record<string, unknown>, status = 200) => json(body, status, cors)

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: cors })
  }

  if (req.method !== 'POST') {
    return reply({ ok: false, error: 'Method not allowed' }, 405)
  }

  try {
    const coachId = await authenticateCoach(req)
    if (!coachId) {
      return reply({ ok: false, error: 'Not authenticated as coach.' }, 401)
    }

    const body = (await req.json()) as {
      action?: ManageAction
      plan_id?: PlanId
      billing_interval?: BillingInterval
      return_url?: string
      organization_id?: string
      session_id?: string
    }

    const action = body.action
    if (!action) {
      return reply({ ok: false, error: 'Missing action.' }, 400)
    }

    const returnUrl = sanitizeReturnUrl(body.return_url)

    if (action === 'create_checkout') {
      const planId = body.plan_id
      if (planId !== 'team' && planId !== 'club') {
        return reply({ ok: false, error: 'Invalid plan for self-serve checkout.' }, 400)
      }

      const interval: BillingInterval = body.billing_interval === 'annual' ? 'annual' : 'monthly'
      const priceId = await resolvePriceId(planId, interval)
      if (!priceId) {
        return reply({
          ok: false,
          error:
            'Stripe price is not configured. Set STRIPE_PRICE_* or STRIPE_PAYMENT_LINK_ID_* secrets.',
          use_payment_link: true,
        }, 400)
      }

      const { data: userData } = await createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
      }).auth.getUser()

      const email = userData.user?.email ?? undefined
      const base = appBaseUrl(returnUrl)
      const organizationId =
        typeof body.organization_id === 'string' && body.organization_id.trim()
          ? body.organization_id.trim()
          : undefined

      // Optional launch coupon (e.g. 50% off first year). Set STRIPE_LAUNCH_COUPON_ID in secrets.
      // Keep ends-on in sync with src/launchPromo.ts unless overridden by env.
      const launchCouponId = Deno.env.get('STRIPE_LAUNCH_COUPON_ID')?.trim()
      const launchEndsOn = Deno.env.get('STRIPE_LAUNCH_PROMO_ENDS_ON')?.trim() || '2027-12-31'
      const launchWindowOpen = Date.now() <= new Date(`${launchEndsOn}T23:59:59`).getTime()
      const launchPromoEnabled =
        Deno.env.get('STRIPE_LAUNCH_PROMO_ENABLED')?.trim() !== 'false' && launchWindowOpen
      const selfServePlan = planId !== 'organization'
      const applyLaunchCoupon = Boolean(launchCouponId && launchPromoEnabled && selfServePlan)

      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: `${base}/checkout?success=1`,
        cancel_url: `${base}/checkout?cancelled=1`,
        client_reference_id: coachId,
        customer_email: email,
        ...(applyLaunchCoupon ? { discounts: [{ coupon: launchCouponId }] } : {}),
        metadata: {
          plan_id: planId,
          coach_id: coachId,
          billing_interval: interval,
          ...(applyLaunchCoupon ? { launch_promo: 'true' } : {}),
          ...(organizationId ? { organization_id: organizationId } : {}),
        },
        subscription_data: {
          metadata: {
            plan_id: planId,
            coach_id: coachId,
            billing_interval: interval,
            ...(applyLaunchCoupon ? { launch_promo: 'true' } : {}),
            ...(organizationId ? { organization_id: organizationId } : {}),
          },
        },
      })

      if (!session.url) {
        return reply({ ok: false, error: 'Stripe did not return a checkout URL.' }, 500)
      }

      return reply({ ok: true, url: session.url, session_id: session.id })
    }

    if (action === 'sync_checkout') {
      const sessionId =
        typeof body.session_id === 'string' && body.session_id.startsWith('cs_')
          ? body.session_id.trim()
          : null

      if (sessionId) {
        const session = await stripe.checkout.sessions.retrieve(sessionId)
        const result = await activateFromCheckoutSession(session, coachId)
        if (!result.ok) return reply(result, 400)
        return reply(result)
      }

      const { data: userData } = await createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
      }).auth.getUser()
      const email = userData.user?.email?.trim().toLowerCase()

      let matched: Stripe.Checkout.Session | null = null

      if (email) {
        const listed = await stripe.checkout.sessions.list({
          limit: 20,
          status: 'complete',
          customer_details: { email },
        })
        matched =
          listed.data.find((s) => s.client_reference_id === coachId) ??
          listed.data.find((s) => s.metadata?.coach_id === coachId) ??
          null
      }

      if (!matched) {
        const listed = await stripe.checkout.sessions.list({ limit: 30, status: 'complete' })
        matched =
          listed.data.find((s) => s.client_reference_id === coachId) ??
          listed.data.find((s) => s.metadata?.coach_id === coachId) ??
          null
      }

      if (!matched) {
        return reply({
          ok: true,
          activated: false,
          message: 'No completed Stripe checkout found yet for this account.',
        })
      }

      const result = await activateFromCheckoutSession(matched, coachId)
      if (!result.ok) return reply(result, 400)
      return reply(result)
    }

    const row = await getCoachSubscription(coachId)
    if (!row) {
      return reply({ ok: false, error: 'No subscription found.' }, 404)
    }

    if (action === 'portal') {
      if (!row.stripe_customer_id) {
        return reply({ ok: false, error: 'Complete your first payment before managing billing.' }, 400)
      }

      const session = await stripe.billingPortal.sessions.create({
        customer: row.stripe_customer_id,
        return_url: returnUrl,
      })

      return reply({ ok: true, url: session.url })
    }

    if (action === 'cancel') {
      if (!row.stripe_subscription_id) {
        const { error } = await supabaseAdmin
          .from('coach_subscriptions')
          .update({ status: 'canceled', updated_at: new Date().toISOString() })
          .eq('coach_id', coachId)

        if (error) throw error
        return reply({ ok: true, canceled_immediately: true })
      }

      const updated = await stripe.subscriptions.update(row.stripe_subscription_id, {
        cancel_at_period_end: true,
      })

      const periodEnd = updated.current_period_end
        ? new Date(updated.current_period_end * 1000).toISOString()
        : row.current_period_end

      const { error } = await supabaseAdmin
        .from('coach_subscriptions')
        .update({
          status: updated.status === 'canceled' ? 'canceled' : row.status,
          current_period_end: periodEnd,
          updated_at: new Date().toISOString(),
        })
        .eq('coach_id', coachId)

      if (error) throw error

      return reply({
        ok: true,
        cancel_at_period_end: true,
        current_period_end: periodEnd,
      })
    }

    if (action === 'change_plan') {
      const planId = body.plan_id
      if (planId !== 'team' && planId !== 'club' && planId !== 'organization') {
        return reply({ ok: false, error: 'Invalid plan.' }, 400)
      }

      if (planId === row.plan_id && row.status === 'active') {
        return reply({ ok: true, plan_id: planId, unchanged: true })
      }

      if (!row.stripe_subscription_id) {
        const { error } = await supabaseAdmin
          .from('coach_subscriptions')
          .update({
            plan_id: planId,
            status: 'pending',
            updated_at: new Date().toISOString(),
          })
          .eq('coach_id', coachId)

        if (error) throw error
        return reply({ ok: true, plan_id: planId, requires_checkout: true })
      }

      const priceId = priceIdForPlan(planId, 'monthly')
      if (!priceId) {
        if (!row.stripe_customer_id) {
          return reply({ ok: false, error: 'Billing is not configured for plan changes.' }, 400)
        }

        const session = await stripe.billingPortal.sessions.create({
          customer: row.stripe_customer_id,
          return_url: returnUrl,
        })

        return reply({
          ok: true,
          url: session.url,
          use_portal: true,
          message: 'Use the Stripe portal to change your plan.',
        })
      }

      const stripeSub = await stripe.subscriptions.retrieve(row.stripe_subscription_id)
      const itemId = stripeSub.items.data[0]?.id
      if (!itemId) {
        return reply({ ok: false, error: 'Stripe subscription has no items.' }, 400)
      }

      const updated = await stripe.subscriptions.update(row.stripe_subscription_id, {
        items: [{ id: itemId, price: priceId }],
        metadata: {
          ...stripeSub.metadata,
          plan_id: planId,
          coach_id: coachId,
        },
        proration_behavior: 'create_prorations',
      })

      const periodEnd = updated.current_period_end
        ? new Date(updated.current_period_end * 1000).toISOString()
        : row.current_period_end

      const status =
        updated.status === 'active' || updated.status === 'trialing' ? updated.status : 'pending'

      const { error } = await supabaseAdmin
        .from('coach_subscriptions')
        .update({
          plan_id: planId,
          status,
          current_period_end: periodEnd,
          updated_at: new Date().toISOString(),
        })
        .eq('coach_id', coachId)

      if (error) throw error

      return reply({
        ok: true,
        plan_id: planId,
        status,
        current_period_end: periodEnd,
      })
    }

    return reply({ ok: false, error: 'Unknown action.' }, 400)
  } catch (err) {
    console.error('subscription-manage error', err)
    return reply(
      { ok: false, error: err instanceof Error ? err.message : 'Subscription management failed.' },
      500,
    )
  }
})
