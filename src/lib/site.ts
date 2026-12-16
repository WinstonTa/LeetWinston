/** Who the site is about. Edit the words and links here. */
export const SITE = {
  brand: 'LeetWinston',
  name: 'Winston Ta',
  tagline: "LeetWinston: Winston's technical exploration into the beauty of code and data structures, working down the complex iceberg of technical depth and excellence",
  description: 'The LeetCode problems Winston Ta has solved, with the thought process and methodology behind each solution.',
  /**
   * The extension the landing page describes. Set `url` to its Chrome Web Store page or its
   * published source once there is something to install; until then the page says so.
   */
  extension: { name: 'LeetResume', url: '' },
  /** Shown in the header, in this order. Add LinkedIn or the extension's store page here. */
  links: [{ label: 'GitHub', href: 'https://github.com/WinstonTa' }],
};

/** The public address, for absolute URLs in share cards and the sitemap. */
export function siteUrl(env: Record<string, string | undefined> = process.env): string {
  const set = env.SITE_URL?.trim() || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  return (set || 'http://localhost:3000').replace(/\/+$/, '');
}
