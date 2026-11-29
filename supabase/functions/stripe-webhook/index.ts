// Supabase Edge Function — Stripe webhook for SurfStar subscriptions
// Deploy: supabase functions deploy stripe-webhook --no-verify-jwt
// Secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// Optional: STRIPE_PAYMENT_LINK_ID_TEAM, STRIPE_PAYMENT_LINK_ID_CLUB,
//           STRIPE_PAYMENT_LINK_ID_TEAM_ANNUAL, STRIPE_PAYMENT_LINK_ID_CLUB_ANNUAL

import Stripe from 'npm:stripe@17.7.0'
import { createClient } from 'npm:@supabase/supabase-js@2.49.1'

const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY')
const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
const supabaseUrl = Deno.env.get('SUPABASE_URL')
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

if (!stripeSecret || !webhookSecret || !supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing required environment variables for stripe-webhook')
}

const stripe = new Stripe(stripeSecret, { apiVersion: '2024-06-20' })
const supabase = createClient(supabaseUrl, serviceRoleKey)

function planFromPaymentLinkId(paymentLinkId: string | null | undefined): string | null {
  if (!paymentLinkId) return null
  const map: Record<string, string> = {}
  const organization = Deno.env.get('STRIPE_PAYMENT_LINK_ID_ORGANIZATION')
  const team = Deno.env.get('STRIPE_PAYMENT_LINK_ID_TEAM')
  const club = Deno.env.get('STRIPE_PAYMENT_LINK_ID_CLUB')
  const teamAnnual = Deno.env.get('STRIPE_PAYMENT_LINK_ID_TEAM_ANNUAL')
  const clubAnnual = Deno.env.get('STRIPE_PAYMENT_LINK_ID_CLUB_ANNUAL')
  if (team) map[team] = 'team'
  if (teamAnnual) map[teamAnnual] = 'team'
  if (club) map[club] = 'club'
  if (clubAnnual) map[clubAnnual] = 'club'
  if (organization) map[organization] = 'organization'
  return map[paymentLinkId] ?? null
}

function planFromMetadata(metadata: Stripe.Metadata | null | undefined): string | null {
  const plan = metadata?.plan_id ?? metadata?.planId
  if (plan === 'team' || plan === 'club' || plan === 'organization') return plan
  return null
}

/** Resolve plan from the pending row created at checkout start. */
async function planFromPendingCoach(coachId: string): Promise<string | null> {
  const { data: coachSub } = await supabase
    .from('coach_subscriptions')
    .select('plan_id')
    .eq('coach_id', coachId)
    .maybeSingle()

  if (coachSub?.plan_id === 'team' || coachSub?.plan_id === 'club' || coachSub?.plan_id === 'organization') {
    return coachSub.plan_id
  }

  const { data: membership } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('profile_id', coachId)
    .eq('status', 'active')
    .order('accepted_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (!membership?.organization_id) return null

  const { data: orgSub } = await supabase
    .from('organization_subscriptions')
    .select('plan_id')
    .eq('organization_id', membership.organization_id)
    .maybeSingle()

  if (orgSub?.plan_id === 'team' || orgSub?.plan_id === 'club' || orgSub?.plan_id === 'organization') {
    return orgSub.plan_id
  }

  return null
}

async function upsertSubscription(params: {
  coachId: string
  planId: string
  status: string
  stripeCustomerId?: string | null
  stripeSubscriptionId?: string | null
  currentPeriodEnd?: number | null
}) {
  const periodEnd = params.currentPeriodEnd
    ? new Date(params.currentPeriodEnd * 1000).toISOString()
    : null
  const updatedAt = new Date().toISOString()

  const { error } = await supabase.from('coach_subscriptions').upsert(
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

  // Keep organization_subscriptions in sync (checkout creates pending rows here).
  const { data: membership } = await supabase
    .from('organization_members')
    .select('organization_id')
    .eq('profile_id', params.coachId)
    .eq('status', 'active')
    .order('accepted_at', { ascending: true })
    .limit(1)
    .maybeSingle()

  if (membership?.organization_id) {
    const { error: orgError } = await supabase.from('organization_subscriptions').upsert(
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
}

async function ensureSubscriptionMetadata(
  subscriptionId: string,
  coachId: string,
  planId: string,
  organizationId?: string | null,
) {
  try {
    const sub = await stripe.subscriptions.retrieve(subscriptionId)
    const next = {
      ...sub.metadata,
      coach_id: coachId,
      plan_id: planId,
    } as Record<string, string>
    if (organizationId) next.organization_id = organizationId
    if (
      sub.metadata?.coach_id === next.coach_id &&
      sub.metadata?.plan_id === next.plan_id &&
      (!organizationId || sub.metadata?.organization_id === organizationId)
    ) {
      return
    }
    await stripe.subscriptions.update(subscriptionId, { metadata: next })
  } catch (err) {
    console.error('Failed to backfill subscription metadata', subscriptionId, err)
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const coachId = session.client_reference_id
  if (!coachId) {
    console.error('checkout.session.completed without client_reference_id')
    return
  }

  let planId =
    planFromMetadata(session.metadata) ??
    planFromPaymentLinkId(
      typeof session.payment_link === 'string' ? session.payment_link : session.payment_link?.id,
    )

  if (!planId && session.subscription) {
    const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id
    const sub = await stripe.subscriptions.retrieve(subId)
    planId = planFromMetadata(sub.metadata)
  }

  if (!planId) {
    planId = await planFromPendingCoach(coachId)
  }

  if (!planId) {
    console.error('Could not resolve plan_id for session', session.id)
    return
  }

  let stripeSubscriptionId: string | null = null
  let currentPeriodEnd: number | null = null
  let status = 'active'
  let organizationId = session.metadata?.organization_id ?? null

  if (session.subscription) {
    const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id
    const sub = await stripe.subscriptions.retrieve(subId)
    stripeSubscriptionId = sub.id
    currentPeriodEnd = sub.current_period_end
    status = sub.status === 'trialing' ? 'trialing' : sub.status === 'active' ? 'active' : sub.status
    if (!organizationId) organizationId = sub.metadata?.organization_id ?? null
  }

  await upsertSubscription({
    coachId,
    planId,
    status,
    stripeCustomerId: typeof session.customer === 'string' ? session.customer : session.customer?.id,
    stripeSubscriptionId,
    currentPeriodEnd,
  })

  if (stripeSubscriptionId) {
    await ensureSubscriptionMetadata(stripeSubscriptionId, coachId, planId, organizationId)
  }
}

async function handleSubscriptionUpdated(sub: Stripe.Subscription) {
  let coachId = sub.metadata?.coach_id ?? sub.metadata?.coachId ?? null
  let planId = planFromMetadata(sub.metadata)

  if (!coachId) {
    const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer?.id
    if (customerId) {
      const { data } = await supabase
        .from('coach_subscriptions')
        .select('coach_id, plan_id')
        .eq('stripe_customer_id', customerId)
        .maybeSingle()
      coachId = data?.coach_id ?? null
      if (!planId && data?.plan_id) planId = data.plan_id
    }
  }

  if (!coachId) {
    console.error('subscription update missing coach_id metadata', sub.id)
    return
  }

  if (!planId) {
    planId = await planFromPendingCoach(coachId)
  }

  if (!planId) {
    console.error('subscription update missing plan_id metadata', sub.id)
    return
  }

  const status =
    sub.status === 'active' || sub.status === 'trialing'
      ? sub.status
      : sub.status === 'canceled' || sub.status === 'unpaid'
        ? 'canceled'
        : 'pending'

  await upsertSubscription({
    coachId,
    planId,
    status,
    stripeCustomerId: typeof sub.customer === 'string' ? sub.customer : sub.customer?.id,
    stripeSubscriptionId: sub.id,
    currentPeriodEnd: sub.current_period_end,
  })
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const signature = req.headers.get('stripe-signature')
  if (!signature) {
    return new Response('Missing stripe-signature', { status: 400 })
  }

  const body = await req.text()

  let event: Stripe.Event
  try {
    // Deno Edge lacks sync SubtleCrypto HMAC; use async verifier.
    event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret)
  } catch (err) {
    console.error('Webhook signature verification failed', err)
    return new Response('Invalid signature', { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session)
        break
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription)
        break
      default:
        break
    }
  } catch (err) {
    console.error('Webhook handler error', err)
    return new Response('Webhook handler failed', { status: 500 })
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  })
})
