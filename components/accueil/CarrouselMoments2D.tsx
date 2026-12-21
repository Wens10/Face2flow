'use client';

import Image from 'next/image';
import { useState } from 'react';
import { motion, type PanInfo } from 'framer-motion';
import type { Moment } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * Repli du carrousel 3D pour mobile et petits GPU : même ressenti (profondeur,
 * médias qui s'éloignent sur les côtés, drag avec inertie), mais en CSS 3D +
 * Framer Motion, sans une ligne de WebGL.
 */
export default function CarrouselMoments2D({
  moments,
  surClic,
}: {
  moments: Moment[];
  surClic: (index: number) => void;
}) {
  const [centre, setCentre] = useState(0);
  const total = moments.length;

  const deplacer = (pas: number) => {
    setCentre((actuel) => (actuel + pas + total) % total);
  };

  const surFinGlisse = (_: unknown, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 60 || Math.abs(info.velocity.x) > 420) {
      deplacer(info.offset.x > 0 ? -1 : 1);
    }
  };

  /** Distance signée la plus courte entre deux positions du carrousel. */
  const ecart = (index: number) => {
    let d = index - centre;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.35}
        onDragEnd={surFinGlisse}
        className="relative h-[clamp(260px,46vw,420px)] w-full touch-pan-y select-none"
        style={{ perspective: '1200px' }}
      >
        {moments.map((moment, index) => {
          const d = ecart(index);
          const visible = Math.abs(d) <= 2;

          return (
            <motion.button
              key={moment.id}
              type="button"
              onClick={() => Math.abs(d) < 0.5 && surClic(index)}
              aria-label={
                moment.legende
                  ? `Agrandir : ${moment.legende}`
                  : `Agrandir le média ${index + 1}`
              }
              aria-hidden={!visible}
              tabIndex={Math.abs(d) < 0.5 ? 0 : -1}
              className={cn(
                'absolute left-1/2 top-1/2 h-[82%] w-[min(74vw,440px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden border',
                Math.abs(d) < 0.5
                  ? 'border-f2f-yellow/70 animate-pulse-neon'
                  : 'border-f2f-yellow/20',
              )}
              animate={{
                x: `calc(-50% + ${d * 58}%)`,
                scale: 1 - Math.min(Math.abs(d), 2) * 0.17,
                rotateY: d * -26,
                opacity: visible ? 1 - Math.min(Math.abs(d), 2) * 0.35 : 0,
                zIndex: 10 - Math.abs(d),
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 28 }}
              style={{ transformStyle: 'preserve-3d', pointerEvents: visible ? 'auto' : 'none' }}
            >
              <Image
                src={moment.thumb || moment.poster || moment.url}
                alt={moment.legende || ''}
                fill
                sizes="(max-width: 768px) 74vw, 440px"
                placeholder={moment.blur ? 'blur' : 'empty'}
                blurDataURL={moment.blur ?? undefined}
                className="object-cover"
              />

              <span className="lignes-scan opacity-30" />
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent"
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

              {moment.legende && Math.abs(d) < 0.5 && (
                <span className="absolute inset-x-0 bottom-0 px-4 pb-3 text-left font-condensed text-sm uppercase tracking-[0.15em] text-f2f-white">
                  {moment.legende}
                </span>
              )}
            </motion.button>
          );
        })}
      </motion.div>

      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => deplacer(-1)}
          aria-label="Moment précédent"
          className="flex h-11 w-11 items-center justify-center border border-f2f-yellow/50 text-f2f-yellow"
        >
          ←
        </button>
        <p className="font-condensed text-sm uppercase tracking-[0.25em] text-f2f-grey">
          {centre + 1} / {total}
        </p>
        <button
          type="button"
          onClick={() => deplacer(1)}
          aria-label="Moment suivant"
          className="flex h-11 w-11 items-center justify-center border border-f2f-yellow/50 text-f2f-yellow"
        >
          →
        </button>
      </div>
    </div>
  );
}
