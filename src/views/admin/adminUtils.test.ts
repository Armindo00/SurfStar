import { describe, expect, it } from 'vitest'
import { formatSignupDueAmount, planRequestSummary } from './adminUtils'

describe('admin launch promo amounts', () => {
  it('shows launch −50% on self-serve annual payment requests', () => {
    const club = formatSignupDueAmount('club', 'annual')
    expect(club).toContain('€445')
    expect(club).toContain('−50%')
    expect(club).toContain('€890')
    expect(planRequestSummary('team', 'annual')).toContain('€245')
  })

  it('keeps list price for Team Academy (approval-only)', () => {
    expect(formatSignupDueAmount('organization', 'monthly')).toMatch(/€179/)
    expect(formatSignupDueAmount('organization', 'annual')).toMatch(/€1[,.]?790/)
  })
})
