'use client'

import { useQueryRoi } from './QueryRoiProvider'

type Variant = 'nav' | 'hero' | 'mobile'

const Bolt = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
  </svg>
)

export default function QueryRoiTrigger({ variant = 'nav', onClick }: { variant?: Variant; onClick?: () => void }) {
  const { open } = useQueryRoi()
  const handle = () => { open(); onClick?.() }

  if (variant === 'hero') {
    return (
      <button type="button" onClick={handle} className="btn-ghost" style={{ borderColor: 'var(--mint-500)' }}>
        <span style={{ color: 'var(--mint-500)', display: 'inline-flex' }}><Bolt size={14} /></span>
        Check Your ROI
      </button>
    )
  }

  const isMobile = variant === 'mobile'
  return (
    <button
      type="button"
      onClick={handle}
      aria-label="Open the Query / ROI tool"
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7,
        background: 'var(--mint-500)', color: 'var(--navy-900)', border: 'none', cursor: 'pointer',
        borderRadius: 999, fontFamily: 'var(--font-mono)', fontWeight: 700, letterSpacing: '0.04em',
        padding: isMobile ? '13px 22px' : '8px 15px', fontSize: isMobile ? 13 : 10.5,
        boxShadow: '0 6px 18px -8px rgba(143,203,72,0.7)', transition: 'transform .18s, filter .18s',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.filter = 'brightness(1.05)' }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.filter = 'none' }}
    >
      <Bolt size={isMobile ? 15 : 13} />
      Query / ROI
    </button>
  )
}
