import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/siteUrl';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();

  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/community`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/events`, changeFrequency: 'monthly', priority: 0.5 },
  ];
}
