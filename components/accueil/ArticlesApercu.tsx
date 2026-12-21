import Link from 'next/link';
import type { Article } from '@/lib/types';
import CarteArticle from '@/components/ui/CarteArticle';

/** Les derniers articles publiés, sur la page d'accueil. */
export default function ArticlesApercu({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;

  return (
    <section
      id="articles"
      className="relative scroll-mt-24 border-t border-f2f-yellow/15 bg-f2f-ink py-20 sm:py-28"
    >
      <div className="pointer-events-none absolute inset-0 bg-concrete" />

      <div className="conteneur-f2f relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="surtitre mb-4 text-[10px] sm:text-xs">
              Reportages & interviews
            </p>
            <h2 className="titre-massif text-[12vw] leading-[0.84] sm:text-6xl lg:text-7xl">
              Derniers articles
            </h2>
          </div>

          <Link href="/articles" className="btn-f2f-contour" data-magnetique>
            Tous les articles
          </Link>
        </div>

        <ul className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {articles.slice(0, 3).map((article, index) => (
            <li key={article.id}>
              <CarteArticle article={article} priorite={index === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
