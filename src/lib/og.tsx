import { ImageResponse } from 'next/og';
import { SITE } from './site';

export const OG_SIZE = { width: 1200, height: 630 };

/** The share card, in the site's light palette. `footer` sits beside the name. */
export function ogCard(headline: string, footer: string) {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: 80, background: '#f3f8fa', color: '#082032' }}>
        <div style={{ display: 'flex', fontSize: headline.length > 100 ? 56 : 72, lineHeight: 1.15 }}>{headline.length > 200 ? `${headline.slice(0, 197)}...` : headline}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 32, color: '#40586a', borderTop: '4px solid #b83c07', paddingTop: 32 }}>
          <div style={{ display: 'flex' }}>{SITE.name}</div>
          <div style={{ display: 'flex' }}>{footer}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
