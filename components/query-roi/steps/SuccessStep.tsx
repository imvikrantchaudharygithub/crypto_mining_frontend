'use client'

import { useEffect, useState } from 'react'
import { getCopy, interpolate } from '@/lib/roiFunnelCopy'
import { classify, buildWhatsAppMessage } from '@/lib/roiFunnel'
import { fetchSiteSettings, DEFAULT_CONTACT, digitsOnly } from '@/lib/siteSettings'
import type { StepProps } from '../funnelState'

const BRAND = 'Crypto Mining India'

export default function SuccessStep({ state, dispatch }: StepProps) {
  const c = getCopy(state.language)
  const [number, setNumber] = useState(digitsOnly(DEFAULT_CONTACT.whatsappNumber))

  useEffect(() => {
    let active = true
    fetchSiteSettings()
      .then((s) => {
        const n = digitsOnly(s.contact?.whatsappNumber || DEFAULT_CONTACT.whatsappNumber)
        if (active && n) setNumber(n)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const openWhatsApp = () => {
    const tier = classify(state.rate, state.canArrangePower).tier
    const msg = buildWhatsAppMessage({ brand: BRAND, name: state.name, rate: state.rate, tier })
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
  }

  const sub = interpolate(state.isHot ? c.hotSub : c.coldSub, { name: state.name })

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: 88, height: 88, borderRadius: 999, background: 'var(--mint-100)', display: 'grid', placeItems: 'center', margin: '6px auto 18px' }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 13 4 4L19 7" /></svg>
      </div>

      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 24, letterSpacing: '-0.01em', margin: '0 0 8px' }}>{c.s3title}</h3>
      <p style={{ color: 'var(--navy-500)', fontSize: 14, margin: '0 auto 20px', maxWidth: '42ch' }}>{sub}</p>

      <button
        onClick={openWhatsApp}
        style={{
          width: '100%', border: 'none', cursor: 'pointer', borderRadius: 999, background: '#25D366', color: '#fff',
          fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15,
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '16px 22px',
          boxShadow: '0 14px 30px -12px rgba(37,211,102,0.6)', transition: 'transform .2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)' }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'none' }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.8-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-.9 1.2-.2.1-.3.2-.6 0-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2-.1-.3 0-.5.1-.6l.5-.5c.1-.2.2-.3.3-.5 0-.2 0-.4 0-.5 0-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.5c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.3ZM12 2a10 10 0 0 0-8.5 15.3L2 22l4.8-1.3A10 10 0 1 0 12 2Z" /></svg>
        {c.s3btn}
      </button>

      <p style={{ fontSize: 11.5, color: 'var(--navy-300)', marginTop: 12 }}>{c.s3fine}</p>

      <button
        onClick={() => dispatch({ type: 'RESET' })}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 12, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy-500)', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase' }}
      >
        ↻ {c.restart}
      </button>
    </div>
  )
}
