'use client';

import { useMouvementReduit } from '@/lib/hooks';

/**
 * Grain de film animé en surimpression sur toute la page, plus un très léger
 * jeu de lignes de scan. Purement décoratif : masqué si la personne a demandé
 * à réduire les animations (voir globals.css).
 */
export default function Grain() {
  const mouvementReduit = useMouvementReduit();
  if (mouvementReduit) return null;

  return (
    <>
      <div className="grain-overlay animate-grain" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[55] bg-scan-lines opacity-[0.22] mix-blend-overlay"
      />
      {/* Vignettage discret, pour le côté affiche */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[54]"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)',
        }}
      />
    </>
  );
}
