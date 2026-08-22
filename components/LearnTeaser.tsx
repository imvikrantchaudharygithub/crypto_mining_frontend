import Link from 'next/link'
import { GUIDES } from '@/lib/guides'

// Deliberately a server component: it reads GUIDES, whose bodies are long, and
// rendering on the server keeps that prose out of the client bundle.
//
// It also avoids the `.reveal` class the other homepage sections use — that
// starts at opacity:0 and needs the IntersectionObserver in a client component
// to unhide it, so a server-rendered section using it would never appear.

const FEATURED = 3

export default function LearnTeaser() {
  const guides = GUIDES.slice(0, FEATURED)
  if (guides.length === 0) return null

  return (
    <section
      className="cs-mint"
      style={{ padding: 'clamp(80px,10vw,140px) clamp(24px,5vw,80px)' }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div className="section-tag" style={{ marginBottom: 20 }}>
          08 / guides
        </div>

        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(36px,6vw,72px)',
            fontWeight: 700,
            letterSpacing: '-0.04em',
            lineHeight: 1.02,
            marginBottom: 20,
            color: 'var(--ink)',
          }}
        >
          Know the numbers{' '}
          <em style={{ fontStyle: 'italic', color: 'var(--mint-500)' }}>before you buy.</em>
        </h2>

        <p
          style={{
            fontSize: 18,
            lineHeight: 1.6,
            color: 'var(--navy-700)',
            maxWidth: 620,
            marginBottom: 56,
          }}
        >
          Straight-talking guides on profitability, electricity cost, setup and warranty — written
          by the team that ships miners across India.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 20,
            marginBottom: 40,
          }}
        >
          {guides.map((g) => (
            <Link
              key={g.slug}
              href={`/learn/${g.slug}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                padding: 28,
                background: 'var(--cream)',
                border: '1px solid rgba(10,22,40,0.12)',
                borderRadius: 16,
                textDecoration: 'none',
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 20,
                  fontWeight: 600,
                  lineHeight: 1.25,
                  color: 'var(--ink)',
                  margin: 0,
                }}
              >
                {g.title}
              </h3>
              <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--navy-700)', margin: 0 }}>
                {g.description}
              </p>
            </Link>
          ))}
        </div>

        <Link
          href="/learn"
          className="mono"
          style={{
            fontSize: 12,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ink)',
            textDecoration: 'none',
            borderBottom: '1px solid rgba(10,22,40,0.3)',
            paddingBottom: 4,
          }}
        >
          All {GUIDES.length} guides →
        </Link>
      </div>
    </section>
  )
}
