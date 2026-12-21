'use client';

import Image from 'next/image';
import { useState } from 'react';

/**
 * Lecteur YouTube « façade » : on n'affiche d'abord que la miniature et un
 * bouton de lecture. L'iframe (et tout le JavaScript de YouTube) n'est chargée
 * qu'au clic. C'est ce qui permet d'avoir plusieurs vidéos sur la page
 * d'accueil sans effondrer le score Lighthouse.
 */
export default function LecteurYoutube({
  youtubeId,
  titre,
  className,
}: {
  youtubeId: string;
  titre: string;
  className?: string;
}) {
  const [actif, setActif] = useState(false);

  return (
    <div className={className}>
      <div className="relative aspect-video w-full overflow-hidden border border-f2f-yellow/25 bg-f2f-coal">
        {actif ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={titre}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setActif(true)}
            data-magnetique
            aria-label={`Lire la vidéo : ${titre}`}
            className="group absolute inset-0 h-full w-full"
          >
            <Image
              src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />

            <span className="lignes-scan opacity-30" />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
            />

            {/* Bouton de lecture */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-f2f-yellow text-2xl text-f2f-black transition-transform duration-300 group-hover:scale-110"
              style={{ boxShadow: '0 0 34px rgba(255,197,1,0.5)' }}
            >
              ▶
            </span>

            <span className="absolute inset-x-0 bottom-0 px-4 pb-4 text-left font-condensed text-sm uppercase leading-snug tracking-[0.1em] text-f2f-white sm:text-base">
              {titre}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
