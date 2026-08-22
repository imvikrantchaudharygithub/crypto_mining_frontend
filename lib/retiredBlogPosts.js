// Blog posts retired in favour of the richer /learn guide covering the same
// query. Each pair competed against itself in search and both ranked poorly.
//
// Single source of truth, deliberately CommonJS so it can be shared by
// next.config.js (which issues the 301s) and app/sitemap.ts (which must NOT
// list a URL that redirects). Keeping one list means the two can't drift.

/** @type {{ from: string, to: string }[]} */
const RETIRED_BLOG_POSTS = [
  {
    from: '/blog/asic-electricity-cost-in-india-state-by-state',
    to: '/learn/asic-miner-electricity-cost-india-by-state',
  },
  {
    from: '/blog/antminer-s21-vs-s19-which-should-you-buy',
    to: '/learn/antminer-s19-vs-s21-vs-s21-pro',
  },
  {
    from: '/blog/is-bitcoin-mining-still-profitable-in-india-in-2026',
    to: '/learn/is-bitcoin-mining-profitable-in-india-2026',
  },
]

/** Slugs only, for filtering the blog list coming back from the API. */
const RETIRED_BLOG_SLUGS = RETIRED_BLOG_POSTS.map((r) => r.from.replace('/blog/', ''))

module.exports = { RETIRED_BLOG_POSTS, RETIRED_BLOG_SLUGS }
