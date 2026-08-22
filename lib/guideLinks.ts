// Slug + title only, for navigation surfaces (footer, nav) that run on the
// client. Importing GUIDES there would ship every guide's full prose body in
// the client bundle on every page — this keeps that off the wire.
//
// Kept in sync with lib/guides.ts by guideLinks.test.ts.

export type GuideLink = { slug: string; title: string }

export const GUIDE_LINKS: GuideLink[] = [
  { slug: 'is-bitcoin-mining-profitable-in-india-2026', title: 'Is Bitcoin mining profitable in India in 2026?' },
  { slug: 'antminer-s19-vs-s21-vs-s21-pro',             title: 'Antminer S19 XP vs S21 vs S21 Pro — full comparison' },
  { slug: 'asic-miner-electricity-cost-india-by-state', title: 'ASIC miner electricity cost in India — ₹/kWh by state' },
  { slug: 'how-to-set-up-asic-miner-at-home-india',     title: 'How to set up an ASIC miner at home in India' },
  { slug: 'best-bitcoin-miners-to-buy-in-india-2026',   title: 'Best Bitcoin miners to buy in India (2026)' },
  { slug: 'antminer-warranty-rma-india',                title: 'Antminer warranty & RMA in India — what’s covered' },
]
