import type { MetadataRoute } from 'next';
import { SITE } from '@/content/donnees-site';
import { obtenirArticles } from '@/lib/donnees';

export const revalidate = 3600;

/**
 * Sitemap généré par Next : les 4 pages principales, les pages légales et
 * tous les articles publiés (y compris ceux ajoutés depuis l'admin).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await obtenirArticles();
  const maintenant = new Date();

  const pages: MetadataRoute.Sitemap = [
    {
      url: `${SITE.url}/`,
      lastModified: maintenant,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE.url}/articles`,
      lastModified: maintenant,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE.url}/talents`,
      lastModified: maintenant,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE.url}/collaborer`,
      lastModified: maintenant,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE.url}/mentions-legales`,
      changeFrequency: 'yearly',
      priority: 0.2,
    },
    {
      url: `${SITE.url}/politique-de-confidentialite`,
      changeFrequency: 'yearly',
      priority: 0.2,
    },
  ];

  const pagesArticles: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${SITE.url}/articles/${article.slug}`,
    lastModified: article.publie_le ? new Date(article.publie_le) : maintenant,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [...pages, ...pagesArticles];
}
