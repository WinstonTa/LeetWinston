import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { LeetcodeIndex } from '@/contract/types';
import { validateIndex } from '@/contract/validate';

export const INDEX_PATH = 'leetcode-index.json';

/** Where the index comes from. With no repository, development falls back to a fixture. */
export interface SourceConfig {
  /** "owner/repo" holding leetcode-index.json. */
  repo?: string;
  branch?: string;
  /** Needed only if the repository is private. Never sent anywhere but api.github.com. */
  token?: string;
  /** Allow the bundled fixture when no repository is set (development only). */
  allowFixture: boolean;
}

export class IndexLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IndexLoadError';
  }
}

export function configFromEnv(env: Record<string, string | undefined>): SourceConfig {
  return {
    repo: env.LEETCODE_INDEX_REPO?.trim() || undefined,
    branch: env.LEETCODE_INDEX_BRANCH?.trim() || undefined,
    token: env.GITHUB_TOKEN?.trim() || undefined,
    // Development, or an explicit opt-in (CI previews). Never the default in production.
    allowFixture: env.NODE_ENV !== 'production' || env.LEETWINSTON_ALLOW_FIXTURE === '1',
  };
}

/** Parses and validates index text. Throws rather than ever returning data the site cannot trust. */
export function parseIndex(text: string, source: string): LeetcodeIndex {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new IndexLoadError(`${source} is not valid JSON.`);
  }
  const result = validateIndex(data);
  if (!result.ok) {
    throw new IndexLoadError(`${source} does not match the contract: ${result.errors.slice(0, 5).join('; ')}`);
  }
  return result.index;
}

export interface LoadDeps {
  fetch: typeof fetch;
  readFixture(): Promise<string>;
}

export const defaultDeps: LoadDeps = {
  fetch: (input, init) => fetch(input, init),
  // LEETWINSTON_FIXTURE swaps in other sample data; the browser tests use it to include missed attempts.
  readFixture: () =>
    readFile(/*turbopackIgnore: true*/ process.env.LEETWINSTON_FIXTURE || path.join(process.cwd(), 'fixtures', 'large.index.json'), 'utf8'),
};

const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

async function request(url: string, accept: string, config: SourceConfig, deps: LoadDeps): Promise<Response> {
  try {
    return await deps.fetch(url, {
      headers: {
        Accept: accept,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(config.token ? { Authorization: `Bearer ${config.token}` } : {}),
      },
    });
  } catch (error) {
    throw new IndexLoadError(`Could not reach GitHub: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function httpError(status: number, what: string): IndexLoadError {
  if (status === 401 || status === 403 || status === 429) {
    return new IndexLoadError(`GitHub refused access to ${what} (${status}). Check GITHUB_TOKEN; without one, GitHub also limits requests per hour.`);
  }
  return new IndexLoadError(`GitHub returned ${status} for ${what}.`);
}

/** Fetches leetcode-index.json from the repository (or the fixture in development) and validates it. */
export async function loadIndex(config: SourceConfig, deps: LoadDeps = defaultDeps): Promise<LeetcodeIndex> {
  if (!config.repo) {
    if (config.allowFixture) return parseIndex(await deps.readFixture(), 'fixtures/large.index.json');
    throw new IndexLoadError('LEETCODE_INDEX_REPO is not set. Set it to "owner/repo", the repository LeetResume writes to.');
  }
  if (!REPO_RE.test(config.repo)) throw new IndexLoadError(`LEETCODE_INDEX_REPO "${config.repo}" is not in owner/repo form.`);

  const ref = config.branch ? `?ref=${encodeURIComponent(config.branch)}` : '';
  const url = `https://api.github.com/repos/${config.repo}/contents/${INDEX_PATH}${ref}`;
  const res = await request(url, 'application/vnd.github.raw+json', config, deps);
  if (res.status === 404) {
    throw new IndexLoadError(`${config.repo} has no ${INDEX_PATH} (or the token cannot see the repository).`);
  }
  if (!res.ok) throw httpError(res.status, config.repo);
  return parseIndex(await res.text(), `${config.repo}/${INDEX_PATH}`);
}

/**
 * The commit the branch points at now. Reading every file at this one commit keeps the index and
 * the code from the same snapshot, and keeps raw.githubusercontent.com's cache from serving old files.
 * Undefined in fixture mode, or for a malformed name (loadIndex reports that).
 */
export async function resolveRef(config: SourceConfig, deps: LoadDeps = defaultDeps): Promise<string | undefined> {
  if (!config.repo || !REPO_RE.test(config.repo)) return undefined;
  const url = `https://api.github.com/repos/${config.repo}/commits/${encodeURIComponent(config.branch ?? 'HEAD')}`;
  const res = await request(url, 'application/vnd.github.sha', config, deps);
  if (!res.ok) throw httpError(res.status, config.repo);
  return (await res.text()).trim();
}

/**
 * Raw text of a solution file, or null if the repository has no such file (or in fixture mode).
 * Any other failure throws: a page published without its code is a broken page.
 */
export async function loadSolutionSource(config: SourceConfig, filePath: string, deps: LoadDeps = defaultDeps): Promise<string | null> {
  if (!config.repo || !REPO_RE.test(config.repo)) return null;
  // Paths come from the validated index (problems/<dir>/<file>, or .../attempts/<file>); refuse anything that could escape.
  if (!/^problems\/[^/]+\/(attempts\/)?[^/]+$/.test(filePath) || filePath.includes('..')) return null;
  const file = filePath.split('/').map(encodeURIComponent).join('/');
  const ref = config.branch ? encodeURIComponent(config.branch) : undefined;
  // Without a token the API allows 60 requests an hour, fewer than one per solution. The raw host
  // has no such quota, but it cannot read a private repository, so a token goes through the API.
  const url = config.token
    ? `https://api.github.com/repos/${config.repo}/contents/${file}${ref ? `?ref=${ref}` : ''}`
    : `https://raw.githubusercontent.com/${config.repo}/${ref ?? 'HEAD'}/${file}`;
  const res = await request(url, 'application/vnd.github.raw+json', config, deps);
  if (res.status === 404) return null;
  if (!res.ok) throw httpError(res.status, `${config.repo}/${filePath}`);
  return res.text();
}
