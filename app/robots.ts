import type { MetadataRoute } from 'next';
import { SITE } from '@/content/donnees-site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // L'espace d'administration n'a rien à faire dans un index
        disallow: ['/admin', '/admin/'],
      },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
