import type { Metadata } from 'next'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cryptominingindia.com'

export const metadata: Metadata = {
  title: 'Send Hardware for Repair — Doorstep Miner Pickup',
  description:
    'Ship your faulty ASIC miner, hashboard, or PSU for repair. Submit a pickup request in two minutes — no account needed. We verify, schedule a discounted courier pickup, and share the label.',
  keywords: [
    'miner repair pickup india', 'antminer repair india', 'hashboard repair pickup',
    'asic repair courier', 'send miner for repair',
  ],
  alternates: { canonical: `${SITE_URL}/send-repair` },
  openGraph: {
    url: `${SITE_URL}/send-repair`,
    title: 'Send Hardware for Repair — Crypto Mining India',
    description: 'Doorstep reverse pickup for faulty mining hardware. No login, verified pickups, discounted corporate rates.',
  },
}

export default function SendRepairLayout({ children }: { children: React.ReactNode }) {
  return children
}
