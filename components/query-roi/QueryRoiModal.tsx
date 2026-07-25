'use client'

import { Fragment, useEffect, useReducer, useRef } from 'react'
import { useQueryRoi } from './QueryRoiProvider'
import { funnelReducer, initialFunnelState, progressIndex, type FunnelState, type Action } from './funnelState'
import { getCopy } from '@/lib/roiFunnelCopy'
import LanguageStep from './steps/LanguageStep'
import RateStep from './steps/RateStep'
import CheapPowerStep from './steps/CheapPowerStep'
import DetailsStep from './steps/DetailsStep'
import SuccessStep from './steps/SuccessStep'
import type { Dispatch } from 'react'
import { trackRoiOpen, trackRoiStep } from '@/lib/analytics'

const PROGRESS_LABELS = ['Rates', 'Details', 'List']
const ROI_STEP_ORDER = ['language', 'rate', 'cheapPower', 'details', 'success'] as const

export default function QueryRoiModal() {
  const { isOpen, close } = useQueryRoi()
  const [state, dispatch] = useReducer(funnelReducer, initialFunnelState)
  const cardRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)

  // Reset the wizard each time it opens.
  useEffect(() => {
    if (isOpen) dispatch({ type: 'RESET' })
  }, [isOpen])

  // Fire roi_open once per open.
  const roiOpenSent = useRef(false)
  useEffect(() => {
    if (!isOpen) { roiOpenSent.current = false; return }
    if (roiOpenSent.current) return
    roiOpenSent.current = true
    trackRoiOpen('modal')
  }, [isOpen])

  // Fire roi_step once per distinct step while open.
  const roiStepsSent = useRef<Set<string>>(new Set())
  // The modal instance persists across close/reopen, so on reopen `state.step`
  // is briefly the stale step from the previous session until the RESET effect
  // lands on 'language'. Skip that stale pre-reset render so we don't emit a
  // phantom step event for a step the user hasn't visited in this open.
  const roiStepAwaitingReset = useRef(true)
  useEffect(() => {
    if (!isOpen) {
      roiStepsSent.current = new Set()
      roiStepAwaitingReset.current = true
      return
    }
    if (roiStepAwaitingReset.current) {
      if (state.step !== ROI_STEP_ORDER[0]) return
      roiStepAwaitingReset.current = false
    }
    if (roiStepsSent.current.has(state.step)) return
    roiStepsSent.current.add(state.step)
    trackRoiStep({
      stepNumber: ROI_STEP_ORDER.indexOf(state.step as typeof ROI_STEP_ORDER[number]) + 1,
      stepName: state.step,
    })
  }, [isOpen, state.step])

  // Scroll the modal body back to the top whenever the step changes, so the
  // start of each step is visible even on short screens where the body scrolls.
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 })
  }, [state.step])

  // Focus management + Tab focus trap within the card.
  useEffect(() => {
    if (!isOpen) return
    const card = cardRef.current
    if (!card) return
    const focusFirst = () => {
      const els = card.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
      ;(els[0] ?? card).focus()
    }
    focusFirst()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const els = Array.from(
        card.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null)
      if (els.length === 0) return
      const first = els[0]
      const last = els[els.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    card.addEventListener('keydown', onKeyDown)
    return () => card.removeEventListener('keydown', onKeyDown)
  }, [isOpen, state.step])

  if (!isOpen) return null

  const c = getCopy(state.language)
  const showTopCopy = state.step !== 'success' && state.step !== 'cheapPower'
  const showProgress = state.step !== 'language'
  const active = progressIndex(state.step)

  return (
    <div onClick={close} role="presentation" style={backdropStyle}>
      <div
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-headline"
        tabIndex={-1}
        style={cardStyle}
      >
        {/* Header */}
        <div style={headStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span aria-hidden style={markStyle}>
              <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" stroke="var(--mint-400)" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="m8 12 3 3 5-6" stroke="var(--mint-500)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <b style={{ fontFamily: 'var(--font-display)', fontSize: 15, letterSpacing: '-0.01em' }}>Crypto Mining India</b>
          </div>
          <span style={chipStyle}>Query Tool</span>
          <button onClick={close} aria-label="Close" style={xStyle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {/* Body — scrollable region; header above stays pinned */}
        <div ref={bodyRef} style={bodyStyle}>
          {showTopCopy && (
            <div style={{ textAlign: 'center' }}>
              <span style={taglineStyle}>{c.tagline}</span>
              <h2 id="qr-headline" style={headlineStyle}>
                {c.h1}
                <br />
                <span style={{ color: 'var(--mint-500)' }}>{c.h2b}</span>
              </h2>
              <p style={subStyle}>{c.sub}</p>
            </div>
          )}

          {showProgress && (
            <div style={stepsWrapStyle}>
              {[1, 2, 3].map((n, i) => (
                <Fragment key={n}>
                  {i > 0 && <span style={barStyle} />}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7 }}>
                    <span style={dotStyle(n <= active)}>{n}</span>
                    <span style={dotLabelStyle(n <= active)}>{PROGRESS_LABELS[i]}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          )}

          {/* Step router */}
          <div style={{ marginTop: showProgress ? 6 : 20 }}>
            <StepRouter state={state} dispatch={dispatch} />
          </div>
        </div>
      </div>
    </div>
  )
}

function StepRouter({ state, dispatch }: { state: FunnelState; dispatch: Dispatch<Action> }) {
  switch (state.step) {
    case 'language':
      return <LanguageStep state={state} dispatch={dispatch} />
    case 'rate':
      return <RateStep state={state} dispatch={dispatch} />
    case 'cheapPower':
      return <CheapPowerStep state={state} dispatch={dispatch} />
    case 'details':
      return <DetailsStep state={state} dispatch={dispatch} />
    case 'success':
      return <SuccessStep state={state} dispatch={dispatch} />
    default:
      return null
  }
}

/* ---- styles (ported from the approved mockup) ---- */
// Flex centering + overflow-y auto lets the card scroll from the top when it is
// taller than the viewport, instead of being clipped (grid place-items:center
// clips the top of over-tall content). Card also caps its own height and scrolls
// its body internally so the header/close button stay reachable on short screens.
const backdropStyle: React.CSSProperties = {
  position: 'fixed', inset: 0, zIndex: 200,
  background: 'rgba(10,22,40,0.70)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 16, overflowY: 'auto',
}
const cardStyle: React.CSSProperties = {
  position: 'relative', width: '100%', maxWidth: 560, margin: 'auto', background: 'var(--cream)',
  borderRadius: 'var(--radius-lg)', boxShadow: '0 24px 60px -20px rgba(0,0,0,0.55)',
  overflow: 'hidden', color: 'var(--ink)', outline: 'none',
  display: 'flex', flexDirection: 'column', maxHeight: 'calc(100dvh - 32px)',
}
const headStyle: React.CSSProperties = {
  flexShrink: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
  padding: '18px 20px', borderBottom: '1px solid rgba(10,22,40,0.07)',
}
const bodyStyle: React.CSSProperties = {
  flex: 1, minHeight: 0, overflowY: 'auto', padding: 'clamp(22px,4vw,32px)',
}
const markStyle: React.CSSProperties = {
  width: 30, height: 30, borderRadius: 9, background: 'var(--navy-900)', display: 'grid', placeItems: 'center',
}
const chipStyle: React.CSSProperties = {
  fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase',
  color: 'var(--navy-500)', border: '1px solid rgba(10,22,40,0.14)', borderRadius: 999, padding: '5px 10px',
  marginLeft: 'auto', marginRight: 4, whiteSpace: 'nowrap',
}
const xStyle: React.CSSProperties = {
  border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--navy-500)',
  width: 34, height: 34, borderRadius: 999, display: 'grid', placeItems: 'center',
}
const taglineStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 7, fontFamily: 'var(--font-mono)', fontSize: 10.5,
  letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--mint-500)',
  background: 'rgba(143,203,72,0.12)', border: '1px solid rgba(143,203,72,0.3)', borderRadius: 999, padding: '6px 12px',
}
const headlineStyle: React.CSSProperties = {
  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(22px,3.4vw,28px)',
  letterSpacing: '-0.02em', lineHeight: 1.12, margin: '16px 0 6px',
}
const subStyle: React.CSSProperties = {
  color: 'var(--navy-500)', fontSize: 14, margin: '0 auto', maxWidth: '44ch',
}
const stepsWrapStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, margin: '26px 0 22px',
}
const barStyle: React.CSSProperties = { flex: 1, height: 2, maxWidth: 70, background: 'rgba(10,22,40,0.12)', borderRadius: 2 }
const dotStyle = (on: boolean): React.CSSProperties => ({
  width: 30, height: 30, borderRadius: 999, display: 'grid', placeItems: 'center',
  fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
  background: on ? 'var(--mint-500)' : 'var(--cream-2)', color: on ? 'var(--navy-900)' : 'var(--navy-300)',
  border: on ? '1px solid var(--mint-500)' : '1px solid rgba(10,22,40,0.12)',
  boxShadow: on ? '0 6px 16px -6px rgba(143,203,72,0.7)' : 'none', transition: 'all .25s',
})
const dotLabelStyle = (on: boolean): React.CSSProperties => ({
  fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase',
  color: on ? 'var(--ink)' : 'var(--navy-300)', transition: 'all .25s',
})
