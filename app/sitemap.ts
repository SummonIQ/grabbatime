import type { MetadataRoute } from 'next';
import { getCompetitorSlugs } from '@/lib/vs-competitors';

function getBaseUrl() {
  const host = process.env.NEXT_PUBLIC_HOST;

  if (host) {
    return host.replace(/\/$/, '');
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return 'http://localhost:10070';
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  const lastModified = new Date();
  const staticRoutes = [
    '/',
    '/about',
    '/api',
    '/changelog',
    '/cookies',
    '/features',
    '/help',
    '/pricing',
    '/privacy',
    '/status',
    '/terms',
  ];

  const vsRoutes = getCompetitorSlugs().map((slug) => `/vs/${slug}`);

  return [...staticRoutes, ...vsRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === '/' ? 'weekly' : 'monthly',
    priority:
      route === '/'
        ? 1
        : route === '/pricing' || route === '/features'
          ? 0.8
          : route.startsWith('/vs/')
            ? 0.75
            : 0.6,
  }));
}
