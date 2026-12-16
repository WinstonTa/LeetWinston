import { plural } from '@/lib/format';
import { getSite } from '@/lib/index-data';
import { OG_SIZE, ogCard } from '@/lib/og';
import { SITE } from '@/lib/site';

export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default async function Image() {
  const { summary } = await getSite();
  return ogCard(SITE.tagline, `${plural(summary.solved, 'problem')} solved`);
}
