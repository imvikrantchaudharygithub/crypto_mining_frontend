import { describe, it, expect } from 'vitest'
import { GUIDES } from './guides'
import { GUIDE_LINKS } from './guideLinks'

// GUIDE_LINKS is a hand-maintained mirror of GUIDES that client bundles can
// import cheaply. If a guide is added, removed or retitled, these must fail
// until GUIDE_LINKS is updated — otherwise the footer silently 404s or drops
// a guide, which is exactly how they got orphaned in the first place.

describe('GUIDE_LINKS mirrors GUIDES', () => {
  it('covers every guide, in the same order', () => {
    expect(GUIDE_LINKS.map((g) => g.slug)).toEqual(GUIDES.map((g) => g.slug))
  })

  it('uses the exact title of each guide', () => {
    for (const link of GUIDE_LINKS) {
      const guide = GUIDES.find((g) => g.slug === link.slug)
      expect(guide, `no guide for slug "${link.slug}"`).toBeDefined()
      expect(link.title).toBe(guide!.title)
    }
  })
})
