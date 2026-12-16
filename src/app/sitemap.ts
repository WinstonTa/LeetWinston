import type { MetadataRoute } from 'next';
import { getSite } from '@/lib/index-data';
import { siteUrl } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const { rows } = await getSite();
  return [
    { url: `${base}/` },
    { url: `${base}/solutions` },
    ...rows.map((r) => ({ url: `${base}/problems/${r.slug}`, ...(r.lastDate ? { lastModified: r.lastDate } : {}) })),
  ];
}
