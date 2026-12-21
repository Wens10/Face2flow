'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Talent } from '@/lib/types';
import { useMouvementReduit } from '@/lib/hooks';
import { cn } from '@/lib/utils';

/**
 * Carte de talent inclinable en 3D au survol, avec reflet holographique
 * et bordure néon. Utilisée sur la page d'accueil et sur /talents.
 */
export default function CarteTalent({
  talent,
  priorite = false,
  className,
}: {
  talent: Talent;
  priorite?: boolean;
  className?: string;
}) {
  const carte = useRef<HTMLElement>(null);
  const mouvementReduit = useMouvementReduit();

  useEffect(() => {
    if (mouvementReduit) return;
    const element = carte.current;
    if (!element) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let image = 0;
    const etat = { rx: 0, ry: 0, cibleRx: 0, cibleRy: 0 };

    const boucle = () => {
      etat.rx += (etat.cibleRx - etat.rx) * 0.13;
      etat.ry += (etat.cibleRy - etat.ry) * 0.13;
      element.style.transform = `perspective(900px) rotateX(${etat.rx.toFixed(
        2,
      )}deg) rotateY(${etat.ry.toFixed(2)}deg)`;
      image = requestAnimationFrame(boucle);
    };
    image = requestAnimationFrame(boucle);

    const surMouvement = (event: PointerEvent) => {
      const zone = element.getBoundingClientRect();
      const x = (event.clientX - zone.left) / zone.width - 0.5;
      const y = (event.clientY - zone.top) / zone.height - 0.5;
      etat.cibleRy = x * 14;
      etat.cibleRx = -y * 12;
      element.style.setProperty('--holo-x', `${(x + 0.5) * 100}%`);
      element.style.setProperty('--holo-y', `${(y + 0.5) * 100}%`);
    };

    const surSortie = () => {
      etat.cibleRx = 0;
      etat.cibleRy = 0;
    };

    element.addEventListener('pointermove', surMouvement);
    element.addEventListener('pointerleave', surSortie);

    return () => {
      cancelAnimationFrame(image);
      element.removeEventListener('pointermove', surMouvement);
      element.removeEventListener('pointerleave', surSortie);
      element.style.transform = '';
    };
  }, [mouvementReduit]);

  const lien =
    talent.instagram || talent.tiktok || talent.youtube || talent.site;

  return (
    <article
      ref={carte}
      className={cn(
        'groupe-carte relative overflow-hidden border border-f2f-yellow/25 bg-f2f-coal transition-colors duration-300 hover:border-f2f-yellow/70',
        className,
      )}
      style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden">
        {talent.photo && (
          <Image
            src={talent.photo}
            alt={talent.nom}
            fill
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
            priority={priorite}
            placeholder={talent.photo_blur ? 'blur' : 'empty'}
            blurDataURL={talent.photo_blur ?? undefined}
            className="object-cover transition-transform duration-700 [.groupe-carte:hover_&]:scale-[1.06]"
          />
        )}

        <span className="lignes-scan opacity-30" />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent"
        />

        {/* Reflet holographique qui suit la souris */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 [.groupe-carte:hover_&]:opacity-100"
          style={{
            background:
              'radial-gradient(360px circle at var(--holo-x, 50%) var(--holo-y, 50%), rgba(255,197,1,0.3), transparent 60%)',
            mixBlendMode: 'overlay',
          }}
        />

        {talent.categorie && (
          <span className="absolute left-4 top-4 bg-f2f-yellow px-3 py-1 font-condensed text-[11px] uppercase tracking-[0.2em] text-f2f-black">
            {talent.categorie}
          </span>
        )}

        <div
          className="absolute inset-x-0 bottom-0 p-5"
          style={{ transform: 'translateZ(36px)' }}
        >
          <h3 className="font-display text-3xl uppercase leading-none tracking-brutal text-f2f-white sm:text-4xl">
            {talent.nom}
          </h3>
          {talent.role && (
            <p className="mt-1.5 font-condensed text-sm uppercase tracking-[0.22em] text-f2f-yellow">
              {talent.role}
            </p>
          )}
          {talent.bio && (
            <p className="mt-2 text-sm leading-relaxed text-f2f-mist">
              {talent.bio}
            </p>
          )}

          {lien && (
            <a
              href={lien}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetique
              className="mt-4 inline-flex items-center gap-2 border border-f2f-yellow/60 px-4 py-2 font-condensed text-xs uppercase tracking-[0.22em] text-f2f-yellow transition-colors hover:bg-f2f-yellow hover:text-f2f-black"
            >
              Voir le profil
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
