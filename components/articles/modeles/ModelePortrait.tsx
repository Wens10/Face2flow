import Image from 'next/image';
import type { Article, Talent } from '@/lib/types';
import { formaterDate, idYoutube, tempsDeLecture } from '@/lib/utils';

/**
 * Modèle « Portrait talent » : la fiche du talent (photo, rôle, réseaux) en
 * ouverture, puis le récit. Idéal pour les portraits d'artistes.
 */
export default function ModelePortrait({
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
  const photo = talent?.photo || article.couverture;
  const reseaux = [
    talent?.instagram ? ['Instagram', talent.instagram] : null,
    talent?.tiktok ? ['TikTok', talent.tiktok] : null,
    talent?.youtube ? ['YouTube', talent.youtube] : null,
    talent?.site ? ['Site', talent.site] : null,
  ].filter(Boolean) as [string, string][];

  return (
    <article>
      <header className="relative overflow-hidden bg-f2f-black pb-16 pt-32 sm:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(60% 60% at 80% 10%, rgba(255,197,1,0.18), transparent 70%)',
          }}
        />

        <div className="conteneur-f2f relative grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
          <div>
            <span className="mb-5 inline-block bg-f2f-yellow px-4 py-1.5 font-condensed text-xs uppercase tracking-[0.25em] text-f2f-black">
              Portrait — {article.categorie}
            </span>

            <h1 className="titre-massif text-[13vw] leading-[0.84] sm:text-7xl lg:text-8xl">
              {talent?.nom ?? article.titre}
            </h1>

            {talent?.role && (
              <p className="mt-4 font-condensed text-2xl uppercase tracking-[0.18em] text-f2f-yellow">
                {talent.role}
              </p>
            )}

            {talent?.nom && (
              <p className="mt-7 max-w-xl font-condensed text-xl uppercase leading-snug tracking-wide text-f2f-white">
                {article.titre}
              </p>
            )}

            {article.extrait && (
              <p className="mt-5 max-w-xl text-base leading-relaxed text-f2f-mist">
                {article.extrait}
              </p>
            )}

            {reseaux.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {reseaux.map(([nom, url]) => (
                  <a
                    key={nom}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-magnetique
                    className="border border-f2f-yellow/60 px-4 py-2 font-condensed text-xs uppercase tracking-[0.22em] text-f2f-yellow transition-colors hover:bg-f2f-yellow hover:text-f2f-black"
                  >
                    {nom}
                  </a>
                ))}
              </div>
            )}

            <p className="mt-8 font-condensed text-sm uppercase tracking-[0.3em] text-f2f-grey">
              {formaterDate(article.publie_le)}
              <span className="mx-3 text-f2f-yellow">•</span>
              {tempsDeLecture(article.contenu)} min de lecture
            </p>
          </div>

          {/* Fiche visuelle du talent */}
          {photo && (
            <div className="groupe-carte relative aspect-[4/5] w-full overflow-hidden border border-f2f-yellow/40 animate-pulse-neon">
              <Image
                src={photo}
                alt={talent?.nom || article.titre}
                fill
                sizes="(max-width: 1024px) 92vw, 44vw"
                priority
                placeholder={article.couverture_blur ? 'blur' : 'empty'}
                blurDataURL={article.couverture_blur ?? undefined}
                className="object-cover"
              />
              <div className="lignes-scan opacity-30" />
              <div className="reflet-holo absolute inset-0" />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"
              />
            </div>
          )}
        </div>
      </header>

      <div className="border-t border-f2f-yellow/15 bg-f2f-ink py-16 sm:py-20">
        <div className="conteneur-f2f mx-auto max-w-3xl">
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

          {talent?.bio && (
            <p className="mb-10 border-l-4 border-f2f-yellow pl-6 text-lg leading-relaxed text-f2f-white">
              {talent.bio}
            </p>
          )}

          {corps}
        </div>
      </div>
    </article>
  );
}
