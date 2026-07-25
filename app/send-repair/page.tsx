'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import InnerHero from '@/components/InnerHero'
import FooterCTA from '@/components/FooterCTA'
import {
  MINER_MODELS, PART_TYPES, PACKAGE_DEFAULTS,
  emptyRepairForm, validateRepairForm, buildRepairPayload,
  appendRecentRef, readRecentRefs,
  type RepairFormState, type ShipmentType,
} from '@/lib/repairRequest'
import { trackGenerateLead, trackFormStart } from '@/lib/analytics'

type RecentEntry = { referenceId: string; status: string; minerModel: string | null }

const STATUS_LABELS: Record<string, string> = {
  submitted: 'Submitted', verified: 'Verified', rejected: 'Rejected',
  'pickup-scheduled': 'Pickup scheduled', 'in-transit': 'In transit',
  received: 'Received', closed: 'Closed',
}

const HOW_IT_WORKS = [
  { num: '1', title: 'Submit a pickup request', desc: 'Two minutes. Address, machine details, package size — no account needed.' },
  { num: '2', title: 'We verify & call you', desc: 'Our team confirms the fault and your details on the same business day.' },
  { num: '3', title: 'Pickup gets scheduled', desc: 'Courier collects from your door at discounted corporate rates; label is shared with you.' },
]

export default function SendRepairPage() {
  const [form, setForm] = useState<RepairFormState>(emptyRepairForm())
  const [errors, setErrors] = useState<Partial<Record<keyof RepairFormState, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [referenceId, setReferenceId] = useState('')
  const [copied, setCopied] = useState(false)
  const [recent, setRecent] = useState<RecentEntry[]>([])
  const repairFormStarted = useRef(false)

  const field = (key: keyof RepairFormState) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm(f => ({ ...f, [key]: e.target.value })),
  })

  const setShipmentType = (t: ShipmentType) =>
    setForm(f => ({ ...f, shipmentType: t, ...PACKAGE_DEFAULTS[t] }))

  // Recent requests: read refs from this device, hydrate statuses from the track endpoint
  useEffect(() => {
    const refs = readRecentRefs(window.localStorage)
    if (refs.length === 0) return
    Promise.all(
      refs.map(ref =>
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/track-repair/${ref}`, { cache: 'no-store' as RequestCache })
          .then(r => (r.ok ? r.json() : null))
          .then(d => (d?.request ? { referenceId: d.request.referenceId, status: d.request.status, minerModel: d.request.device?.minerModel ?? null } : null))
          .catch(() => null)
      )
    ).then(list => setRecent(list.filter((x): x is RecentEntry => x !== null)))
  }, [referenceId])

  const revealRef = useRef<HTMLElement>(null)
  useEffect(() => {
    const els = revealRef.current?.querySelectorAll('.reveal')
    if (!els) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target) } }),
      { threshold: 0, rootMargin: '0px 0px 9999px 0px' }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [referenceId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError('')
    const v = validateRepairForm(form)
    setErrors(v)
    if (Object.keys(v).length > 0) return
    setSubmitting(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/create-repair-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildRepairPayload(form)),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.message || `status ${res.status}`)
      trackGenerateLead({ leadType: 'repair_request', method: 'form' })
      if (data.referenceId) {
        appendRecentRef(window.localStorage, data.referenceId)
        setReferenceId(data.referenceId)
        window.scrollTo({ top: 0 })
      }
    } catch (err) {
      console.error('send-repair submit failed', err)
      setSubmitError(err instanceof Error ? err.message : 'Could not submit your request. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const copyRef = async () => {
    try { await navigator.clipboard.writeText(referenceId); setCopied(true); setTimeout(() => setCopied(false), 1600) } catch { /* older browsers */ }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '13px 16px',
    borderRadius: 10, outline: 'none',
    border: '1px solid rgba(10,22,40,0.12)',
    background: 'var(--cream)',
    fontFamily: 'var(--font-body)', fontSize: 14, color: 'var(--ink)',
    transition: 'border-color 0.2s',
  }
  const labelStyle: React.CSSProperties = {
    display: 'block', fontFamily: 'var(--font-mono)', fontSize: 10,
    letterSpacing: '0.1em', textTransform: 'uppercase',
    color: 'var(--navy-500)', marginBottom: 6,
  }
  const errStyle: React.CSSProperties = { fontSize: 11, color: '#C62828', marginTop: 5 }
  const legendStyle: React.CSSProperties = {
    fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--mint-500)', letterSpacing: '0.12em',
    textTransform: 'uppercase',
  }

  const err = (k: keyof RepairFormState) => errors[k] ? <p style={errStyle}>{errors[k]}</p> : null

  return (
    <main>
      <Navbar />
      <InnerHero
        tagNum="07"
        tagLabel="reverse logistics"
        headline="Ship it broken."
        italicWord="Get it fixed."
        mono="no account needed · verified pickups · discounted corporate courier rates"
        bgVariant="mint"
      />

      <section ref={revealRef} style={{ padding: 'clamp(60px,8vw,100px) clamp(24px,5vw,80px)', background: 'var(--cream-2)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 40, alignItems: 'start' }}>

            {/* ── Left rail: how it works + packing notice ── */}
            <div className="reveal" style={{
              background: 'var(--navy-900)', borderRadius: 'var(--radius-lg)',
              padding: 'clamp(28px,4vw,48px)', color: 'var(--cream)',
              position: 'sticky', top: 100,
            }}>
              <div className="section-tag" style={{ marginBottom: 28, color: 'var(--mint-300)' }}>how it works</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(28px,4vw,40px)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.1, marginBottom: 32 }}>
                Doorstep pickup,<br /><em style={{ fontStyle: 'italic', color: 'var(--mint-400)' }}>handled for you.</em>
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {HOW_IT_WORKS.map(({ num, title, desc }) => (
                  <div key={num} style={{ display: 'flex', gap: 14 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: 10, background: 'rgba(168,224,99,0.15)',
                      display: 'grid', placeItems: 'center', flexShrink: 0,
                      fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14, color: 'var(--mint-400)',
                    }}>{num}</div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{title}</div>
                      <p style={{ fontSize: 12.5, color: 'rgba(251,251,243,0.5)', lineHeight: 1.6 }}>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 32, padding: '16px 18px', borderRadius: 'var(--radius)', background: 'rgba(251,251,243,0.06)', border: '1px solid rgba(251,251,243,0.1)' }}>
                <div className="mono" style={{ fontSize: 10, color: '#F3C46B', marginBottom: 10 }}>⚠ critical packaging notice</div>
                <p style={{ fontSize: 12, lineHeight: 1.65, color: 'rgba(251,251,243,0.72)', marginBottom: 8 }}>
                  Pack tightly with generous bubble wrap in a sturdy box. We accept no liability for transit damage caused by insufficient packaging.
                </p>
                <p style={{ fontSize: 12, lineHeight: 1.65, color: 'rgba(251,251,243,0.5)', fontStyle: 'italic' }}>
                  Dabba mazboot rakhein, bubble wrap achhe se lagayen — courier executive package scan karke collect karega.
                </p>
              </div>
            </div>

            {/* ── Right: form or success ── */}
            <div className="reveal" style={{ transitionDelay: '120ms' }}>
              {referenceId ? (
                <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-lg)', padding: 'clamp(28px,4vw,48px)', border: '1px solid var(--mint-200)' }}>
                  <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <div style={{ fontSize: 48, marginBottom: 16 }}>✅</div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Request received!</h3>
                    <p style={{ color: 'var(--navy-500)', lineHeight: 1.65 }}>Keep your reference ID — you&apos;ll need it to track this request.</p>
                  </div>
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
                    background: 'var(--cream-2)', border: '1px dashed rgba(10,22,40,0.2)', borderRadius: 'var(--radius)',
                    padding: '16px 20px', marginBottom: 24, flexWrap: 'wrap',
                  }}>
                    <div>
                      <span className="mono" style={{ fontSize: 9.5, color: 'var(--navy-300)', display: 'block' }}>reference id</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'clamp(20px,3vw,26px)', fontWeight: 700, letterSpacing: '0.04em' }}>{referenceId}</span>
                    </div>
                    <button type="button" onClick={copyRef} className="btn-ghost" style={{ padding: '10px 18px', fontSize: 11 }}>
                      {copied ? '✓ Copied' : '⧉ Copy'}
                    </button>
                  </div>
                  <div style={{ display: 'grid', gap: 10, marginBottom: 24 }}>
                    {[
                      ['NEXT 01', 'We verify', 'Our team reviews your request and calls you on the same business day.'],
                      ['NEXT 02', 'Pickup scheduled', 'After verification we book the courier at discounted corporate rates.'],
                      ['NEXT 03', 'Label shared', 'You get the shipping label and pickup date — stick it on the box.'],
                    ].map(([tag, title, desc]) => (
                      <div key={tag} style={{ background: 'var(--cream-2)', borderRadius: 'var(--radius)', padding: '14px 18px' }}>
                        <span className="mono" style={{ fontSize: 9.5, color: 'var(--mint-500)', display: 'block', marginBottom: 4 }}>{tag}</span>
                        <b style={{ fontSize: 13.5, display: 'block', marginBottom: 2 }}>{title}</b>
                        <p style={{ fontSize: 12, color: 'var(--navy-500)', lineHeight: 1.55 }}>{desc}</p>
                      </div>
                    ))}
                  </div>
                  <div style={{
                    background: '#FFF8E7', border: '1px solid #F3E3B5', borderRadius: 'var(--radius)',
                    padding: '14px 18px', marginBottom: 24,
                  }}>
                    <div className="mono" style={{ fontSize: 9.5, color: '#9A7B2D', marginBottom: 6 }}>⚠ while you wait — pack it right</div>
                    <p style={{ fontSize: 12.5, lineHeight: 1.6, color: 'var(--navy-700)', marginBottom: 6 }}>
                      Wrap each board in bubble wrap, fill empty space, tape the box firmly. Improper packaging voids transit protection.
                    </p>
                    <p style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--navy-500)', fontStyle: 'italic' }}>
                      Label baad mein milega — abhi bas packing strong rakhein.
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <Link href={`/track-repair?ref=${referenceId}`} className="btn-primary" style={{ fontSize: 11 }}>
                      <span className="dot" /> Track this request
                    </Link>
                    <button type="button" className="btn-ghost" style={{ fontSize: 11 }}
                      onClick={() => { setForm(emptyRepairForm()); setErrors({}); setReferenceId('') }}>
                      Submit another
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate
                  onFocusCapture={() => {
                    if (repairFormStarted.current) return
                    repairFormStarted.current = true
                    trackFormStart('repair_request')
                  }}
                  style={{
                  background: 'var(--cream)', borderRadius: 'var(--radius-lg)',
                  padding: 'clamp(28px,4vw,48px)', border: '1px solid rgba(10,22,40,0.08)',
                  display: 'flex', flexDirection: 'column', gap: 22,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                    <div style={legendStyle}>{'// repair pickup request'}</div>
                    <Link href="/track-repair" className="btn-ghost" style={{ padding: '8px 16px', fontSize: 10, gap: 7 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--mint-500)', display: 'inline-block' }} />
                      Track a request
                    </Link>
                  </div>

                  {/* 01 · contact */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <label>
                      <span style={labelStyle}>Full name *</span>
                      <input placeholder="Your name" style={inputStyle} {...field('name')} />
                      {err('name')}
                    </label>
                    <label>
                      <span style={labelStyle}>Phone (10-digit) *</span>
                      <input inputMode="numeric" placeholder="98XXXXXXXX" style={inputStyle} {...field('phone')} />
                      {err('phone')}
                    </label>
                  </div>
                  <label>
                    <span style={labelStyle}>Email (optional)</span>
                    <input type="email" placeholder="you@example.com" style={inputStyle} {...field('email')} />
                    {err('email')}
                  </label>

                  {/* 02 · pickup address */}
                  <label>
                    <span style={labelStyle}>Address line 1 *</span>
                    <input placeholder="House / plot, street" style={inputStyle} {...field('line1')} />
                    {err('line1')}
                  </label>
                  <label>
                    <span style={labelStyle}>Address line 2</span>
                    <input placeholder="Apartment, floor, landmark…" style={inputStyle} {...field('line2')} />
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <label>
                      <span style={labelStyle}>City *</span>
                      <input placeholder="City" style={inputStyle} {...field('city')} />
                      {err('city')}
                    </label>
                    <label>
                      <span style={labelStyle}>State *</span>
                      <input placeholder="State" style={inputStyle} {...field('state')} />
                      {err('state')}
                    </label>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <label>
                      <span style={labelStyle}>Pincode (6-digit) *</span>
                      <input inputMode="numeric" placeholder="110001" style={inputStyle} {...field('pincode')} />
                      {err('pincode')}
                    </label>
                    <label>
                      <span style={labelStyle}>Country</span>
                      <input value="India" disabled style={{ ...inputStyle, opacity: 0.65 }} />
                    </label>
                  </div>

                  {/* 03 · what are you sending */}
                  <div>
                    <span style={labelStyle}>What are you sending? *</span>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                      {([
                        ['parts', '🔩', 'Parts / Board', '2 kg · 10×10×10'],
                        ['whole-machine', '🖥️', 'Whole Machine', '15 kg · 40×30×20'],
                      ] as [ShipmentType, string, string, string][]).map(([t, emoji, title, defs]) => (
                        <button key={t} type="button" onClick={() => setShipmentType(t)} style={{
                          border: form.shipmentType === t ? '1.5px solid var(--mint-500)' : '1.5px solid rgba(10,22,40,0.12)',
                          boxShadow: form.shipmentType === t ? '0 0 0 1px var(--mint-500)' : 'none',
                          background: form.shipmentType === t ? 'var(--mint-50)' : 'var(--cream)',
                          borderRadius: 'var(--radius)', padding: '16px 12px', cursor: 'pointer', textAlign: 'center',
                          transition: 'border-color 0.15s, background 0.15s',
                        }}>
                          <span style={{ fontSize: 20, display: 'block', marginBottom: 6 }}>{emoji}</span>
                          <b style={{ fontSize: 13.5, display: 'block', color: 'var(--ink)' }}>{title}</b>
                          <span className="mono" style={{ fontSize: 9.5, color: 'var(--navy-300)' }}>defaults · {defs}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 04 · device */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <label>
                      <span style={labelStyle}>Miner model *</span>
                      <select style={{ ...inputStyle, cursor: 'pointer' }} {...field('minerModel')}>
                        {MINER_MODELS.map(m => <option key={m}>{m}</option>)}
                      </select>
                      {err('minerModel')}
                    </label>
                    {form.shipmentType === 'parts' ? (
                      <label>
                        <span style={labelStyle}>Part type *</span>
                        <select style={{ ...inputStyle, cursor: 'pointer' }} {...field('partType')}>
                          {PART_TYPES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                        </select>
                        {err('partType')}
                      </label>
                    ) : (
                      <label>
                        <span style={labelStyle}>Serial number</span>
                        <input placeholder="e.g. XPBS19-8842…" style={inputStyle} {...field('serialNumber')} />
                      </label>
                    )}
                  </div>
                  <label>
                    <span style={labelStyle}>Issue description *</span>
                    <textarea rows={4} placeholder="e.g. 0 hashrate, missing chips, board burned…" style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} {...field('issue')} />
                    {err('issue')}
                  </label>

                  {/* 05 · package */}
                  <div>
                    <span style={labelStyle}>Package size &amp; weight *</span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                      {([['weightKg', 'kg'], ['lengthCm', 'L cm'], ['breadthCm', 'B cm'], ['heightCm', 'H cm']] as [keyof RepairFormState, string][]).map(([k, unit]) => (
                        <label key={k}>
                          <span className="mono" style={{ fontSize: 9, color: 'var(--navy-300)', display: 'block', marginBottom: 4 }}>{unit}</span>
                          <input inputMode="decimal" style={inputStyle} {...field(k)} />
                        </label>
                      ))}
                    </div>
                    {(errors.weightKg || errors.lengthCm || errors.breadthCm || errors.heightCm) && (
                      <p style={errStyle}>{errors.weightKg || errors.lengthCm || errors.breadthCm || errors.heightCm}</p>
                    )}
                    <p className="mono" style={{ fontSize: 9.5, color: 'var(--navy-300)', marginTop: 8 }}>
                      Packages over 5 kg ship via surface cargo.
                    </p>
                  </div>

                  {/* honeypot — hidden from humans, bots fill it */}
                  <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true"
                    style={{ position: 'absolute', left: -9999, width: 1, height: 1, opacity: 0 }} {...field('website')} />

                  {submitError && (
                    <p style={{ background: '#FDECEA', border: '1px solid #F5C6C0', borderRadius: 10, padding: '12px 16px', fontSize: 13, color: '#C62828' }}>
                      {submitError}
                    </p>
                  )}

                  <button type="submit" disabled={submitting} className="btn-primary" style={{ justifyContent: 'center', fontSize: 12, opacity: submitting ? 0.7 : 1 }}>
                    <span className="dot" /> {submitting ? 'Submitting…' : 'Request Pickup'}
                  </button>
                  <p className="mono" style={{ fontSize: 9.5, color: 'var(--navy-300)', textAlign: 'center' }}>
                    Discounted corporate shipping rates applied after verification
                  </p>
                </form>
              )}
            </div>
          </div>

          {/* ── recent requests (this device) ── */}
          {recent.length > 0 && (
            <div className="reveal" style={{
              marginTop: 40, background: 'var(--cream)', borderRadius: 'var(--radius-lg)',
              padding: 'clamp(24px,3vw,36px)', border: '1px solid rgba(10,22,40,0.08)',
            }}>
              <div className="section-tag" style={{ marginBottom: 8 }}>your recent requests</div>
              <p className="mono" style={{ fontSize: 9.5, color: 'var(--navy-300)', marginBottom: 16 }}>
                Saved on this device only — no account needed.
              </p>
              <div>
                {recent.map((r) => (
                  <div key={r.referenceId} style={{
                    display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
                    padding: '13px 4px', borderTop: '1px solid rgba(10,22,40,0.07)',
                  }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700 }}>{r.referenceId}</span>
                    <span style={{ fontSize: 13, color: 'var(--navy-500)', flex: 1 }}>{r.minerModel ?? '—'}</span>
                    <span className="mono" style={{
                      fontSize: 9.5, padding: '4px 12px', borderRadius: 999,
                      background: r.status === 'verified' ? 'var(--mint-100)' : r.status === 'rejected' ? '#FDECEA' : 'var(--cream-2)',
                      color: r.status === 'verified' ? '#3E7A18' : r.status === 'rejected' ? '#C62828' : 'var(--navy-500)',
                      border: '1px solid rgba(10,22,40,0.08)',
                    }}>{STATUS_LABELS[r.status] ?? r.status}</span>
                    <Link href={`/track-repair?ref=${r.referenceId}`} className="mono" style={{ fontSize: 10.5, color: 'var(--navy-700)' }}>
                      Track →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <FooterCTA />
    </main>
  )
}
