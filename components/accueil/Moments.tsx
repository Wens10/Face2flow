'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Moment } from '@/lib/types';
import { cn } from '@/lib/utils';
import TexteRevele from '@/components/ui/TexteRevele';
import CarrouselMoments2D from './CarrouselMoments2D';
import LightboxMoments from './LightboxMoments';

type Mode = 'carrousel' | 'grille';

/**
 * Section « Moments F2F » : le backstage des tournages.
 *
 * Un carrousel horizontal simple (défilement aligné sur les vignettes), un
 * mode grille en second, et une lightbox plein écran au clic.
 */
export default function Moments({ moments }: { moments: Moment[] }) {
  const [mode, setMode] = useState<Mode>('carrousel');
  const [ouvert, setOuvert] = useState<number | null>(null);

  if (moments.length === 0) return null;

  return (
    <section
      id="moments"
      className="relative scroll-mt-24 overflow-hidden bg-f2f-black py-20 sm:py-28"
    >
      {/* Halo de fond */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 50% at 50% 45%, rgba(228,181,49,0.12), transparent 72%)',
        }}
      />

      <div className="conteneur-f2f relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="surtitre mb-4 text-[10px] sm:text-xs">Backstage</p>
            <h2 className="titre-massif text-[9.5vw] leading-[0.84] sm:text-[3rem] lg:text-[3.75rem]">
              <TexteRevele texte="Moments F2F" decalage={24} />
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-f2f-mist">
              Les coulisses de nos tournages : les invités, l&apos;équipe, le
              plateau. Clique sur un média pour l&apos;ouvrir en grand.
            </p>
          </div>

          {/* Bascule carrousel / grille */}
          <div
            className="flex shrink-0 border border-f2f-yellow/35"
            role="group"
            aria-label="Mode d'affichage des moments"
          >
            {(
              [
                ['carrousel', 'Carrousel'],
                ['grille', 'Grille'],
              ] as const
            ).map(([valeur, libelle]) => (
              <button
                key={valeur}
                type="button"
                onClick={() => setMode(valeur)}
                aria-pressed={mode === valeur}
               
                className={cn(
                  'px-5 py-2.5 font-condensed text-sm uppercase tracking-[0.2em] transition-colors',
                  mode === valeur
                    ? 'bg-f2f-yellow text-f2f-black'
                    : 'text-f2f-yellow hover:bg-f2f-yellow/10',
                )}
              >
                {libelle}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ───────────────────────── Mode carrousel ───────────────────────── */}
      {mode === 'carrousel' && (
        <div className="conteneur-f2f relative mt-12">
          <CarrouselMoments2D moments={moments} surClic={setOuvert} />
        </div>
      )}

      {/* ─────────────────────────── Mode grille ────────────────────────── */}
      {mode === 'grille' && (
        <div className="conteneur-f2f relative mt-12">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {moments.map((moment, index) => (
              <li key={moment.id} className="groupe-carte">
                <button
                  type="button"
                  onClick={() => setOuvert(index)}
                 
                  aria-label={
                    moment.legende
                      ? `Agrandir : ${moment.legende}`
                      : `Agrandir le média ${index + 1}`
                  }
                  className="relative block aspect-[4/5] w-full overflow-hidden border border-f2f-yellow/20 transition-colors hover:border-f2f-yellow/70"
                >
                  <Image
                    src={moment.thumb || moment.poster || moment.url}
                    alt={moment.legende || ''}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    placeholder={moment.blur ? 'blur' : 'empty'}
                    blurDataURL={moment.blur ?? undefined}
                    className="object-cover transition-transform duration-700 group-hover:scale-105 [.groupe-carte:hover_&]:scale-105"
                  />

                  <span className="reflet-holo absolute inset-0" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"
                  />

                  {moment.type !== 'photo' && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-f2f-yellow text-lg text-f2f-black"
                    >
                      ▶
                    </span>
                  )}

                  {moment.legende && (
                    <span className="absolute inset-x-0 bottom-0 px-3 pb-2 text-left font-condensed text-xs uppercase tracking-[0.14em] text-f2f-white">
                      {moment.legende}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <LightboxMoments
        moments={moments}
        index={ouvert}
        surFermer={() => setOuvert(null)}
        surChanger={setOuvert}
      />
    </section>
  );
}
