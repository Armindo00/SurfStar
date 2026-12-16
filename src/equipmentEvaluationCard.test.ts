import { describe, expect, it } from 'vitest'
import { averageEquipmentScore } from './components/EquipmentEvaluationCard'

describe('averageEquipmentScore', () => {
  it('averages speed, control and release to one decimal', () => {
    expect(averageEquipmentScore(9, 7, 6)).toBe(7.3)
    expect(averageEquipmentScore(9, 8, 7)).toBe(8)
  })
})
