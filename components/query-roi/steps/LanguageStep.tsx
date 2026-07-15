'use client'

import { getCopy } from '@/lib/roiFunnelCopy'
import type { StepProps } from '../funnelState'
import type { Lang } from '@/lib/roiFunnel'

const cardBase: React.CSSProperties = {
  textAlign: 'center', cursor: 'pointer', background: 'var(--cream)',
  border: '1.5px solid rgba(10,22,40,0.12)', borderRadius: 'var(--radius)',
  padding: '22px 14px', transition: 'all .18s',
}

function LangCard({ flag, title, note, onSelect }: { flag: string; title: string; note?: string; onSelect: () => void }) {
  const hover = (on: boolean) => (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.borderColor = on ? 'var(--mint-500)' : 'rgba(10,22,40,0.12)'
    e.currentTarget.style.transform = on ? 'translateY(-2px)' : 'none'
    e.currentTarget.style.boxShadow = on ? '0 12px 26px -16px rgba(10,22,40,0.4)' : 'none'
  }
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect() } }}
      onMouseEnter={hover(true)}
      onMouseLeave={hover(false)}
      style={cardBase}
    >
      <span style={{ fontSize: 26, lineHeight: 1 }}>{flag}</span>
      <b style={{ display: 'block', fontFamily: 'var(--font-display)', fontSize: 16, marginTop: 10 }}>{title}</b>
      {note && <small style={{ display: 'block', color: 'var(--navy-300)', fontSize: 11.5, marginTop: 6 }}>{note}</small>}
    </div>
  )
}

export default function LanguageStep({ state, dispatch }: StepProps) {
  const c = getCopy(state.language)
  const select = (language: Lang) => dispatch({ type: 'SELECT_LANGUAGE', language })
  return (
    <div>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--navy-300)', margin: '0 0 12px', textAlign: 'center' }}>
        {c.selectLang}
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <LangCard flag="🇬🇧" title="English" onSelect={() => select('en')} />
        <LangCard flag="🇮🇳" title="Hindi (Hinglish)" note={c.hiEg} onSelect={() => select('hi')} />
      </div>
    </div>
  )
}
