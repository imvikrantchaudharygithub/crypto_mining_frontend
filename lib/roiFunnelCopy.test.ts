import { describe, it, expect } from 'vitest'
import { COPY, getCopy } from './roiFunnelCopy'

describe('COPY', () => {
  it('en and hi have identical key sets', () => {
    expect(Object.keys(COPY.en).sort()).toEqual(Object.keys(COPY.hi).sort())
  })
  it('no value is empty', () => {
    for (const lang of ['en', 'hi'] as const)
      for (const [k, v] of Object.entries(COPY[lang]))
        expect(v, `${lang}.${k}`).toBeTruthy()
  })
  it('getCopy returns the requested language', () => {
    expect(getCopy('hi')).toBe(COPY.hi)
  })
})
