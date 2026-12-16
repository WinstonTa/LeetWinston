import { createHmac, timingSafeEqual } from 'node:crypto';

const same = (a: string, b: string) => {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * Whether a revalidation request knows the secret: either `Authorization: Bearer <secret>` (a
 * script or GitHub Action), or a GitHub webhook's signature of the body made with it.
 */
export function isAuthorized(headers: Headers, body: string, secret: string): boolean {
  const bearer = headers.get('authorization');
  if (bearer) return same(bearer, `Bearer ${secret}`);
  const signature = headers.get('x-hub-signature-256');
  if (signature) return same(signature, `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`);
  return false;
}
