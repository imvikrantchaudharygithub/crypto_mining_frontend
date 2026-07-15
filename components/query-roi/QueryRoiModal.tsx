'use client'

import { useQueryRoi } from './QueryRoiProvider'

// TEMPORARY minimal shell — replaced by the full stepped modal in Task 5.
export default function QueryRoiModal() {
  const { isOpen, close } = useQueryRoi()
  if (!isOpen) return null

  return (
    <div
      onClick={close}
      role="presentation"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'rgba(10,22,40,0.70)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{
          width: '100%',
          maxWidth: 560,
          background: 'var(--cream)',
          borderRadius: 'var(--radius-lg)',
          padding: 28,
          boxShadow: '0 24px 60px -20px rgba(0,0,0,0.55)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <strong style={{ fontFamily: 'var(--font-display)' }}>Crypto Mining · Query Tool</strong>
          <button onClick={close} aria-label="Close" style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 20 }}>
            ✕
          </button>
        </div>
        <p style={{ marginTop: 16, color: 'var(--navy-500)' }}>Wizard steps go here.</p>
      </div>
    </div>
  )
}
