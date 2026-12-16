import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { isAuthorized } from '../src/lib/revalidate-auth';

const sign = (body: string, secret: string) => `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
const ask = (headers: Record<string, string>, body = '{}') => isAuthorized(new Headers(headers), body, 'test-secret');

describe('isAuthorized', () => {
  it('accepts the bearer secret', () => {
    expect(ask({ authorization: 'Bearer test-secret' })).toBe(true);
  });
  it('accepts a GitHub signature of this body', () => {
    expect(ask({ 'x-hub-signature-256': sign('{"a":1}', 'test-secret') }, '{"a":1}')).toBe(true);
  });
  it.each([
    ['nothing', {}],
    ['a wrong secret', { authorization: 'Bearer nope' }],
    ['a bare secret', { authorization: 'test-secret' }],
    ['a signature of another body', { 'x-hub-signature-256': sign('other', 'test-secret') }],
    ['a signature with another secret', { 'x-hub-signature-256': sign('{}', 'nope') }],
  ] as [string, Record<string, string>][])('refuses %s', (_, headers) => {
    expect(ask(headers)).toBe(false);
  });
});
