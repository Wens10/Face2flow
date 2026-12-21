import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  obtenirArticle,
  obtenirArticlesLies,
  obtenirSlugsArticles,
  obtenirTalent,
} from '@/lib/donnees';
import { SITE } from '@/content/donnees-site';
import { texteBrut } from '@/lib/utils';
import RenduArticle from '@/components/articles/RenduArticle';
import ContenuRiche from '@/components/articles/ContenuRiche';
import CarteArticle from '@/components/ui/CarteArticle';
import { EmplacementAdSense } from '@/components/shell/AdSense';

export const revalidate = 60;
/** Un slug inconnu au build (article publié depuis l'admin) est rendu à la demande. */
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await obtenirSlugsArticles();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await obtenirArticle(slug);

  if (!article) {
    return { title: 'Article introuvable' };
  }

  const titre = article.meta_titre || article.titre;
  const description =
    article.meta_description ||
    article.extrait ||
    texteBrut(article.contenu, 160);

  return {
    title: titre,
    description,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      type: 'article',
      title: titre,
      description,
      url: `/articles/${article.slug}`,
      publishedTime: article.publie_le ?? undefined,
      tags: article.tags,
      images: article.couverture
        ? [{ url: article.couverture, alt: article.couverture_alt || titre }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: titre,
      description,
      images: article.couverture ? [article.couverture] : undefined,
    },
  };
}

export default async function PageArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await obtenirArticle(slug);

  if (!article) notFound();

  const [talent, lies] = await Promise.all([
    obtenirTalent(article.talent_id),
    obtenirArticlesLies(slug, 3),
  ]);

  // JSON-LD Article, en plus du JSON-LD Organization du layout racine
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.titre,
    description: article.extrait || texteBrut(article.contenu, 200),
    image: article.couverture ? `${SITE.url}${article.couverture}` : undefined,
    datePublished: article.publie_le ?? undefined,
    dateModified: article.publie_le ?? undefined,
    articleSection: article.categorie,
    keywords: article.tags.join(', '),
    inLanguage: 'fr-FR',
    mainEntityOfPage: `${SITE.url}/articles/${article.slug}`,
    author: { '@type': 'Organization', name: SITE.nom, url: SITE.url },
    publisher: {
      '@type': 'Organization',
      name: SITE.nom,
      url: SITE.url,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE.url}/images/logo-f2f-removebg-preview.webp`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <RenduArticle
        article={article}
        talent={talent}
        corps={<ContenuRiche html={article.contenu} />}
      />

      {/* Pub + retour + articles liés */}
      <section className="border-t border-f2f-yellow/15 bg-f2f-black py-16">
        <div className="conteneur-f2f">
          <EmplacementAdSense className="mb-16" />

          <div className="flex flex-wrap items-center justify-between gap-5">
            <Link href="/articles" className="btn-f2f-contour" data-magnetique>
              ← Tous les articles
            </Link>
            <Link href="/collaborer" className="btn-f2f" data-magnetique>
              Collaborer avec Face2Flow
            </Link>
          </div>

          {lies.length > 0 && (
            <div className="mt-16">
              <h2 className="titre-massif mb-9 text-4xl lg:text-5xl">
                À lire aussi
              </h2>
              <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {lies.map((autre) => (
                  <li key={autre.id}>
                    <CarteArticle article={autre} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
