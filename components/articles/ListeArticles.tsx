'use client';

import { useMemo, useState } from 'react';
import type { Article } from '@/lib/types';
import CarteArticle from '@/components/ui/CarteArticle';
import { cn } from '@/lib/utils';

/**
 * Liste d'articles filtrable par catégorie, avec recherche plein texte
 * (titre, extrait, tags). Tout se passe côté client : la liste complète des
 * articles publiés est déjà rendue par le serveur, donc le filtrage est
 * instantané et reste indexable.
 */
export default function ListeArticles({
  articles,
  categories,
}: {
  articles: Article[];
  categories: string[];
}) {
  const [categorie, setCategorie] = useState<string>('toutes');
  const [recherche, setRecherche] = useState('');

  const filtres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();

    return articles.filter((article) => {
      const bonneCategorie =
        categorie === 'toutes' || article.categorie === categorie;
      if (!bonneCategorie) return false;
      if (!terme) return true;

      const corpus = [
        article.titre,
        article.extrait ?? '',
        article.categorie,
        ...article.tags,
      ]
        .join(' ')
        .toLowerCase();

      return corpus.includes(terme);
    });
  }, [articles, categorie, recherche]);

  return (
    <>
      <div className="conteneur-f2f">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          {/* Filtres par catégorie */}
          <nav
            className="flex flex-wrap gap-2"
            aria-label="Filtrer par catégorie"
          >
            {['toutes', ...categories].map((valeur) => (
              <button
                key={valeur}
                type="button"
                onClick={() => setCategorie(valeur)}
                aria-pressed={categorie === valeur}
                data-magnetique
                className={cn(
                  'border px-4 py-2 font-condensed text-sm uppercase tracking-[0.18em] transition-colors',
                  categorie === valeur
                    ? 'border-f2f-yellow bg-f2f-yellow text-f2f-black'
                    : 'border-f2f-yellow/30 text-f2f-mist hover:border-f2f-yellow/70 hover:text-f2f-yellow',
                )}
              >
                {valeur === 'toutes' ? 'Tous' : valeur}
              </button>
            ))}
          </nav>

          {/* Recherche */}
          <div className="relative w-full lg:w-80">
            <label htmlFor="recherche-articles" className="sr-only">
              Rechercher un article
            </label>
            <input
              id="recherche-articles"
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un article…"
              className="w-full border border-f2f-yellow/30 bg-f2f-coal px-4 py-3 text-sm text-f2f-white placeholder:text-f2f-grey/70 focus:border-f2f-yellow focus:outline-none"
            />
          </div>
        </div>

        <p
          className="mt-6 font-condensed text-sm uppercase tracking-[0.25em] text-f2f-grey"
          aria-live="polite"
        >
          {filtres.length} article{filtres.length > 1 ? 's' : ''}
        </p>
      </div>

      <div className="conteneur-f2f mt-8">
        {filtres.length === 0 ? (
          <p className="border border-f2f-yellow/20 bg-f2f-coal p-10 text-center text-f2f-grey">
            Aucun article ne correspond à cette recherche.
          </p>
        ) : (
          <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtres.map((article, index) => (
              <li key={article.id}>
                <CarteArticle article={article} priorite={index < 3} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
