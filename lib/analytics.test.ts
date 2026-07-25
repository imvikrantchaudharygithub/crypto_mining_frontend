import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  trackViewItem, trackViewItemList, trackSelectItem, trackGenerateLead,
  trackRoiOpen, trackRoiStep, trackFormStart, trackCalculatorUsed,
  trackLookup, trackGuideRead, trackCtaClick, type AnalyticsProduct,
} from './analytics'

const PRODUCT: AnalyticsProduct = {
  sku: 'ANT-S19XP-140', slug: 'antminer-s19-xp', name: 'Antminer S19 XP',
  algo: 'SHA-256', price: 550000,
}

// Returns the [event, params] of the Nth gtag('event', ...) call.
function call(n = 0): [string, Record<string, unknown>] {
  const c = (globalThis as any).window.gtag.mock.calls[n]
  // gtag is invoked as gtag('event', name, params)
  return [c[1], c[2]]
}

describe('analytics (gtag transport)', () => {
  beforeEach(() => {
    ;(globalThis as any).window = { gtag: vi.fn() }
  })
  afterEach(() => {
    delete (globalThis as any).window
  })

  it('no-ops when window is undefined (SSR)', () => {
    delete (globalThis as any).window
    expect(() => trackViewItem(PRODUCT)).not.toThrow()
  })

  it('no-ops when window.gtag is not a function', () => {
    ;(globalThis as any).window = {}
    expect(() => trackCtaClick({ ctaName: 'x', location: 'y' })).not.toThrow()
  })

  it('every track call routes through window.gtag as an event', () => {
    trackCtaClick({ ctaName: 'hero_shop', location: 'home_hero' })
    expect((globalThis as any).window.gtag).toHaveBeenCalledTimes(1)
    expect((globalThis as any).window.gtag.mock.calls[0][0]).toBe('event')
  })

  it('view_item sends items array with currency + value', () => {
    trackViewItem(PRODUCT)
    const [name, params] = call()
    expect(name).toBe('view_item')
    expect(params).toEqual({
      currency: 'INR',
      value: 550000,
      items: [{
        item_id: 'ANT-S19XP-140', item_name: 'Antminer S19 XP',
        item_category: 'SHA-256', item_brand: 'Antminer',
        price: 550000, quantity: 1,
      }],
    })
  })

  it('view_item omits currency/value when price is absent', () => {
    const { price, ...noPrice } = PRODUCT
    trackViewItem(noPrice)
    const [, params] = call()
    expect(params.currency).toBeUndefined()
    expect(params.value).toBeUndefined()
    expect((params.items as unknown[])).toHaveLength(1)
  })

  it('view_item_list carries list name and all items', () => {
    trackViewItemList([PRODUCT], 'shop_grid')
    const [name, params] = call()
    expect(name).toBe('view_item_list')
    expect(params.item_list_name).toBe('shop_grid')
    expect((params.items as unknown[])).toHaveLength(1)
  })

  it('select_item carries list name and single item', () => {
    trackSelectItem(PRODUCT, 'shop_grid')
    const [name, params] = call()
    expect(name).toBe('select_item')
    expect(params.item_list_name).toBe('shop_grid')
    expect((params.items as unknown[])).toHaveLength(1)
  })

  it('generate_lead with product attaches value + currency + items', () => {
    trackGenerateLead({ leadType: 'whatsapp_product', method: 'whatsapp', product: PRODUCT })
    const [name, params] = call()
    expect(name).toBe('generate_lead')
    expect(params).toMatchObject({
      lead_type: 'whatsapp_product', method: 'whatsapp',
      value: 550000, currency: 'INR',
    })
    expect((params.items as any[])[0]).toMatchObject({ item_id: 'ANT-S19XP-140' })
  })

  it('generate_lead without product omits value/currency/items', () => {
    trackGenerateLead({ leadType: 'contact_form', method: 'form' })
    const [, params] = call()
    expect(params).toMatchObject({ lead_type: 'contact_form', method: 'form' })
    expect(params.value).toBeUndefined()
    expect(params.currency).toBeUndefined()
    expect(params.items).toBeUndefined()
  })

  it('explicit value overrides product price', () => {
    trackGenerateLead({ leadType: 'call', method: 'call', product: PRODUCT, value: 1 })
    expect(call()[1].value).toBe(1)
  })

  it('roi/form/calculator/lookup/guide event names + params', () => {
    trackRoiOpen('navbar')
    trackRoiStep({ stepNumber: 2, stepName: 'rate' })
    trackFormStart('contact')
    trackCalculatorUsed({ calcType: 'profitability', btcPrice: 5400000 })
    trackLookup({ lookupType: 'ticket', result: 'found' })
    trackGuideRead({ slug: 'guide-x', category: 'learn' })
    const names = (globalThis as any).window.gtag.mock.calls.map((c: any[]) => c[1])
    expect(names).toEqual([
      'roi_open', 'roi_step', 'form_start', 'calculator_used', 'track_lookup', 'guide_read',
    ])
    expect(call(0)[1]).toMatchObject({ source: 'navbar' })
    expect(call(1)[1]).toMatchObject({ step_number: 2, step_name: 'rate' })
    expect(call(3)[1]).toMatchObject({ calc_type: 'profitability', btc_price: 5400000 })
    expect(call(4)[1]).toMatchObject({ lookup_type: 'ticket', result: 'found' })
  })

  it('brand derives from first word', () => {
    trackViewItem({ ...PRODUCT, name: 'WhatsMiner M60' })
    expect((call()[1].items as any[])[0].item_brand).toBe('WhatsMiner')
  })
})
