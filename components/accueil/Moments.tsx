'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import { useState } from 'react';
import type { Moment } from '@/lib/types';
import { useEstMobile, useQualite3D, useVisibleUneFois } from '@/lib/hooks';
import { cn } from '@/lib/utils';
import TexteRevele from '@/components/ui/TexteRevele';
import CarrouselMoments2D from './CarrouselMoments2D';
import LightboxMoments from './LightboxMoments';

/** Le carrousel WebGL n'est téléchargé que si l'appareil peut l'afficher. */
const CarrouselMoments = dynamic(
  () => import('@/components/trois-d/CarrouselMoments'),
  { ssr: false, loading: () => null },
);

const TITRE_ANNEAU = 'MOMENTS F2F — BACKSTAGE — ';

type Mode = 'carrousel' | 'grille';

/**
 * Section « Moments F2F » : le backstage des tournages.
 *
 * Carrousel 3D (anneau de médias courbés qui tourne), mode grille secondaire,
 * et lightbox plein écran au clic. Sur mobile et petit GPU, un carrousel 2D
 * en perspective remplace la version WebGL.
 */
export default function Moments({ moments }: { moments: Moment[] }) {
  const [mode, setMode] = useState<Mode>('carrousel');
  const [ouvert, setOuvert] = useState<number | null>(null);
  const qualite = useQualite3D();
  const estMobile = useEstMobile(1024);
  const [refSection, visible] = useVisibleUneFois<HTMLElement>('320px');

  // Sur mobile et sur petit GPU : carrousel 2D en perspective, sans WebGL.
  const webgl = (qualite === 'elevee' || qualite === 'reduite') && !estMobile;

  if (moments.length === 0) return null;

  return (
    <section
      ref={refSection}
      id="moments"
      className="relative scroll-mt-24 overflow-hidden border-t border-f2f-yellow/15 bg-f2f-black py-20 sm:py-28"
    >
      {/* Halo de fond */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(50% 50% at 50% 45%, rgba(255,197,1,0.12), transparent 72%)',
        }}
      />

      <div className="conteneur-f2f relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="surtitre mb-4 text-[10px] sm:text-xs">Backstage</p>
            <h2 className="titre-massif text-[12vw] leading-[0.84] sm:text-6xl lg:text-7xl">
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
                data-magnetique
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
        <div className="relative mt-12">
          {/* Titre qui tourne au centre de l'anneau, derrière les médias */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
          >
            <div
              className="relative h-[260px] w-[260px] animate-[spin_34s_linear_infinite] sm:h-[340px] sm:w-[340px]"
              style={{ willChange: 'transform' }}
            >
              {[...TITRE_ANNEAU].map((lettre, index) => (
                <span
                  key={index}
                  className="absolute left-1/2 top-1/2 font-condensed text-base uppercase tracking-[0.1em] text-f2f-yellow/25 sm:text-xl"
                  style={{
                    transform: `rotate(${
                      (index * 360) / TITRE_ANNEAU.length
                    }deg) translateY(-130px)`,
                    transformOrigin: '0 0',
                  }}
                >
                  {lettre}
                </span>
              ))}
            </div>
          </div>

          <div className="relative z-10 h-[clamp(340px,56vh,560px)] w-full">
            {webgl && visible ? (
              <CarrouselMoments
                moments={moments}
                qualite={qualite}
                surClic={setOuvert}
              />
            ) : (
              <div className="conteneur-f2f flex h-full items-center">
                <CarrouselMoments2D moments={moments} surClic={setOuvert} />
              </div>
            )}
          </div>

          <p className="conteneur-f2f mt-6 text-center font-condensed text-[10px] uppercase tracking-[0.3em] text-f2f-grey/70">
            {webgl
              ? 'Glisse, scrolle ou utilise la molette pour faire tourner'
              : 'Glisse pour faire défiler • touche un média pour l’agrandir'}
          </p>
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
                  data-magnetique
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
