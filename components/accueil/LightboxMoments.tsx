'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import type { Moment } from '@/lib/types';
import {
  embedTiktok,
  estFichierVideo,
  formaterDateCourte,
  idYoutube,
} from '@/lib/utils';

/**
 * Lightbox plein écran des Moments F2F.
 *
 *   • photo : pleine résolution (c'est le seul endroit où on la charge)
 *   • vidéo : lecture avec le son, contrôles natifs
 *   • embed YouTube / TikTok : iframe plein format
 *   • navigation précédent / suivant, swipe, flèches du clavier, Échap
 *   • légende : date, tournage, invité
 */
export default function LightboxMoments({
  moments,
  index,
  surFermer,
  surChanger,
}: {
  moments: Moment[];
  /** null = lightbox fermée. */
  index: number | null;
  surFermer: () => void;
  surChanger: (index: number) => void;
}) {
  const boite = useRef<HTMLDivElement>(null);
  const ouvert = index !== null;
  const moment = ouvert ? moments[index] : null;

  // Le portail n'existe qu'une fois le composant monté côté navigateur.
  const [monte, setMonte] = useState(false);
  useEffect(() => setMonte(true), []);

  const precedent = useCallback(() => {
    if (index === null) return;
    surChanger((index - 1 + moments.length) % moments.length);
  }, [index, moments.length, surChanger]);

  const suivant = useCallback(() => {
    if (index === null) return;
    surChanger((index + 1) % moments.length);
  }, [index, moments.length, surChanger]);

  // Clavier : Échap ferme, flèches naviguent
  useEffect(() => {
    if (!ouvert) return;

    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') surFermer();
      if (e.key === 'ArrowLeft') precedent();
      if (e.key === 'ArrowRight') suivant();
    };

    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [ouvert, surFermer, precedent, suivant]);

  // Blocage du scroll de la page pendant l'ouverture
  useEffect(() => {
    document.body.style.overflow = ouvert ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [ouvert]);

  // Focus sur la boîte à l'ouverture, pour que le clavier fonctionne d'emblée
  useEffect(() => {
    if (ouvert) boite.current?.focus();
  }, [ouvert]);

  const surFinGlisse = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 90) {
      info.offset.x > 0 ? precedent() : suivant();
    }
  };

  const youtube = idYoutube(moment?.url);
  const tiktok = embedTiktok(moment?.url);
  const fichierVideo = estFichierVideo(moment?.url);

  const legende = [
    moment?.tournage,
    moment?.invite,
    formaterDateCourte(moment?.prise_le),
  ]
    .filter(Boolean)
    .join(' • ');

  // La section Moments est animée (transform), ce qui crée un contexte
  // d'empilement : sans portail, la lightbox passerait sous l'en-tête fixe.
  if (!monte) return null;

  return createPortal(
    <AnimatePresence>
      {ouvert && moment && (
        <motion.div
          ref={boite}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={moment.legende || 'Moment Face2Flow'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[95] flex flex-col bg-black/95 outline-none backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) surFermer();
          }}
        >
          {/* Barre du haut */}
          <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
            <p className="font-condensed text-sm uppercase tracking-[0.3em] text-f2f-yellow">
              Moments F2F
              <span className="ml-4 text-f2f-grey">
                {index + 1} / {moments.length}
              </span>
            </p>

            <button
              type="button"
              onClick={surFermer}
              aria-label="Fermer (Échap)"
              data-magnetique
              className="flex h-11 w-11 items-center justify-center border border-f2f-yellow/50 text-xl text-f2f-yellow transition-colors hover:bg-f2f-yellow hover:text-f2f-black"
            >
              ✕
            </button>
          </div>

          {/* Média */}
          <motion.div
            key={moment.id}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={surFinGlisse}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28 }}
            className="relative flex flex-1 items-center justify-center px-4 pb-2 sm:px-12"
          >
            {youtube ? (
              <div className="aspect-video w-full max-w-5xl border border-f2f-yellow/25">
                <iframe
                  src={`https://www.youtube.com/embed/${youtube}?autoplay=1`}
                  title={moment.legende || 'Vidéo Face2Flow'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : tiktok ? (
              <div className="h-[72vh] w-full max-w-[420px] border border-f2f-yellow/25">
                <iframe
                  src={tiktok}
                  title={moment.legende || 'Vidéo TikTok Face2Flow'}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : fichierVideo ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video
                src={moment.url}
                poster={moment.poster ?? undefined}
                controls
                autoPlay
                playsInline
                className="max-h-[78vh] w-auto max-w-full border border-f2f-yellow/25"
              />
            ) : (
              <div className="relative h-[72vh] w-full">
                <Image
                  src={moment.url}
                  alt={moment.legende || 'Moment Face2Flow'}
                  fill
                  sizes="100vw"
                  priority
                  placeholder={moment.blur ? 'blur' : 'empty'}
                  blurDataURL={moment.blur ?? undefined}
                  className="object-contain"
                />
              </div>
            )}

            {/* Flèches de navigation */}
            <button
              type="button"
              onClick={precedent}
              aria-label="Média précédent"
              data-magnetique
              className="absolute left-1 top-1/2 flex h-14 w-11 -translate-y-1/2 items-center justify-center border border-f2f-yellow/30 bg-black/50 text-f2f-yellow transition-colors hover:bg-f2f-yellow hover:text-f2f-black sm:left-3"
            >
              ←
            </button>
            <button
              type="button"
              onClick={suivant}
              aria-label="Média suivant"
              data-magnetique
              className="absolute right-1 top-1/2 flex h-14 w-11 -translate-y-1/2 items-center justify-center border border-f2f-yellow/30 bg-black/50 text-f2f-yellow transition-colors hover:bg-f2f-yellow hover:text-f2f-black sm:right-3"
            >
              →
            </button>
          </motion.div>

          {/* Légende */}
          <div className="px-5 pb-6 pt-2 text-center sm:px-8">
            {moment.legende && (
              <p className="font-condensed text-lg uppercase tracking-[0.14em] text-f2f-white">
                {moment.legende}
              </p>
            )}
            {legende && (
              <p className="mt-1 text-xs uppercase tracking-[0.25em] text-f2f-grey">
                {legende}
              </p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
