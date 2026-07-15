'use client'

import { getCopy, interpolate } from '@/lib/roiFunnelCopy'
import type { StepProps } from '../funnelState'

function OptionRow({ tone, icon, label, onClick }: { tone: 'yes' | 'no'; icon: React.ReactNode; label: string; onClick: () => void }) {
  const hover = (on: boolean) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = on ? 'translateY(-1px)' : 'none'
    e.currentTarget.style.borderColor = on ? (tone === 'yes' ? 'var(--mint-500)' : 'var(--navy-300)') : 'rgba(10,22,40,0.12)'
    e.currentTarget.style.background = on && tone === 'yes' ? 'rgba(143,203,72,0.06)' : 'var(--cream)'
  }
  return (
    <button
      onClick={onClick}
      onMouseEnter={hover(true)}
      onMouseLeave={hover(false)}
      style={{
        width: '100%', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
        background: 'var(--cream)', border: '1.5px solid rgba(10,22,40,0.12)', borderRadius: 14,
        padding: '15px 16px', marginBottom: 10, fontFamily: 'var(--font-body)', fontSize: 14, fontWeight: 600, color: 'var(--ink)', transition: 'all .18s',
      }}
    >
      <span style={{ width: 34, height: 34, borderRadius: 10, display: 'grid', placeItems: 'center', flex: 'none', background: tone === 'yes' ? 'rgba(143,203,72,0.16)' : 'rgba(10,22,40,0.06)', color: tone === 'yes' ? '#059669' : 'var(--navy-500)' }}>
        {icon}
      </span>
      <span>{label}</span>
      <span style={{ marginLeft: 'auto', color: 'var(--navy-300)' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m9 6 6 6-6 6" /></svg>
      </span>
    </button>
  )
}

export default function CheapPowerStep({ state, dispatch }: StepProps) {
  const c = getCopy(state.language)
  return (
    <div>
      <div style={{ width: 64, height: 64, borderRadius: 999, display: 'grid', placeItems: 'center', margin: '4px auto 16px', background: '#FEF3C7', color: '#B45309' }}>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" /></svg>
      </div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 19, letterSpacing: '-0.01em', margin: '0 0 6px', textAlign: 'center' }}>{c.s15title}</h3>
      <p style={{ color: 'var(--navy-500)', fontSize: 13.5, margin: '0 0 18px', textAlign: 'center' }}>{interpolate(c.s15desc, { rate: state.rate })}</p>

      <OptionRow
        tone="yes"
        label={c.s15yes}
        onClick={() => dispatch({ type: 'ANSWER_CHEAP', canArrange: true })}
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6" /></svg>}
      />
      <OptionRow
        tone="no"
        label={c.s15no}
        onClick={() => dispatch({ type: 'ANSWER_CHEAP', canArrange: false })}
        icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>}
      />

      <button onClick={() => dispatch({ type: 'BACK' })} style={backLinkStyle}>← {c.back}</button>
    </div>
  )
}

const backLinkStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 16, background: 'none', border: 'none', cursor: 'pointer',
  color: 'var(--navy-500)', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase',
}
