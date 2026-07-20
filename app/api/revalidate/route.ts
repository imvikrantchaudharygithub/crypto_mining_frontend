import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'

// On-demand ISR revalidation, called by the backend after product/stock
// mutations so admin changes appear immediately instead of waiting out the
// `revalidate: 600` window. Protected by a shared secret.
//
// POST /api/revalidate
//   headers: x-revalidate-secret: <REVALIDATE_SECRET>
//   body:    { "paths": ["/shop", "/shop/<slug>"] }

const ALLOWED_PREFIXES = ['/', '/shop', '/blog']

export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret || req.headers.get('x-revalidate-secret') !== secret) {
    return NextResponse.json({ revalidated: false, message: 'Invalid secret' }, { status: 401 })
  }

  let paths: string[] = []
  try {
    const body = await req.json()
    if (Array.isArray(body?.paths)) paths = body.paths.filter((p: unknown) => typeof p === 'string')
  } catch {
    return NextResponse.json({ revalidated: false, message: 'Invalid JSON body' }, { status: 400 })
  }

  const revalidated: string[] = []
  for (const path of paths) {
    if (!path.startsWith('/') || !ALLOWED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`))) continue
    revalidatePath(path)
    revalidated.push(path)
  }

  // Product detail pages are a dynamic route whose fetch cache is shared per
  // URL — refresh the whole pattern so stale/deleted slugs don't linger.
  if (paths.some((p) => p.startsWith('/shop/'))) {
    revalidatePath('/shop/[slug]', 'page')
    revalidated.push('/shop/[slug]')
  }

  return NextResponse.json({ revalidated: true, paths: revalidated, now: Date.now() })
}
