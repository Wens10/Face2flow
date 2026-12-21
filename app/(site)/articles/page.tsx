import type { Metadata } from 'next';
import { obtenirArticles, obtenirCategoriesArticles } from '@/lib/donnees';
import EnTetePage from '@/components/ui/EnTetePage';
import ListeArticles from '@/components/articles/ListeArticles';
import { EmplacementAdSense } from '@/components/shell/AdSense';

export const metadata: Metadata = {
  title: 'Articles & interviews',
  description:
    'Découvrez nos reportages, interviews et analyses sur la culture urbaine contemporaine : musique, mode, photographie, personnalités publiques et business.',
  alternates: { canonical: '/articles' },
  openGraph: {
    title: 'Articles & interviews — Face2Flow',
    description:
      'Reportages, interviews et analyses sur la culture urbaine contemporaine.',
    url: '/articles',
  },
};

export const revalidate = 60;

export default async function PageArticles() {
  const [articles, categories] = await Promise.all([
    obtenirArticles(),
    obtenirCategoriesArticles(),
  ]);

  return (
    <>
      <EnTetePage
        surtitre="Le média"
        titre="Articles & interviews"
        accroche="Découvrez nos reportages, interviews et analyses sur la culture urbaine contemporaine."
      />

      <section className="border-t border-f2f-yellow/15 bg-f2f-ink pb-24 pt-12">
        <ListeArticles articles={articles} categories={categories} />

        <div className="conteneur-f2f mt-16">
          <EmplacementAdSense />
        </div>
      </section>
    </>
  );
}
