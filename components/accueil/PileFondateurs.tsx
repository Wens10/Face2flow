'use client';

import { useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import type { Fondateur } from '@/lib/types';
import CarteFondateur from './CarteFondateur';
import { useMouvementReduit } from '@/lib/hooks';

/**
 * Version mobile de la section Fondateurs : une pile de cartes qu'on balaie
 * du doigt (type Tinder). La carte du dessus part sur le côté, les suivantes
 * remontent dans la pile, et la pile tourne en boucle.
 *
 * L'inclinaison au gyroscope est activée sur la carte du dessus quand le
 * capteur est disponible (voir CarteFondateur).
 */
export default function PileFondateurs({
  fondateurs,
}: {
  fondateurs: Fondateur[];
}) {
  const [pile, setPile] = useState(fondateurs);
  const [sortie, setSortie] = useState<1 | -1>(1);
  const mouvementReduit = useMouvementReduit();

  const passerSuivant = (direction: 1 | -1) => {
    setSortie(direction);
    setPile((courante) => [...courante.slice(1), courante[0]]);
  };

  const surFinGlisse = (_: unknown, info: PanInfo) => {
    const seuil = 90;
    if (Math.abs(info.offset.x) > seuil || Math.abs(info.velocity.x) > 500) {
      passerSuivant(info.offset.x > 0 ? 1 : -1);
    }
  };

  return (
    <div className="flex flex-col items-center gap-7">
      <div className="relative h-[clamp(420px,72vh,560px)] w-[min(86vw,360px)]">
        <AnimatePresence initial={false}>
          {pile.slice(0, 3).map((fondateur, position) => {
            const dessus = position === 0;

            return (
              <motion.div
                key={fondateur.id}
                className="absolute inset-0"
                style={{ zIndex: 10 - position }}
                initial={{ scale: 0.9, y: -26, opacity: 0 }}
                animate={{
                  scale: 1 - position * 0.055,
                  // Les cartes du dessous débordent vers le HAUT : vers le bas,
                  // leurs noms apparaissaient sous celui de la carte du dessus.
                  y: -position * 14,
                  rotate: dessus ? 0 : position % 2 === 0 ? 2.5 : -2.5,
                  opacity: dessus ? 1 : 0.5,
                }}
                exit={{
                  x: sortie * 420,
                  rotate: sortie * 22,
                  opacity: 0,
                  transition: { duration: 0.42, ease: 'easeIn' },
                }}
                transition={{
                  type: 'spring',
                  stiffness: 260,
                  damping: 26,
                }}
                drag={dessus && !mouvementReduit ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.45}
                onDragEnd={dessus ? surFinGlisse : undefined}
                whileDrag={{ cursor: 'grabbing' }}
              >
                <CarteFondateur
                  fondateur={fondateur}
                  actif={dessus}
                  index={position}
                  gyroscope={dessus}
                />

                {/* Voile sur les cartes du dessous : on ne doit lire qu'un
                    seul nom à la fois. */}
                {!dessus && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-f2f-black/70"
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Commandes : indicateurs + boutons, pour ne pas dépendre du swipe seul */}
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => passerSuivant(-1)}
          aria-label="Co-fondateur précédent"
          className="flex h-11 w-11 items-center justify-center border border-f2f-yellow/50 font-condensed text-f2f-yellow"
        >
          ←
        </button>

        <div className="flex gap-2" aria-hidden="true">
          {fondateurs.map((f) => (
            <span
              key={f.id}
              className="h-1.5 w-6 transition-colors duration-300"
              style={{
                background:
                  f.id === pile[0]?.id ? '#e4b531' : 'rgba(255,255,255,0.18)',
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => passerSuivant(1)}
          aria-label="Co-fondateur suivant"
          className="flex h-11 w-11 items-center justify-center border border-f2f-yellow/50 font-condensed text-f2f-yellow"
        >
          →
        </button>
      </div>

      <p className="font-condensed text-[10px] uppercase tracking-[0.3em] text-f2f-grey/70">
        Balaye pour découvrir
      </p>
    </div>
  );
}
