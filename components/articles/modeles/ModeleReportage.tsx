import Image from 'next/image';
import type { Article } from '@/lib/types';
import { formaterDate, idYoutube, tempsDeLecture } from '@/lib/utils';

/**
 * Modèle « Reportage photo » : couverture plein écran, mise en page magazine
 * (grande colonne de texte décalée, filets jaunes), et galerie en pleine
 * largeur reprenant les images présentes dans le contenu.
 */
export default function ModeleReportage({
  article,
  corps,
}: {
  article: Article;
  /** Corps de l'article déjà rendu (nettoyé côté serveur, ou aperçu admin). */
  corps: React.ReactNode;
}) {
  const youtube = idYoutube(article.video_url);

  return (
    <article>
      {/* Couverture plein écran */}
      <header className="relative h-[82svh] overflow-hidden bg-f2f-black">
        {article.couverture && (
          <Image
            src={article.couverture}
            alt={article.couverture_alt || article.titre}
            fill
            sizes="100vw"
            priority
            placeholder={article.couverture_blur ? 'blur' : 'empty'}
            blurDataURL={article.couverture_blur ?? undefined}
            className="object-cover"
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/55"
        />
        <div aria-hidden="true" className="lignes-scan opacity-25" />

        <div className="conteneur-f2f relative flex h-full flex-col justify-end pb-16">
          <span className="mb-5 w-fit bg-f2f-yellow px-4 py-1.5 font-condensed text-xs uppercase tracking-[0.25em] text-f2f-black">
            Reportage — {article.categorie}
          </span>

          <h1 className="titre-massif max-w-5xl text-[6.5vw] leading-[0.96] sm:text-[2.5rem] lg:text-[3.6rem]">
            {article.titre}
          </h1>

          <p className="mt-6 font-condensed text-sm uppercase tracking-[0.3em] text-f2f-grey">
            {formaterDate(article.publie_le)}
            <span className="mx-3 text-f2f-yellow">•</span>
            {tempsDeLecture(article.contenu)} min de lecture
          </p>
        </div>
      </header>

      {/* Chapô en pleine largeur */}
      {article.extrait && (
        <div className="border-y border-f2f-yellow/20 bg-f2f-black py-14">
          <div className="conteneur-f2f">
            <p className="mx-auto max-w-4xl text-center font-condensed text-2xl uppercase leading-snug tracking-wide text-f2f-yellow sm:text-3xl lg:text-4xl">
              {article.extrait}
            </p>
          </div>
        </div>
      )}

      {/* Corps, en mise en page magazine */}
      <div className="bg-f2f-black py-16 sm:py-20">
        <div className="conteneur-f2f">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,160px)_minmax(0,1fr)] lg:gap-14">
            {/* Colonne de repères, façon magazine */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="border-t-2 border-f2f-yellow pt-4">
                <p className="font-condensed text-xs uppercase tracking-[0.3em] text-f2f-grey">
                  Catégorie
                </p>
                <p className="mt-1 font-condensed text-lg uppercase text-f2f-white">
                  {article.categorie}
                </p>
              </div>

              {article.tags.length > 0 && (
                <div className="mt-8 border-t-2 border-f2f-yellow/40 pt-4">
                  <p className="font-condensed text-xs uppercase tracking-[0.3em] text-f2f-grey">
                    Mots-clés
                  </p>
                  <ul className="mt-2 space-y-1">
                    {article.tags.map((tag) => (
                      <li key={tag} className="text-sm text-f2f-mist">
                        #{tag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>

            <div className="max-w-3xl">
              {youtube && (
                <div className="mb-12 aspect-video w-full border border-f2f-yellow/25">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtube}?rel=0`}
                    title={article.titre}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              )}

              {corps}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
