import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { IndexLoadError, configFromEnv, loadIndex, loadSolutionSource, parseIndex, resolveRef, type LoadDeps } from '../src/lib/load-index';

const read = (name: string) => readFileSync(path.resolve(__dirname, '..', 'fixtures', name), 'utf8');
const good = read('minimal.index.json');

const deps = (respond: () => Promise<Response> | Response): LoadDeps & { fetch: ReturnType<typeof vi.fn> } => ({
  fetch: vi.fn(async () => respond()),
  readFixture: async () => good,
});

describe('parseIndex', () => {
  it('accepts a valid index', () => {
    expect(parseIndex(good, 'x').version).toBe(1);
  });
  it('rejects text that is not JSON', () => {
    expect(() => parseIndex('{nope', 'x')).toThrow(IndexLoadError);
  });
  it.each(['bad-difficulty.json', 'wrong-date.json', 'orphan-activity.json', 'unknown-version.json'])('rejects invalid fixture %s', (name) => {
    expect(() => parseIndex(read(`invalid/${name}`), 'x')).toThrow(/does not match the contract/);
  });
});

describe('configFromEnv', () => {
  it('reads the repository settings and allows the fixture outside production', () => {
    expect(configFromEnv({ LEETCODE_INDEX_REPO: ' me/leetcode ', GITHUB_TOKEN: 't', NODE_ENV: 'development' })).toEqual({
      repo: 'me/leetcode',
      branch: undefined,
      token: 't',
      allowFixture: true,
    });
  });
  it('never allows the fixture in production by default', () => {
    expect(configFromEnv({ NODE_ENV: 'production' }).allowFixture).toBe(false);
  });
  it('allows the fixture in production only with the explicit opt-in', () => {
    expect(configFromEnv({ NODE_ENV: 'production', LEETWINSTON_ALLOW_FIXTURE: '1' }).allowFixture).toBe(true);
    expect(configFromEnv({ NODE_ENV: 'production', LEETWINSTON_ALLOW_FIXTURE: 'true' }).allowFixture).toBe(false);
  });
});

describe('loadIndex', () => {
  const cfg = { repo: 'me/leetcode', allowFixture: false };

  it('fetches from the GitHub contents API with the token', async () => {
    const d = deps(() => new Response(good));
    const index = await loadIndex({ ...cfg, token: 'secret', branch: 'data' }, d);
    expect(index.version).toBe(1);
    const [url, init] = d.fetch.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.github.com/repos/me/leetcode/contents/leetcode-index.json?ref=data');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer secret');
  });

  it('sends no Authorization header without a token', async () => {
    const d = deps(() => new Response(good));
    await loadIndex(cfg, d);
    expect((d.fetch.mock.calls[0]![1] as RequestInit).headers).not.toHaveProperty('Authorization');
  });

  it.each([
    [404, /no leetcode-index\.json/],
    [401, /refused access/],
    [403, /refused access/],
    [500, /returned 500/],
  ])('explains HTTP %i', async (status, message) => {
    await expect(loadIndex(cfg, deps(() => new Response('', { status })))).rejects.toThrow(message);
  });

  it('fails when GitHub returns an invalid index, rather than showing it', async () => {
    await expect(loadIndex(cfg, deps(() => new Response(read('invalid/wrong-date.json'))))).rejects.toThrow(/does not match the contract/);
  });

  it('reports a network failure', async () => {
    const d: LoadDeps = { fetch: async () => Promise.reject(new Error('offline')), readFixture: async () => good };
    await expect(loadIndex(cfg, d)).rejects.toThrow(/Could not reach GitHub: offline/);
  });

  it('rejects a malformed repository name', async () => {
    await expect(loadIndex({ repo: 'not a repo', allowFixture: false }, deps(() => new Response(good)))).rejects.toThrow(/owner\/repo/);
  });

  it('uses the fixture only when allowed and no repository is set', async () => {
    expect((await loadIndex({ allowFixture: true }, deps(() => new Response('')))).version).toBe(1);
    await expect(loadIndex({ allowFixture: false }, deps(() => new Response('')))).rejects.toThrow(/LEETCODE_INDEX_REPO is not set/);
  });
});

describe('loadSolutionSource', () => {
  const cfg = { repo: 'me/leetcode', allowFixture: false };
  it('fetches a solution file as raw text', async () => {
    const d = deps(() => new Response('print(1)'));
    expect(await loadSolutionSource(cfg, 'problems/0001-two-sum/solution.py', d)).toBe('print(1)');
    expect(d.fetch.mock.calls[0]![0]).toBe('https://raw.githubusercontent.com/me/leetcode/HEAD/problems/0001-two-sum/solution.py');
  });
  it('goes through the API with a token, so private repositories work', async () => {
    const d = deps(() => new Response('print(1)'));
    await loadSolutionSource({ ...cfg, token: 'secret', branch: 'abc123' }, 'problems/a/b.py', d);
    expect(d.fetch.mock.calls[0]![0]).toBe('https://api.github.com/repos/me/leetcode/contents/problems/a/b.py?ref=abc123');
  });
  it('returns null for a missing file or fixture mode', async () => {
    expect(await loadSolutionSource(cfg, 'problems/a/b.py', deps(() => new Response('', { status: 404 })))).toBeNull();
    expect(await loadSolutionSource({ allowFixture: true }, 'problems/a/b.py', deps(() => new Response('x')))).toBeNull();
  });
  it.each([403, 429, 500])('fails on HTTP %i rather than publishing a page without its code', async (status) => {
    await expect(loadSolutionSource(cfg, 'problems/a/b.py', deps(() => new Response('', { status })))).rejects.toThrow(IndexLoadError);
  });
  it('fails when GitHub cannot be reached', async () => {
    const d: LoadDeps = { fetch: async () => Promise.reject(new Error('offline')), readFixture: async () => '' };
    await expect(loadSolutionSource(cfg, 'problems/a/b.py', d)).rejects.toThrow(/offline/);
  });
  it('refuses paths outside problems/<dir>/<file>', async () => {
    const d = deps(() => new Response('secret'));
    const attempt = deps(() => new Response('old'));
    expect(await loadSolutionSource(cfg, 'problems/a/attempts/1.py', attempt)).toBe('old');
    for (const bad of ['problems/a/attempts/../b.py', '../../etc/passwd', 'README.md', 'problems/../x/y', 'problems/a/b/c.py', '/problems/a/b.py']) {
      expect(await loadSolutionSource(cfg, bad, d)).toBeNull();
    }
    expect(d.fetch).not.toHaveBeenCalled();
  });
});

describe('resolveRef', () => {
  const cfg = { repo: 'me/leetcode', allowFixture: false };
  it('resolves the branch, or the default branch, to a commit', async () => {
    const d = deps(() => new Response('abc123\n'));
    expect(await resolveRef(cfg, d)).toBe('abc123');
    expect(await resolveRef({ ...cfg, branch: 'data' }, d)).toBe('abc123');
    expect(d.fetch.mock.calls.map((c) => c[0])).toEqual([
      'https://api.github.com/repos/me/leetcode/commits/HEAD',
      'https://api.github.com/repos/me/leetcode/commits/data',
    ]);
  });
  it('asks nothing in fixture mode', async () => {
    const d = deps(() => new Response(''));
    expect(await resolveRef({ allowFixture: true }, d)).toBeUndefined();
    expect(d.fetch).not.toHaveBeenCalled();
  });
  it('explains a rate limit', async () => {
    await expect(resolveRef(cfg, deps(() => new Response('', { status: 403 })))).rejects.toThrow(/limits requests/);
  });
});
