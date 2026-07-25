'use client'

import { Suspense, useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Navbar from '@/components/Navbar'
import InnerHero from '@/components/InnerHero'
import FooterCTA from '@/components/FooterCTA'
import { trackLookup } from '@/lib/analytics'

type TrackedRequest = {
  referenceId: string
  status: string
  createdAt: string
  device: { shipmentType: string | null; minerModel: string | null; partType: string | null }
  verifiedAt: string | null
  rejectReason: string | null
  shipping: { courierName: string | null; awb: string | null; trackingUrl: string | null; pickupScheduledAt: string | null }
}

type Step = { label: string; desc: string; time: string; state: 'done' | 'active' | 'pending' | 'bad' }

const fmt = (iso: string | null): string => {
  if (!iso) return ''
  const d = new Date(iso)
  return isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
}

const PART_LABELS: Record<string, string> = { hashboard: 'Hashboard(s)', 'control-board': 'Control Board', psu: 'Power Supply' }

function buildSteps(r: TrackedRequest): Step[] {
  const submitted: Step = { label: 'Submitted', desc: 'Request received. Our team will verify and call you.', time: fmt(r.createdAt), state: 'done' }
  if (r.status === 'rejected') {
    return [
      submitted,
      { label: 'Rejected', desc: r.rejectReason ?? 'Our team could not verify this request.', time: fmt(r.verifiedAt), state: 'bad' },
    ]
  }
  const order = ['submitted', 'verified', 'pickup-scheduled', 'in-transit', 'received', 'closed']
  const reached = order.indexOf(r.status)
  const mk = (idx: number, label: string, desc: string, time: string): Step => ({
    label, desc, time,
    state: reached > idx ? 'done' : reached === idx ? 'active' : 'pending',
  })
  return [
    { ...submitted, state: reached === 0 ? 'active' : 'done' },
    mk(1, 'Verified', 'Details confirmed — pickup will be scheduled at discounted rates.', fmt(r.verifiedAt)),
    mk(2, 'Pickup scheduled', r.shipping.courierName ? `${r.shipping.courierName}${r.shipping.awb ? ` · AWB ${r.shipping.awb}` : ''}` : 'Courier and AWB will appear here.', fmt(r.shipping.pickupScheduledAt)),
    mk(3, 'In transit', 'Your package is on its way to our workshop.', ''),
    mk(4, 'Received at workshop', 'Diagnosis begins once your hardware arrives.', ''),
  ]
}

function TrackRepairInner() {
  const searchParams = useSearchParams()
  const [refInput, setRefInput] = useState(searchParams.get('ref') ?? '')
  const [request, setRequest] = useState<TrackedRequest | null>(null)
  const [error, setError] = useState('')
  const [searching, setSearching] = useState(false)

  const lookup = useCallback(async (ref: string) => {
    const clean = ref.trim().toUpperCase()
    if (!clean) return
    let lookupResult: 'found' | 'not_found' | 'error' = 'error'
    setSearching(true)
    setError('')
    setRequest(null)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/track-repair/${encodeURIComponent(clean)}`, { cache: 'no-store' as RequestCache })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { lookupResult = 'not_found'; throw new Error(data?.message || 'No repair request found for that reference ID') }
      lookupResult = 'found'
      setRequest(data.request)
    } catch (err) {
      // lookupResult is already 'not_found' if the throw above set it; any other
      // failure (network error, JSON parse) keeps the initial 'error' value.
      setError(err instanceof Error ? err.message : 'Lookup failed. Please try again.')
    } finally {
      setSearching(false)
      trackLookup({ lookupType: 'repair', result: lookupResult })
    }
  }, [])

  useEffect(() => {
    const ref = searchParams.get('ref')
    if (ref) lookup(ref)
  }, [searchParams, lookup])

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '15px 18px', borderRadius: 12, outline: 'none',
    border: '1px solid rgba(10,22,40,0.12)', background: 'var(--cream)',
    fontFamily: 'var(--font-mono)', fontSize: 14, letterSpacing: '0.05em', color: 'var(--ink)',
  }

  const dotFor = (s: Step['state']): React.CSSProperties => ({
    done: { background: 'var(--navy-900)', border: '2px solid var(--navy-900)' },
    active: { background: 'var(--mint-400)', border: '2px solid var(--mint-400)' },
    pending: { background: 'var(--cream)', border: '2px solid rgba(10,22,40,0.15)' },
    bad: { background: '#C62828', border: '2px solid #C62828' },
  }[s])

  return (
    <main>
      <Navbar />
      <InnerHero
        tagNum="08"
        tagLabel="repair status"
        headline="Where's my"
        italicWord="hardware?"
        mono="enter your rpr reference id · status updates as our team processes it"
        bgVariant="cream"
      />
      <section style={{ padding: 'clamp(60px,8vw,100px) clamp(24px,5vw,80px)', background: 'var(--cream-2)' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <form
            onSubmit={(e) => { e.preventDefault(); lookup(refInput) }}
            style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}
          >
            <input
              placeholder="RPR-00042"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              style={{ ...inputStyle, flex: 1, minWidth: 200 }}
              aria-label="Reference ID"
            />
            <button type="submit" className="btn-primary" disabled={searching} style={{ fontSize: 12, opacity: searching ? 0.7 : 1 }}>
              <span className="dot" /> {searching ? 'Searching…' : 'Track'}
            </button>
          </form>

          {error && (
            <div style={{ background: 'var(--cream)', border: '1px solid rgba(10,22,40,0.1)', borderRadius: 'var(--radius-lg)', padding: 32, textAlign: 'center' }}>
              <p style={{ fontSize: 15, marginBottom: 6 }}>🔍 {error}</p>
              <p className="mono" style={{ fontSize: 10, color: 'var(--navy-300)' }}>
                Check the ID on your confirmation screen — it looks like RPR-00042
              </p>
            </div>
          )}

          {request && (
            <div style={{ background: 'var(--cream)', border: '1px solid rgba(10,22,40,0.08)', borderRadius: 'var(--radius-lg)', padding: 'clamp(24px,4vw,40px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
                <div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 16 }}>{request.referenceId}</span>
                  <span style={{ fontSize: 13, color: 'var(--navy-500)' }}>
                    {' '}· {request.device.minerModel ?? '—'}
                    {request.device.partType ? ` · ${PART_LABELS[request.device.partType] ?? request.device.partType}` : ''}
                  </span>
                </div>
                <span className="mono" style={{
                  fontSize: 10, padding: '5px 14px', borderRadius: 999,
                  background: request.status === 'verified' ? 'var(--mint-100)' : request.status === 'rejected' ? '#FDECEA' : 'var(--cream-2)',
                  color: request.status === 'verified' ? '#3E7A18' : request.status === 'rejected' ? '#C62828' : 'var(--navy-500)',
                  border: '1px solid rgba(10,22,40,0.08)',
                }}>{request.status.replace('-', ' ')}</span>
              </div>

              <div style={{ position: 'relative', paddingLeft: 32 }}>
                <div style={{ position: 'absolute', left: 11, top: 12, bottom: 12, width: 2, background: 'rgba(10,22,40,0.1)', borderRadius: 1 }} />
                {buildSteps(request).map((step, i, arr) => (
                  <div key={step.label} style={{ position: 'relative', paddingBottom: i < arr.length - 1 ? 28 : 0 }}>
                    <div style={{
                      position: 'absolute', left: -32, top: 4, width: 22, height: 22, borderRadius: '50%',
                      display: 'grid', placeItems: 'center', zIndex: 1, ...dotFor(step.state),
                    }}>
                      {step.state === 'done' && (
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                          <path d="M2 5.5L4 7.5L8 3" stroke="var(--mint-400)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                      {step.state === 'bad' && <span style={{ color: '#fff', fontSize: 11, fontWeight: 700 }}>✕</span>}
                      {step.state === 'active' && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--navy-900)' }} />}
                    </div>
                    <div style={{
                      background: step.state === 'active' ? 'var(--navy-900)' : step.state === 'bad' ? '#FDECEA' : step.state === 'done' ? 'var(--cream)' : 'rgba(10,22,40,0.04)',
                      border: step.state === 'active' ? '1px solid var(--navy-900)' : step.state === 'bad' ? '1px solid #F5C6C0' : '1px solid rgba(10,22,40,0.1)',
                      borderRadius: 'var(--radius)', padding: '15px 20px',
                      color: step.state === 'active' ? 'var(--cream)' : 'var(--ink)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: step.desc ? 5 : 0 }}>
                        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 14 }}>{step.label}</span>
                        <span className="mono" style={{ fontSize: 10, color: step.state === 'active' ? 'var(--mint-300)' : 'var(--navy-500)' }}>{step.time || '—'}</span>
                      </div>
                      {step.desc && (
                        <p style={{ fontSize: 12.5, lineHeight: 1.6, color: step.state === 'active' ? 'rgba(251,251,243,0.85)' : step.state === 'bad' ? '#C62828' : 'var(--navy-700)' }}>
                          {step.desc}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <p className="mono" style={{ fontSize: 9.5, color: 'var(--navy-300)', marginTop: 22, textAlign: 'center' }}>
                courier name · awb · live tracking link appear here once your pickup is scheduled
              </p>
            </div>
          )}

          {!request && !error && (
            <p className="mono" style={{ fontSize: 10, color: 'var(--navy-300)', textAlign: 'center' }}>
              Your reference ID was shown after submitting — it also lives in “your recent requests” on the send-repair page.
            </p>
          )}
        </div>
      </section>
      <FooterCTA />
    </main>
  )
}

export default function TrackRepairPage() {
  return (
    <Suspense fallback={null}>
      <TrackRepairInner />
    </Suspense>
  )
}
