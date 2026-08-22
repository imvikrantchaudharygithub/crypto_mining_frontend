// Shape of a product as served by the backend API.
//
// Type only. Product data comes from the API at request time —
// /get-products for the listing, /get-product/<slug> for the detail page.
// This file previously also exported a hardcoded PRODUCTS array and a
// getProduct() helper; both had drifted to a catalogue that no longer matched
// the API (6 fictional entries vs 14 real ones, sharing a single slug) and
// nothing imported either of them. Removed rather than left to mislead.

export interface Product {
  _id?: string
  slug: string
  algo: string
  stock?: 'In Stock' | 'Coming Soon' | 'Sold Out'
  computedStatus?: 'In Stock' | 'Sold Out' | 'Coming Soon'
  quantity?: number
  tag: string
  name: string
  shortName: string   // for editorial hero card (e.g. "S19")
  subName: string     // italic part (e.g. "XP")
  tagline: string
  hashrate: string
  hashrateNum: string
  hashrateUnit: string
  power: string
  powerNum: string
  efficiency: string
  efficiencyNum: string
  noise: string
  noiseNum: string
  contract: string
  price: number       // INR integer
  priceDisplay: string
  silencerPrice: number
  available: boolean
  bestSeller?: boolean
  sku: string
  edition: string
  specs: {
    performance: [string, string][]
    power: [string, string][]
    physical: [string, string][]
    connectivity: [string, string][]
  }
  boxItems: { icon: string; label: string; sub: string }[]
  electricalReqs: [string, string][]
  relatedSlugs: string[]
}
