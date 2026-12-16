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
  readFixture: () => readFile(path.join(process.cwd(), 'fixtures', 'large.index.json'), 'utf8'),
};

const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

/** Fetches leetcode-index.json from the repository (or the fixture in development) and validates it. */
export async function loadIndex(config: SourceConfig, deps: LoadDeps = defaultDeps): Promise<LeetcodeIndex> {
  if (!config.repo) {
    if (config.allowFixture) return parseIndex(await deps.readFixture(), 'fixtures/large.index.json');
    throw new IndexLoadError('LEETCODE_INDEX_REPO is not set. Set it to "owner/repo", the repository LeetResume writes to.');
  }
  if (!REPO_RE.test(config.repo)) throw new IndexLoadError(`LEETCODE_INDEX_REPO "${config.repo}" is not in owner/repo form.`);

  const ref = config.branch ? `?ref=${encodeURIComponent(config.branch)}` : '';
  const url = `https://api.github.com/repos/${config.repo}/contents/${INDEX_PATH}${ref}`;
  let res: Response;
  try {
    res = await deps.fetch(url, {
      headers: {
        Accept: 'application/vnd.github.raw+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(config.token ? { Authorization: `Bearer ${config.token}` } : {}),
      },
    });
  } catch (error) {
    throw new IndexLoadError(`Could not reach GitHub: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (res.status === 404) {
    throw new IndexLoadError(`${config.repo} has no ${INDEX_PATH} (or the token cannot see the repository).`);
  }
  if (res.status === 401 || res.status === 403) throw new IndexLoadError(`GitHub refused access to ${config.repo} (${res.status}). Check GITHUB_TOKEN.`);
  if (!res.ok) throw new IndexLoadError(`GitHub returned ${res.status} for ${config.repo}.`);
  return parseIndex(await res.text(), `${config.repo}/${INDEX_PATH}`);
}

/** Raw text of a solution file in the repository, or null if it is not there (or in fixture mode). */
export async function loadSolutionSource(config: SourceConfig, filePath: string, deps: LoadDeps = defaultDeps): Promise<string | null> {
  if (!config.repo || !REPO_RE.test(config.repo)) return null;
  // Paths come from the validated index (problems/<dir>/<file>); refuse anything that could escape.
  if (!/^problems\/[^/]+\/[^/]+$/.test(filePath) || filePath.includes('..')) return null;
  const ref = config.branch ? `?ref=${encodeURIComponent(config.branch)}` : '';
  const url = `https://api.github.com/repos/${config.repo}/contents/${filePath.split('/').map(encodeURIComponent).join('/')}${ref}`;
  try {
    const res = await deps.fetch(url, {
      headers: {
        Accept: 'application/vnd.github.raw+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(config.token ? { Authorization: `Bearer ${config.token}` } : {}),
      },
    });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}
