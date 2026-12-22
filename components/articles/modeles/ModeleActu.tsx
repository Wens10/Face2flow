import Image from 'next/image';
import type { Article } from '@/lib/types';
import { formaterDate, idYoutube, tempsDeLecture } from '@/lib/utils';

/**
 * Modèle « Actu / Brève » : format court, couverture au format carte puis le
 * texte, pensé pour une lecture rapide. C'est le modèle par défaut.
 */
export default function ModeleActu({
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
      <header className="relative bg-f2f-black pb-12 pt-32 sm:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 50% at 15% 0%, rgba(228,181,49,0.14), transparent 70%)',
          }}
        />

        <div className="conteneur-f2f relative mx-auto max-w-4xl">
          <span className="mb-5 inline-block bg-f2f-yellow px-4 py-1.5 font-condensed text-xs uppercase tracking-[0.25em] text-f2f-black">
            {article.categorie}
          </span>

          <h1 className="titre-massif text-[7.5vw] leading-[0.86] sm:text-[2.25rem] lg:text-[3rem]">
            {article.titre}
          </h1>

          <p className="mt-5 font-condensed text-sm uppercase tracking-[0.3em] text-f2f-grey">
            {formaterDate(article.publie_le)}
            <span className="mx-3 text-f2f-yellow">•</span>
            {tempsDeLecture(article.contenu)} min de lecture
          </p>

          {article.couverture && (
            <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden border border-f2f-yellow/25">
              <Image
                src={article.couverture}
                alt={article.couverture_alt || article.titre}
                fill
                sizes="(max-width: 1024px) 92vw, 896px"
                priority
                placeholder={article.couverture_blur ? 'blur' : 'empty'}
                blurDataURL={article.couverture_blur ?? undefined}
                className="object-cover"
              />
              <div className="lignes-scan opacity-25" />
            </div>
          )}
        </div>
      </header>

      <div className="bg-f2f-black py-14 sm:py-16">
        <div className="conteneur-f2f mx-auto max-w-3xl">
          {article.extrait && (
            <p className="mb-9 border-l-4 border-f2f-yellow pl-6 text-lg leading-relaxed text-f2f-white sm:text-xl">
              {article.extrait}
            </p>
          )}

          {youtube && (
            <div className="mb-10 aspect-video w-full border border-f2f-yellow/25">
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
    </article>
  );
}
