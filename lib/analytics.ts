// Single source of truth for GA4 analytics. Every event is sent through
// window.gtag (loaded via gtag.js in app/layout.tsx). Nothing else in the app
// calls gtag directly. All functions are SSR-safe no-ops.

declare global {
  interface Window {
    dataLayer: unknown[]
    gtag: (...args: unknown[]) => void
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

// Send a GA4 event via gtag. gtag is defined synchronously by the loader
// snippet and queues calls into the dataLayer until the GA library loads, so a
// call here is never lost as long as the snippet ran.
function track(event: string, params: Record<string, unknown>): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('event', event, params)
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
  track('view_item_list', {
    item_list_name: listName,
    items: products.map(toItem),
  })
}

export function trackSelectItem(product: AnalyticsProduct, listName: string): void {
  track('select_item', {
    item_list_name: listName,
    items: [toItem(product)],
  })
}

export function trackViewItem(product: AnalyticsProduct): void {
  const item = toItem(product)
  track('view_item', {
    ...(typeof item.price === 'number' ? { currency: 'INR', value: item.price } : {}),
    items: [item],
  })
}

export function trackGenerateLead(args: {
  leadType: LeadType
  method: LeadMethod
  value?: number
  product?: AnalyticsProduct
}): void {
  const value =
    typeof args.value === 'number' ? args.value : args.product?.price
  track('generate_lead', {
    lead_type: args.leadType,
    method: args.method,
    ...(typeof value === 'number' ? { value, currency: 'INR' } : {}),
    ...(args.product ? { items: [toItem(args.product)] } : {}),
  })
}

export function trackRoiOpen(source: string): void {
  track('roi_open', { source })
}

export function trackRoiStep(args: { stepNumber: number; stepName: string }): void {
  track('roi_step', { step_number: args.stepNumber, step_name: args.stepName })
}

export function trackFormStart(formName: string): void {
  track('form_start', { form_name: formName })
}

export function trackCalculatorUsed(args: { calcType: string; btcPrice?: number }): void {
  track('calculator_used', {
    calc_type: args.calcType,
    ...(typeof args.btcPrice === 'number' ? { btc_price: args.btcPrice } : {}),
  })
}

export function trackLookup(args: {
  lookupType: 'ticket' | 'repair' | 'warranty'
  result: 'found' | 'not_found' | 'error'
}): void {
  track('track_lookup', { lookup_type: args.lookupType, result: args.result })
}

export function trackGuideRead(args: { slug: string; category: 'blog' | 'learn' }): void {
  track('guide_read', { slug: args.slug, category: args.category })
}

export function trackCtaClick(args: { ctaName: string; location: string }): void {
  track('cta_click', { cta_name: args.ctaName, location: args.location })
}
