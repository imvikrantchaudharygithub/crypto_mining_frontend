/** @type {import('next').NextConfig} */

// 301 (permanent) so Google transfers ranking signals to the surviving guide
// instead of treating each pair as two competing live pages.
// /blog itself stays live — this retires three duplicates, not the section.
const { RETIRED_BLOG_POSTS } = require('./lib/retiredBlogPosts')

const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },

  async redirects() {
    return [
      // www served a full 200 copy of the site. The canonical tag already
      // pointed at the apex, but every www URL still cost crawl budget this
      // domain cannot spare. Send them to the apex for real.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.cryptominingindia.com' }],
        destination: 'https://cryptominingindia.com/:path*',
        permanent: true,
      },
      ...RETIRED_BLOG_POSTS.map(({ from, to }) => ({
        source: from,
        destination: to,
        permanent: true,
      })),
    ]
  },
}

module.exports = nextConfig
