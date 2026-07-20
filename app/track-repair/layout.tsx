import type { Metadata } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cryptominingindia.com'

export const metadata: Metadata = {
  title: 'Track Your Repair Pickup',
  description: 'Enter your RPR reference ID to see the live status of your miner repair pickup — verification, courier scheduling, and delivery to our workshop.',
  alternates: { canonical: `${SITE_URL}/track-repair` },
  openGraph: {
    url: `${SITE_URL}/track-repair`,
    title: 'Track Your Repair Pickup — Crypto Mining India',
    description: 'Live status for your miner repair pickup request.',
  },
}

export default function TrackRepairLayout({ children }: { children: React.ReactNode }) {
  return children
}
