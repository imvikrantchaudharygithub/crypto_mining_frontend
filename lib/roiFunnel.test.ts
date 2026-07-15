import { describe, it, expect } from 'vitest'
import {
  classify, needsCheapPowerStep, buildWhatsAppMessage, buildLeadPayload, HOT_RATE_THRESHOLD,
} from './roiFunnel'

describe('classify', () => {
  it('rate exactly at threshold is VIP-R (hot)', () => {
    expect(classify(2.0, null)).toEqual({ tier: 'VIP-R', isHot: true, jugaad: 'Not Needed' })
  })
  it('rate below threshold is VIP-R regardless of canArrange', () => {
    expect(classify(1.5, false)).toEqual({ tier: 'VIP-R', isHot: true, jugaad: 'Not Needed' })
  })
  it('rate above threshold + can arrange power is VIP-A (hot)', () => {
    expect(classify(8, true)).toEqual({ tier: 'VIP-A', isHot: true, jugaad: 'Yes' })
  })
  it('rate above threshold + cannot arrange is ECO-M (cold)', () => {
    expect(classify(8, false)).toEqual({ tier: 'ECO-M', isHot: false, jugaad: 'No' })
  })
  it('rate above threshold with null canArrange is ECO-M', () => {
    expect(classify(8, null)).toEqual({ tier: 'ECO-M', isHot: false, jugaad: 'No' })
  })
})

describe('needsCheapPowerStep', () => {
  it('false at/under threshold, true above', () => {
    expect(needsCheapPowerStep(2.0)).toBe(false)
    expect(needsCheapPowerStep(2.01)).toBe(true)
  })
})

describe('buildWhatsAppMessage', () => {
  it('VIP-R message contains name, rate and ref code', () => {
    const m = buildWhatsAppMessage({ brand: 'Crypto Mining India', name: 'Asha', rate: 1.5, tier: 'VIP-R' })
    expect(m).toContain('Asha')
    expect(m).toContain('₹1.5/unit')
    expect(m).toContain('(Ref Code: VIP-R)')
    expect(m).toContain('Crypto Mining India')
  })
  it('VIP-A message mentions arranging cheap electricity', () => {
    const m = buildWhatsAppMessage({ brand: 'Crypto Mining India', name: 'Ravi', rate: 8, tier: 'VIP-A' })
    expect(m).toContain('arrange cheap electricity')
    expect(m).toContain('(Ref Code: VIP-A)')
  })
  it('ECO-M message asks for energy-efficient miners', () => {
    const m = buildWhatsAppMessage({ brand: 'Crypto Mining India', name: 'Sam', rate: 8, tier: 'ECO-M' })
    expect(m).toContain('energy-efficient')
    expect(m).toContain('(Ref Code: ECO-M)')
  })
})

describe('buildLeadPayload', () => {
  it('maps captured data to the Lead shape with source tag', () => {
    const p = buildLeadPayload({
      name: 'Asha', phone: '9876543210', rate: 1.5,
      classification: { tier: 'VIP-R', isHot: true, jugaad: 'Not Needed' }, language: 'en',
    })
    expect(p.source).toBe('roi-wizard')
    expect(p.name).toBe('Asha')
    expect(p.phone).toBe('9876543210')
    expect(p.subject).toContain('VIP-R')
    expect(p.meta).toEqual({ rate: 1.5, tier: 'VIP-R', isHot: true, jugaad: 'Not Needed', language: 'en' })
  })
})
