import { describe, expect, it } from 'vitest'
import { wrapLongTokens } from './pdfTextWrap'

describe('wrapLongTokens', () => {
  it('leaves normal sentences alone', () => {
    expect(wrapLongTokens('6 meses focado em evoluir')).toBe('6 meses focado em evoluir')
  })

  it('breaks very long unbroken tokens so PDF text can wrap', () => {
    const long = 'ugpugpugpugpugpugpugyypiugpugpugpugpugp'
    const wrapped = wrapLongTokens(long, 18)
    expect(wrapped.includes(' ')).toBe(true)
    expect(wrapped.replace(/\s+/g, '')).toBe(long)
    expect(wrapped.split(' ').every((chunk) => chunk.length <= 18)).toBe(true)
  })
})
