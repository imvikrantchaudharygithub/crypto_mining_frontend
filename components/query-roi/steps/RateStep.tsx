'use client'

import { useRef, useState } from 'react'
import { getCopy } from '@/lib/roiFunnelCopy'
import type { StepProps } from '../funnelState'

export default function RateStep({ state, dispatch }: StepProps) {
  const c = getCopy(state.language)
  const [value, setValue] = useState(state.rate ? String(state.rate) : '')
  const [showHelp, setShowHelp] = useState(false)
  const [error, setError] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = () => {
    const rate = parseFloat(value)
    if (value === '' || !Number.isFinite(rate) || rate < 0) {
      setError(true)
      inputRef.current?.focus()
      return
    }
    dispatch({ type: 'SET_RATE', rate })
  }

  return (
    <div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 19, letterSpacing: '-0.01em', margin: '0 0 6px' }}>{c.s1title}</h3>
      <p style={{ color: 'var(--navy-500)', fontSize: 13.5, margin: '0 0 18px' }}>{c.s1desc}</p>

      <div style={{ textAlign: 'left', marginBottom: 16 }}>
        <label htmlFor="qr-rate" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 600, fontSize: 13, color: 'var(--ink)', marginBottom: 7 }}>
          <span>{c.s1label}</span>
          <button type="button" onClick={() => setShowHelp((v) => !v)} style={{ fontSize: 12, color: 'var(--mint-500)', background: 'none', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" strokeLinecap="round" /></svg>
            {c.s1help}
          </button>
        </label>

        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--navy-300)', fontSize: 15 }}>₹</span>
          <input
            id="qr-rate"
            ref={inputRef}
            type="number"
            inputMode="decimal"
            min={0}
            step={0.1}
            value={value}
            placeholder={c.s1placeholder}
            onChange={(e) => { setValue(e.target.value); setError(false) }}
            onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
            style={{
              width: '100%', padding: '14px 16px 14px 34px', borderRadius: 12,
              border: `1.5px solid ${error ? '#dc2626' : 'rgba(10,22,40,0.14)'}`,
              background: '#fff', fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--ink)', outline: 'none',
            }}
          />
        </div>

        {showHelp && (
          <div style={{ fontSize: 12, color: 'var(--navy-500)', background: 'var(--cream-2)', borderRadius: 10, padding: '9px 12px', marginTop: 8 }}>
            {c.s1helpText}
          </div>
        )}
      </div>

      <button className="btn-primary" onClick={submit} style={{ width: '100%', justifyContent: 'center' }}>
        <span className="dot" />
        {c.s1btn}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </button>
    </div>
  )
}
