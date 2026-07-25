'use client'

import { useState } from 'react'
import { getCopy, interpolate } from '@/lib/roiFunnelCopy'
import { classify, buildLeadPayload } from '@/lib/roiFunnel'
import { fetchApi } from '@/lib/apiClient'
import { trackGenerateLead } from '@/lib/analytics'
import type { StepProps } from '../funnelState'

export default function DetailsStep({ state, dispatch }: StepProps) {
  const c = getCopy(state.language)
  const [name, setName] = useState(state.name)
  const [phone, setPhone] = useState(state.phone)
  const [errName, setErrName] = useState(false)
  const [errPhone, setErrPhone] = useState(false)

  const submit = () => {
    const trimmedName = name.trim()
    const validName = trimmedName.length > 0
    const validPhone = /^\d{10}$/.test(phone)
    setErrName(!validName)
    setErrPhone(!validPhone)
    if (!validName || !validPhone) return

    const classification = classify(state.rate, state.canArrangePower)
    // Fire-and-forget: persist to the CRM without blocking the WhatsApp handoff.
    // A down/slow backend must never stall the user.
    fetchApi('/roi-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildLeadPayload({ name: trimmedName, phone, rate: state.rate, classification, language: state.language })),
    }).catch((err) => console.error('roi-lead submit failed:', err))

    dispatch({ type: 'SET_FIELD', field: 'name', value: trimmedName })
    dispatch({ type: 'SET_FIELD', field: 'phone', value: phone })
    trackGenerateLead({ leadType: 'roi_enquiry', method: 'form' })
    dispatch({ type: 'GO_SUCCESS' })
  }

  const hot = state.isHot
  const banner = hot
    ? { bg: '#ECFDF5', line: '#A7F3D0', fg: '#059669', body: '#047857', title: c.hotTitle, desc: c.hotDesc }
    : { bg: '#FFF7ED', line: '#FED7AA', fg: '#B45309', body: '#B45309', title: c.coldTitle, desc: interpolate(c.coldDesc, { rate: state.rate }) }

  return (
    <div>
      <div style={{ display: 'flex', gap: 12, textAlign: 'left', borderRadius: 14, padding: '15px 16px', marginBottom: 22, border: `1px solid ${banner.line}`, background: banner.bg }}>
        <span style={{ flex: 'none', marginTop: 1, color: banner.fg }}>
          {hot ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="m9 11 3 3L22 4" /></svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></svg>
          )}
        </span>
        <div>
          <h4 style={{ margin: '0 0 3px', fontFamily: 'var(--font-display)', fontSize: 15, color: banner.fg }}>{banner.title}</h4>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: banner.body }}>{banner.desc}</p>
        </div>
      </div>

      <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 19, letterSpacing: '-0.01em', margin: '0 0 18px' }}>{c.s2title}</h3>

      <div style={{ textAlign: 'left', marginBottom: 16 }}>
        <label htmlFor="qr-name" style={labelStyle}>{c.s2name}</label>
        <input
          id="qr-name" value={name} placeholder={c.s2namePh}
          onChange={(e) => { setName(e.target.value); setErrName(false) }}
          style={inputStyle(errName)}
        />
      </div>

      <div style={{ textAlign: 'left', marginBottom: 16 }}>
        <label htmlFor="qr-phone" style={labelStyle}>{c.s2phone}</label>
        <div style={{ display: 'flex', alignItems: 'stretch' }}>
          <span style={{ display: 'grid', placeItems: 'center', padding: '0 14px', fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14, color: 'var(--navy-500)', background: 'var(--cream-2)', border: `1.5px solid ${errPhone ? '#dc2626' : 'rgba(10,22,40,0.14)'}`, borderRight: 'none', borderRadius: '12px 0 0 12px' }}>+91</span>
          <input
            id="qr-phone" value={phone} inputMode="numeric" maxLength={10} placeholder={c.s2phonePh}
            onChange={(e) => { setPhone(e.target.value.replace(/\D/g, '').slice(0, 10)); setErrPhone(false) }}
            onKeyDown={(e) => { if (e.key === 'Enter') submit() }}
            style={{ ...inputStyle(errPhone), borderRadius: '0 12px 12px 0' }}
          />
        </div>
      </div>

      <button className="btn-primary" onClick={submit} style={{ width: '100%', justifyContent: 'center' }}>
        <span className="dot" />
        {c.s2btn}
      </button>
      <button onClick={() => dispatch({ type: 'BACK' })} style={backLinkStyle}>← {c.back}</button>
    </div>
  )
}

const labelStyle: React.CSSProperties = { display: 'block', fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: 13, color: 'var(--ink)', marginBottom: 7 }
const inputStyle = (err: boolean): React.CSSProperties => ({
  width: '100%', padding: '14px 16px', borderRadius: 12, border: `1.5px solid ${err ? '#dc2626' : 'rgba(10,22,40,0.14)'}`,
  background: '#fff', fontFamily: 'var(--font-body)', fontSize: 15, color: 'var(--ink)', outline: 'none',
})
const backLinkStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 14, background: 'none', border: 'none', cursor: 'pointer',
  color: 'var(--navy-500)', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.06em', textTransform: 'uppercase',
}
