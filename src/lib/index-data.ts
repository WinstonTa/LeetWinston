import { cacheLife } from 'next/cache';
import type { LeetcodeIndex } from '@/contract/types';
import { configFromEnv, loadIndex } from './load-index';

/**
 * The validated index, cached for an hour and prerendered at build. A bad or unreachable
 * index throws, so a broken deploy never replaces a working one.
 */
export async function getIndex(): Promise<LeetcodeIndex> {
  'use cache';
  cacheLife('hours');
  return loadIndex(configFromEnv(process.env));
}
