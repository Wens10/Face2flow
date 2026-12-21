import Image from 'next/image';
import type { Article, Talent } from '@/lib/types';
import { formaterDate, idYoutube, tempsDeLecture } from '@/lib/utils';

/**
 * Modèle « Interview ».
 *
 * Grande photo de l'invité en ouverture, citations géantes, et dans le corps
 * de l'article les questions (h3) s'affichent en jaune, les réponses en blanc
 * — voir la règle `.modele-interview` dans globals.css.
 */
export default function ModeleInterview({
  article,
  talent,
  corps,
}: {
  article: Article;
  talent: Talent | null;
  /** Corps de l'article déjà rendu (nettoyé côté serveur, ou aperçu admin). */
  corps: React.ReactNode;
}) {
  const youtube = idYoutube(article.video_url);

  return (
    <article className="modele-interview">
      {/* Ouverture : grande photo de l'invité */}
      <header className="relative min-h-[70svh] overflow-hidden bg-f2f-black pt-24">
        {article.couverture && (
          <Image
            src={article.couverture}
            alt={article.couverture_alt || article.titre}
            fill
            sizes="100vw"
            priority
            placeholder={article.couverture_blur ? 'blur' : 'empty'}
            blurDataURL={article.couverture_blur ?? undefined}
            className="object-cover object-center"
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/40"
        />
        <div aria-hidden="true" className="lignes-scan opacity-30" />

        <div className="conteneur-f2f relative flex min-h-[70svh] flex-col justify-end pb-16">
          <span className="mb-5 w-fit bg-f2f-yellow px-4 py-1.5 font-condensed text-xs uppercase tracking-[0.25em] text-f2f-black">
            Interview — {article.categorie}
          </span>

          <h1 className="titre-massif max-w-5xl text-[11vw] leading-[0.86] sm:text-6xl lg:text-7xl">
            {article.titre}
          </h1>

          <p className="mt-6 font-condensed text-sm uppercase tracking-[0.3em] text-f2f-grey">
            {formaterDate(article.publie_le)}
            <span className="mx-3 text-f2f-yellow">•</span>
            {tempsDeLecture(article.contenu)} min de lecture
          </p>
        </div>
      </header>

      <div className="border-t border-f2f-yellow/15 bg-f2f-ink py-16 sm:py-20">
        <div className="conteneur-f2f grid gap-12 lg:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:gap-16">
          {/* Fiche de l'invité */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="surface-beton p-6">
              {talent?.photo && (
                <div className="relative mb-5 aspect-square w-full overflow-hidden border border-f2f-yellow/30">
                  <Image
                    src={talent.photo}
                    alt={talent.nom}
                    fill
                    sizes="280px"
                    className="object-cover"
                  />
                </div>
              )}

              <h2 className="font-display text-3xl uppercase tracking-brutal text-f2f-white">
                {talent?.nom ?? 'Face2Flow'}
              </h2>
              {talent?.role && (
                <p className="mt-1 font-condensed text-sm uppercase tracking-[0.22em] text-f2f-yellow">
                  {talent.role}
                </p>
              )}
              {talent?.bio && (
                <p className="mt-4 text-sm leading-relaxed text-f2f-mist">
                  {talent.bio}
                </p>
              )}

              {talent?.instagram && (
                <a
                  href={talent.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetique
                  className="mt-5 inline-block border border-f2f-yellow/60 px-4 py-2 font-condensed text-xs uppercase tracking-[0.22em] text-f2f-yellow transition-colors hover:bg-f2f-yellow hover:text-f2f-black"
                >
                  Instagram
                </a>
              )}
            </div>
          </aside>

          {/* Corps de l'interview */}
          <div>
            {article.extrait && (
              <p className="mb-10 border-l-4 border-f2f-yellow pl-6 font-condensed text-2xl uppercase leading-tight tracking-wide text-f2f-white sm:text-3xl">
                {article.extrait}
              </p>
            )}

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
    </article>
  );
}
