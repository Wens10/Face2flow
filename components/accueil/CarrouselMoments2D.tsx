'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Moment } from '@/lib/types';

/**
 * Carrousel des Moments : une bande horizontale simple.
 *
 * Pas de WebGL, pas de perspective : les médias défilent côte à côte, le
 * défilement s'aligne sur les vignettes (scroll-snap), et on navigue à la
 * souris, au doigt, aux flèches ou avec les deux boutons. Un clic ouvre la
 * lightbox.
 */
export default function CarrouselMoments2D({
  moments,
  surClic,
}: {
  moments: Moment[];
  surClic: (index: number) => void;
}) {
  const rail = useRef<HTMLUListElement>(null);
  const [position, setPosition] = useState(0);
  const total = moments.length;

  /** Largeur d'un pas de défilement : une vignette plus son écart. */
  const pas = useCallback(() => {
    const premier = rail.current?.firstElementChild as HTMLElement | null;
    if (!premier) return 320;
    return premier.getBoundingClientRect().width + 16;
  }, []);

  const defiler = (sens: 1 | -1) => {
    rail.current?.scrollBy({ left: sens * pas(), behavior: 'smooth' });
  };

  // Indicateur de position : on lit le défilement réel
  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const suivre = () => {
      const index = Math.round(element.scrollLeft / pas());
      setPosition(Math.min(Math.max(index, 0), total - 1));
    };
    element.addEventListener('scroll', suivre, { passive: true });
    return () => element.removeEventListener('scroll', suivre);
  }, [pas, total]);

  return (
    <div className="flex w-full flex-col gap-6">
      <ul
        ref={rail}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {moments.map((moment, index) => (
          <li
            key={moment.id}
            className="w-[78vw] shrink-0 snap-center sm:w-[46vw] lg:w-[30rem]"
          >
            <button
              type="button"
              onClick={() => surClic(index)}
              aria-label={
                moment.legende
                  ? `Agrandir : ${moment.legende}`
                  : `Agrandir le média ${index + 1}`
              }
              className="group relative block aspect-[4/3] w-full overflow-hidden border border-f2f-yellow/25 transition-colors duration-300 hover:border-f2f-yellow/70"
            >
              <Image
                src={moment.thumb || moment.poster || moment.url}
                alt={moment.legende || ''}
                fill
                sizes="(max-width: 640px) 78vw, (max-width: 1024px) 46vw, 480px"
                placeholder={moment.blur ? 'blur' : 'empty'}
                blurDataURL={moment.blur ?? undefined}
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"
              />

              {/* Badge lecture pour les vidéos */}
              {moment.type !== 'photo' && (
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-f2f-yellow text-xl text-f2f-black"
                >
                  ▶
                </span>
              )}

              {/* La légende ne s'affiche qu'au survol : répétée sous chaque
                  vignette, elle alourdissait la bande. Elle reste visible en
                  grand dans la lightbox, avec le tournage et la date. */}
              {moment.legende && (
                <span className="absolute inset-x-0 bottom-0 px-4 pb-3 text-left font-condensed text-sm uppercase tracking-[0.15em] text-f2f-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  {moment.legende}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => defiler(-1)}
          aria-label="Moment précédent"
          className="flex h-11 w-11 items-center justify-center border border-f2f-yellow/50 text-f2f-yellow transition-colors hover:bg-f2f-yellow/10"
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => defiler(1)}
          aria-label="Moment suivant"
          className="flex h-11 w-11 items-center justify-center border border-f2f-yellow/50 text-f2f-yellow transition-colors hover:bg-f2f-yellow/10"
        >
          →
        </button>
        <p className="font-condensed text-sm uppercase tracking-[0.25em] text-f2f-grey">
          {position + 1} / {total}
        </p>
      </div>
    </div>
  );
}
