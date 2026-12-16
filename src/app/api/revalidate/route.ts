import { revalidateTag } from 'next/cache';
import { INDEX_TAG } from '@/lib/index-data';
import { isAuthorized } from '@/lib/revalidate-auth';

/** Marks everything read from the submissions repository as stale. */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return Response.json({ error: 'REVALIDATE_SECRET is not set.' }, { status: 503 });
  if (!isAuthorized(request.headers, await request.text(), secret)) {
    return Response.json({ error: 'Not authorized.' }, { status: 401 });
  }
  // 'max' keeps serving the last good page while the new one is built, so a failed
  // refresh (GitHub down, bad index) never takes the site with it.
  revalidateTag(INDEX_TAG, 'max');
  return Response.json({ revalidated: true });
}
