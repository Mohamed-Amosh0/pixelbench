export const SITE = {
  name: 'PixelBench',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://pixelbench-54o.pages.dev').replace(/\/$/, ''),
  tagline: 'Free image tools that run in your browser',
  email: 'microapps.support+pixelbench@gmail.com',
  locale: 'en_US',
  twitter: '@pixelbench',
  ogImage: '/og-image.png',
  lastUpdated: '2026-12-31',
} as const;

export const SAMPLE_PHOTO_URL =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=85';

export function absoluteUrl(path = '/') {
  if (path === '/' || path === '') return SITE.url + '/';
  return SITE.url + (path.startsWith('/') ? path : '/' + path);
}
