import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  trackViewItem, trackViewItemList, trackSelectItem, trackGenerateLead,
  trackRoiOpen, trackRoiStep, trackFormStart, trackCalculatorUsed,
  trackLookup, trackGuideRead, trackCtaClick, type AnalyticsProduct,
} from './analytics'

const PRODUCT: AnalyticsProduct = {
  sku: 'ANT-S19XP-140', slug: 'antminer-s19-xp', name: 'Antminer S19 XP',
  algo: 'SHA-256', price: 550000,
}

function dl(): any[] {
  return (globalThis as any).window.dataLayer
}

describe('analytics', () => {
  beforeEach(() => {
    ;(globalThis as any).window = { dataLayer: [] }
  })
  afterEach(() => {
    delete (globalThis as any).window
  })

  it('no-ops when window is undefined (SSR)', () => {
    delete (globalThis as any).window
    expect(() => trackViewItem(PRODUCT)).not.toThrow()
  })

  it('creates dataLayer if absent', () => {
    ;(globalThis as any).window = {}
    trackCtaClick({ ctaName: 'hero_shop', location: 'home_hero' })
    expect(dl()).toHaveLength(1)
  })

  it('view_item clears ecommerce then pushes item', () => {
    trackViewItem(PRODUCT)
    expect(dl()[0]).toEqual({ ecommerce: null })
    expect(dl()[1]).toEqual({
      event: 'view_item',
      ecommerce: {
        items: [{
          item_id: 'ANT-S19XP-140', item_name: 'Antminer S19 XP',
          item_category: 'SHA-256', item_brand: 'Antminer',
          price: 550000, quantity: 1,
        }],
      },
    })
  })

  it('view_item_list carries list name and all items', () => {
    trackViewItemList([PRODUCT], 'shop_grid')
    expect(dl()[0]).toEqual({ ecommerce: null })
    expect(dl()[1].event).toBe('view_item_list')
    expect(dl()[1].ecommerce.item_list_name).toBe('shop_grid')
    expect(dl()[1].ecommerce.items).toHaveLength(1)
  })

  it('select_item carries list name and single item', () => {
    trackSelectItem(PRODUCT, 'shop_grid')
    expect(dl()[1].event).toBe('select_item')
    expect(dl()[1].ecommerce.item_list_name).toBe('shop_grid')
    expect(dl()[1].ecommerce.items).toHaveLength(1)
  })

  it('generate_lead with product attaches value + currency + item', () => {
    trackGenerateLead({ leadType: 'whatsapp_product', method: 'whatsapp', product: PRODUCT })
    expect(dl()[0]).toMatchObject({
      event: 'generate_lead', lead_type: 'whatsapp_product', method: 'whatsapp',
      value: 550000, currency: 'INR',
      item: { item_id: 'ANT-S19XP-140', item_name: 'Antminer S19 XP' },
    })
  })

  it('generate_lead without product omits value/currency/item', () => {
    trackGenerateLead({ leadType: 'contact_form', method: 'form' })
    const p = dl()[0]
    expect(p).toMatchObject({ event: 'generate_lead', lead_type: 'contact_form', method: 'form' })
    expect(p.value).toBeUndefined()
    expect(p.currency).toBeUndefined()
    expect(p.item).toBeUndefined()
  })

  it('explicit value overrides product price', () => {
    trackGenerateLead({ leadType: 'call', method: 'call', product: PRODUCT, value: 1 })
    expect(dl()[0].value).toBe(1)
  })

  it('roi_open / roi_step / form_start / calculator_used / track_lookup / guide_read shapes', () => {
    trackRoiOpen('navbar')
    trackRoiStep({ stepNumber: 2, stepName: 'rate' })
    trackFormStart('contact')
    trackCalculatorUsed({ calcType: 'profitability', btcPrice: 5400000 })
    trackLookup({ lookupType: 'ticket', result: 'found' })
    trackGuideRead({ slug: 'is-bitcoin-mining-profitable', category: 'learn' })
    expect(dl().map((e) => e.event)).toEqual([
      'roi_open', 'roi_step', 'form_start', 'calculator_used', 'track_lookup', 'guide_read',
    ])
    expect(dl()[0]).toMatchObject({ event: 'roi_open', source: 'navbar' })
    expect(dl()[1]).toMatchObject({ event: 'roi_step', step_number: 2, step_name: 'rate' })
    expect(dl()[3]).toMatchObject({ event: 'calculator_used', calc_type: 'profitability', btc_price: 5400000 })
    expect(dl()[4]).toMatchObject({ event: 'track_lookup', lookup_type: 'ticket', result: 'found' })
  })

  it('brand derives from first word, falls back to Other', () => {
    trackViewItem({ ...PRODUCT, name: 'WhatsMiner M60' })
    expect(dl()[1].ecommerce.items[0].item_brand).toBe('WhatsMiner')
  })
})
