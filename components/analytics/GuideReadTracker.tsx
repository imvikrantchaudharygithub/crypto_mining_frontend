'use client'

import { useEffect, useRef } from 'react'
import { trackGuideRead } from '@/lib/analytics'

export default function GuideReadTracker({
  slug,
  category,
}: {
  slug: string
  category: 'blog' | 'learn'
}) {
  const sent = useRef(false)
  useEffect(() => {
    if (sent.current) return
    sent.current = true
    trackGuideRead({ slug, category })
  }, [slug, category])
  return null
}
