const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

// Default read window for cached GETs. Admin edits don't wait this out — the
// backend calls POST /api/revalidate after a mutation to purge the path.
const DEFAULT_REVALIDATE = 600;

// A `cache: 'no-store'` on a fetch inside a Server Component opts that whole
// route out of static rendering, which is how every page ended up sending
// `Cache-Control: private, no-cache, no-store`. GETs are cached and revalidated
// instead; anything that mutates stays uncached.
export async function fetchApi<T>(path: string, init?: RequestInit): Promise<T> {
  const isMutation = Boolean(init?.method) && init!.method!.toUpperCase() !== 'GET';

  const cachePolicy: RequestInit = isMutation
    ? { cache: 'no-store' }
    : { next: { revalidate: DEFAULT_REVALIDATE } };

  const res = await fetch(`${BASE}${path}`, {
    ...cachePolicy,
    ...init,
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}
