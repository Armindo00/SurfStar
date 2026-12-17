/**
 * Smoke-check coach-notify / admin-notify launch promo amount helpers
 * by evaluating the same pricing rules used in those edge functions.
 */
const PLAN_PRICES = {
  team: { monthly: 49, annual: 490, label: 'Coach' },
  club: { monthly: 89, annual: 890, label: 'Coach Premium' },
  organization: { monthly: 179, annual: 1790, label: 'Team Academy', requiresApproval: true },
}
const LAUNCH_PROMO = { enabled: true, percentOff: 50, endsOn: '2027-12-31' }

function isLaunchPromoActive() {
  if (!LAUNCH_PROMO.enabled) return false
  return Date.now() <= new Date(`${LAUNCH_PROMO.endsOn}T23:59:59`).getTime()
}

function planEligible(planId) {
  const plan = PLAN_PRICES[planId]
  return Boolean(plan && !plan.requiresApproval && isLaunchPromoActive())
}

function planAmount(planId, interval, applyLaunchPromo) {
  const plan = PLAN_PRICES[planId] ?? PLAN_PRICES.team
  const list = interval === 'annual' ? plan.annual : plan.monthly
  const suffix = interval === 'annual' ? '/year' : '/month'
  if (!(applyLaunchPromo && planEligible(planId))) return `€${list}${suffix}`
  const promo = Math.round(list * (1 - LAUNCH_PROMO.percentOff / 100))
  return `€${promo}${suffix} (launch −${LAUNCH_PROMO.percentOff}% first year; then €${list}${suffix})`
}

const cases = [
  ['club', 'annual', true, '€445/year'],
  ['team', 'monthly', true, '€25/month'],
  ['organization', 'annual', true, '€1790/year'],
  ['club', 'annual', false, '€890/year'],
]

let failed = 0
for (const [planId, interval, promo, expectStarts] of cases) {
  const got = planAmount(planId, interval, promo)
  const ok = got.startsWith(expectStarts)
  console.log(ok ? 'ok' : 'FAIL', planId, interval, promo, '→', got)
  if (!ok) failed += 1
}

if (failed) {
  console.error(`\n${failed} case(s) failed`)
  process.exit(1)
}
console.log('\nAll email amount cases passed')
