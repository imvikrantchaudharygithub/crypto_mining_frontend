// Single source of truth for GTM dataLayer pushes. Nothing else in the app
// may touch window.dataLayer directly. All functions are SSR-safe no-ops.

declare global {
  interface Window {
    dataLayer: Record<string, unknown>[]
  }
}

export interface AnalyticsProduct {
  sku?: string
  slug: string
  name: string
  algo: string
  price?: number
}

export type LeadType =
  | 'whatsapp_product'
  | 'whatsapp_general'
  | 'call'
  | 'contact_form'
  | 'service_request'
  | 'repair_request'
  | 'roi_enquiry'

export type LeadMethod = 'whatsapp' | 'call' | 'form'

interface AnalyticsItem {
  item_id: string
  item_name: string
  item_category: string
  item_brand: string
  price?: number
  quantity: number
}

function push(payload: Record<string, unknown>): void {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push(payload)
}

// GTM best practice: clear the ecommerce object before each ecommerce push so
// item data from a previous event never bleeds into the next one.
function pushEcommerce(event: string, ecommerce: Record<string, unknown>): void {
  push({ ecommerce: null })
  push({ event, ecommerce })
}

function brandFromName(name: string): string {
  const first = name.trim().split(/\s+/)[0]
  return first || 'Other'
}

function toItem(p: AnalyticsProduct): AnalyticsItem {
  return {
    item_id: p.sku || p.slug,
    item_name: p.name,
    item_category: p.algo,
    item_brand: brandFromName(p.name),
    ...(typeof p.price === 'number' ? { price: p.price } : {}),
    quantity: 1,
  }
}

export function trackViewItemList(products: AnalyticsProduct[], listName: string): void {
  pushEcommerce('view_item_list', {
    item_list_name: listName,
    items: products.map(toItem),
  })
}

export function trackSelectItem(product: AnalyticsProduct, listName: string): void {
  pushEcommerce('select_item', {
    item_list_name: listName,
    items: [toItem(product)],
  })
}

export function trackViewItem(product: AnalyticsProduct): void {
  pushEcommerce('view_item', { items: [toItem(product)] })
}

export function trackGenerateLead(args: {
  leadType: LeadType
  method: LeadMethod
  value?: number
  product?: AnalyticsProduct
}): void {
  const value =
    typeof args.value === 'number' ? args.value : args.product?.price
  push({
    event: 'generate_lead',
    lead_type: args.leadType,
    method: args.method,
    ...(typeof value === 'number' ? { value, currency: 'INR' } : {}),
    ...(args.product ? { item: toItem(args.product) } : {}),
  })
}

export function trackRoiOpen(source: string): void {
  push({ event: 'roi_open', source })
}

export function trackRoiStep(args: { stepNumber: number; stepName: string }): void {
  push({ event: 'roi_step', step_number: args.stepNumber, step_name: args.stepName })
}

export function trackFormStart(formName: string): void {
  push({ event: 'form_start', form_name: formName })
}

export function trackCalculatorUsed(args: { calcType: string; btcPrice?: number }): void {
  push({
    event: 'calculator_used',
    calc_type: args.calcType,
    ...(typeof args.btcPrice === 'number' ? { btc_price: args.btcPrice } : {}),
  })
}

export function trackLookup(args: {
  lookupType: 'ticket' | 'repair' | 'warranty'
  result: 'found' | 'not_found' | 'error'
}): void {
  push({ event: 'track_lookup', lookup_type: args.lookupType, result: args.result })
}

export function trackGuideRead(args: { slug: string; category: 'blog' | 'learn' }): void {
  push({ event: 'guide_read', slug: args.slug, category: args.category })
}

export function trackCtaClick(args: { ctaName: string; location: string }): void {
  push({ event: 'cta_click', cta_name: args.ctaName, location: args.location })
}
