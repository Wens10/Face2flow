'use client';

import { useEffect, useRef } from 'react';
import { useMouvementReduit } from '@/lib/hooks';

/**
 * Curseur personnalisé : un cercle jaune qui suit la souris avec un léger
 * retard, grossit et se colle (effet magnétique) aux éléments interactifs
 * portant l'attribut `data-magnetique` — ou simplement aux liens et boutons.
 *
 * Désactivé sur tactile, petits écrans et en mouvement réduit : le curseur
 * système reprend alors la main.
 */
export default function CurseurMagnetique() {
  const anneau = useRef<HTMLDivElement>(null);
  const point = useRef<HTMLDivElement>(null);
  const mouvementReduit = useMouvementReduit();

  useEffect(() => {
    if (mouvementReduit) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    document.body.classList.add('curseur-f2f');

    const etat = {
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      cibleX: window.innerWidth / 2,
      cibleY: window.innerHeight / 2,
      echelle: 1,
      cibleEchelle: 1,
    };

    let image = 0;

    const boucle = () => {
      // Interpolation : l'anneau traîne derrière, le point colle au curseur
      etat.x += (etat.cibleX - etat.x) * 0.18;
      etat.y += (etat.cibleY - etat.y) * 0.18;
      etat.echelle += (etat.cibleEchelle - etat.echelle) * 0.16;

      if (anneau.current) {
        anneau.current.style.transform = `translate3d(${etat.x}px, ${etat.y}px, 0) translate(-50%, -50%) scale(${etat.echelle})`;
      }
      if (point.current) {
        point.current.style.transform = `translate3d(${etat.cibleX}px, ${etat.cibleY}px, 0) translate(-50%, -50%)`;
      }

      image = requestAnimationFrame(boucle);
    };

    image = requestAnimationFrame(boucle);

    const surMouvement = (event: PointerEvent) => {
      const cible = (event.target as HTMLElement | null)?.closest(
        'a, button, [data-magnetique], input, textarea, select, [role="button"]',
      ) as HTMLElement | null;

      if (cible && cible.hasAttribute('data-magnetique')) {
        // Aimantation : le curseur se centre sur l'élément
        const zone = cible.getBoundingClientRect();
        const centreX = zone.left + zone.width / 2;
        const centreY = zone.top + zone.height / 2;
        etat.cibleX = centreX + (event.clientX - centreX) * 0.35;
        etat.cibleY = centreY + (event.clientY - centreY) * 0.35;
        etat.cibleEchelle = 2.4;
      } else {
        etat.cibleX = event.clientX;
        etat.cibleY = event.clientY;
        etat.cibleEchelle = cible ? 1.9 : 1;
      }
    };

    const surSortie = () => {
      etat.cibleEchelle = 0;
    };
    const surEntree = () => {
      etat.cibleEchelle = 1;
    };

    window.addEventListener('pointermove', surMouvement, { passive: true });
    document.addEventListener('pointerleave', surSortie);
    document.addEventListener('pointerenter', surEntree);

    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener('pointermove', surMouvement);
      document.removeEventListener('pointerleave', surSortie);
      document.removeEventListener('pointerenter', surEntree);
      document.body.classList.remove('curseur-f2f');
    };
  }, [mouvementReduit]);

  if (mouvementReduit) return null;

  // Note : dans une variante arbitraire, les espaces s'écrivent avec des
  // tirets bas. Sans eux, Tailwind produit `@media(hover:hover)and(pointer:fine)`,
  // que les analyseurs CSS stricts refusent — et la règle casse tout le fichier.
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] hidden [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      <div
        ref={anneau}
        className="absolute left-0 top-0 h-8 w-8 rounded-full border border-f2f-yellow/80 mix-blend-difference"
        style={{ willChange: 'transform' }}
      />
      <div
        ref={point}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-f2f-yellow"
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}
