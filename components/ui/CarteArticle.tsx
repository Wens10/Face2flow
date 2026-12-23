import Image from 'next/image';
import Link from 'next/link';
import type { Article } from '@/lib/types';
import { formaterDate, tempsDeLecture } from '@/lib/utils';
import { cn } from '@/lib/utils';

/**
 * Carte d'article : couverture, catégorie, date, titre et extrait.
 * Utilisée sur la page d'accueil, sur /articles et en « articles liés ».
 */
export default function CarteArticle({
  article,
  priorite = false,
  className,
}: {
  article: Article;
  priorite?: boolean;
  className?: string;
}) {
  return (
    <article
      className={cn(
        'groupe-carte relative flex h-full flex-col overflow-hidden border border-f2f-yellow/20 bg-f2f-coal transition-all duration-500 hover:-translate-y-1.5 hover:border-f2f-yellow/70',
        className,
      )}
    >
      <Link href={`/articles/${article.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          {article.couverture && (
            <Image
              src={article.couverture}
              alt={article.couverture_alt || article.titre}
              fill
              sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 31vw"
              priority={priorite}
              placeholder={article.couverture_blur ? 'blur' : 'empty'}
              blurDataURL={article.couverture_blur ?? undefined}
              className="object-cover transition-transform duration-700 [.groupe-carte:hover_&]:scale-[1.07]"
            />
          )}

          <span className="lignes-scan opacity-25" />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"
          />
          <span className="reflet-holo absolute inset-0" />

          <span className="absolute left-4 top-4 bg-f2f-yellow px-3 py-1 font-condensed text-[11px] uppercase tracking-[0.2em] text-f2f-black">
            {article.categorie}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="font-condensed text-xs uppercase tracking-[0.25em] text-f2f-grey">
            {formaterDate(article.publie_le)}
            <span className="mx-2 text-f2f-yellow">•</span>
            {tempsDeLecture(article.contenu)} min
          </p>

          <h3 className="mt-3 font-condensed text-xl uppercase leading-tight tracking-[0.04em] text-f2f-white transition-colors duration-300 [.groupe-carte:hover_&]:text-f2f-yellow sm:text-2xl">
            {article.titre}
          </h3>

          {article.extrait && (
            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-f2f-grey">
              {article.extrait}
            </p>
          )}

          <span className="mt-auto pt-5 font-condensed text-sm uppercase tracking-[0.22em] text-f2f-yellow">
            Lire l&apos;article
            <span className="ml-2 inline-block transition-transform duration-300 [.groupe-carte:hover_&]:translate-x-1.5">
              →
            </span>
          </span>
        </div>
      </Link>
    </article>
  );
}
