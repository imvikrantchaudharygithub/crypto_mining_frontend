// Pure, framework-free logic for the Query / ROI lead-qualification funnel.
// Behaviour mirrors the reference wizard (xyzmining.co.in) exactly: a rate
// threshold buckets the user into a tier; there is no real profit calculation.
// Unit-tested in roiFunnel.test.ts.

export const HOT_RATE_THRESHOLD = 2.0

export type Tier = 'VIP-R' | 'VIP-A' | 'ECO-M'
export type Lang = 'en' | 'hi'

export interface Classification {
  tier: Tier
  isHot: boolean
  jugaad: 'Not Needed' | 'Yes' | 'No'
}

/**
 * Bucket a user by electricity rate (and, above the threshold, whether they can
 * arrange cheaper power). `rate <= 2` is always the top tier.
 */
export function classify(rate: number, canArrangePower: boolean | null): Classification {
  if (rate <= HOT_RATE_THRESHOLD) return { tier: 'VIP-R', isHot: true, jugaad: 'Not Needed' }
  if (canArrangePower === true) return { tier: 'VIP-A', isHot: true, jugaad: 'Yes' }
  return { tier: 'ECO-M', isHot: false, jugaad: 'No' }
}

/** Whether the intermediate "can you arrange cheap power?" step should be shown. */
export function needsCheapPowerStep(rate: number): boolean {
  return rate > HOT_RATE_THRESHOLD
}

/** Build the pre-filled wa.me message for the given tier. */
export function buildWhatsAppMessage(i: { brand: string; name: string; rate: number; tier: Tier }): string {
  const { brand, name, rate, tier } = i
  const head = `Hey ${brand} team! 👋\n\n`
  if (tier === 'VIP-R') {
    return head + `My name is ${name}. My electricity rate is ₹${rate}/unit.\n\nPlease share the 2026 PDF price list and suggest top-tier miners for my setup.\n\n(Ref Code: VIP-R)`
  }
  if (tier === 'VIP-A') {
    return head + `My name is ${name}. My current rate is ₹${rate}/unit, but yes I can arrange cheap electricity.\n\nPlease share the 2026 PDF price list and suggest top-tier miners for my setup.\n\n(Ref Code: VIP-A)`
  }
  return head + `My name is ${name}. My electricity rate is ₹${rate}/unit.\n\nPlease suggest your best energy-efficient miners suited for my rate and share the PDF price list.\n\n(Ref Code: ECO-M)`
}

export interface LeadPayload {
  name: string
  phone: string
  source: 'roi-wizard'
  subject: string
  message: string
  meta: { rate: number; tier: Tier; isHot: boolean; jugaad: string; language: Lang }
}

/** Map captured wizard data to the body for POST /roi-lead. */
export function buildLeadPayload(i: {
  name: string
  phone: string
  rate: number
  classification: Classification
  language: Lang
}): LeadPayload {
  const { name, phone, rate, classification, language } = i
  const tierLabel = classification.isHot ? 'VIP' : 'ECO'
  return {
    name,
    phone,
    source: 'roi-wizard',
    subject: `ROI Wizard – ${tierLabel} tier (${classification.tier})`,
    message:
      `Electricity rate: ₹${rate}/unit\n` +
      `Tier: ${classification.tier} (${classification.isHot ? 'hot' : 'cold'})\n` +
      `Can arrange cheap power: ${classification.jugaad}\n` +
      `Language: ${language}`,
    meta: { rate, tier: classification.tier, isHot: classification.isHot, jugaad: classification.jugaad, language },
  }
}
