import { describe, expect, it } from 'vitest'
import { getLaunchPromoDisplayPrice, getLaunchPromoTotalPrice, planEligibleForLaunchPromo } from './launchPromo'
import { getPlan } from './plans'

describe('launch promo pricing', () => {
  it('applies 50% off annual totals for self-serve plans', () => {
    const coach = getPlan('team')
    expect(planEligibleForLaunchPromo(coach)).toBe(true)
    expect(getLaunchPromoTotalPrice(coach, 'annual')).toBe(245)
    expect(getLaunchPromoDisplayPrice(coach, 'annual')).toBe(20)
  })

  it('applies 50% off monthly for self-serve plans', () => {
    const coach = getPlan('team')
    expect(getLaunchPromoTotalPrice(coach, 'monthly')).toBe(25)
    expect(getLaunchPromoDisplayPrice(coach, 'monthly')).toBe(25)
  })
})
