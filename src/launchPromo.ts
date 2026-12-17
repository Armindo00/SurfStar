import {
  getPlanDisplayPrice,
  getPlanTotalPrice,
  type BillingInterval,
  type SubscriptionPlan,
} from './plans'

/** Time-boxed launch offer shown on pricing cards + checkout. */
export const LAUNCH_PROMO = {
  enabled: true,
  percentOff: 50,
  /** First year = 12 billing months at the discounted rate. */
  durationMonths: 12,
  /** Inclusive end date for the signup window (Europe/Lisbon calendar day). */
  endsOn: '2027-12-31',
} as const

export function isLaunchPromoActive(): boolean {
  if (!LAUNCH_PROMO.enabled) return false
  const end = new Date(`${LAUNCH_PROMO.endsOn}T23:59:59`)
  return Date.now() <= end.getTime()
}

export function planEligibleForLaunchPromo(plan: SubscriptionPlan): boolean {
  return isLaunchPromoActive() && !plan.requiresApproval
}

export function getLaunchPromoDisplayPrice(
  plan: SubscriptionPlan,
  interval: BillingInterval,
): number | null {
  if (!planEligibleForLaunchPromo(plan)) return null
  const base = getPlanDisplayPrice(plan, interval)
  return Math.round(base * (1 - LAUNCH_PROMO.percentOff / 100))
}

/** Discounted amount charged for the selected billing interval (year total when annual). */
export function getLaunchPromoTotalPrice(
  plan: SubscriptionPlan,
  interval: BillingInterval,
): number | null {
  if (!planEligibleForLaunchPromo(plan)) return null
  const base = getPlanTotalPrice(plan, interval)
  return Math.round(base * (1 - LAUNCH_PROMO.percentOff / 100))
}

export function formatLaunchPromoCurrency(
  amount: number,
  currency: SubscriptionPlan['currency'] = 'EUR',
): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}
