import { describe, expect, it } from 'vitest';
import { siteUrl } from '../src/lib/site';

describe('siteUrl', () => {
  it('prefers SITE_URL, without a trailing slash', () => {
    expect(siteUrl({ SITE_URL: 'https://example.com/', VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' })).toBe('https://example.com');
  });
  it("falls back to the host's production address, then localhost", () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app' })).toBe('https://x.vercel.app');
    expect(siteUrl({ SITE_URL: ' ' })).toBe('http://localhost:3000');
  });
});
