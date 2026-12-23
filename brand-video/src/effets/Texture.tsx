import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { COULEURS } from '../config';

/**
 * Grain de film animé. Redessiné toutes les deux frames seulement : à 30 fps,
 * un grain qui change à chaque frame scintille désagréablement une fois la
 * vidéo compressée par TikTok ou YouTube.
 */
export const Grain: React.FC<{ opacite?: number }> = ({ opacite = 0.16 }) => {
  const frame = useCurrentFrame();
  const pas = Math.floor(frame / 2);

  // Un bruit dessiné une seule fois, déplacé ensuite : bien moins coûteux
  // qu'une régénération, et visuellement identique.
  const dx = Math.round(random(`gx${pas}`) * 100);
  const dy = Math.round(random(`gy${pas}`) * 100);

  return (
    <AbsoluteFill
      style={{
        opacity: opacite,
        mixBlendMode: 'overlay',
        pointerEvents: 'none',
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
        backgroundPosition: `${dx}px ${dy}px`,
      }}
    />
  );
};

/** Lignes de scan horizontales, fixes, très fines. */
export const LignesScan: React.FC<{ opacite?: number }> = ({
  opacite = 0.3,
}) => (
  <AbsoluteFill
    style={{
      opacity: opacite,
      pointerEvents: 'none',
      backgroundImage:
        'repeating-linear-gradient(to bottom, rgba(0,0,0,0.55) 0px, rgba(0,0,0,0.55) 1px, transparent 1px, transparent 3px)',
    }}
  />
);

/** Assombrissement des bords, pour concentrer le regard au centre. */
export const Vignettage: React.FC<{ force?: number }> = ({ force = 0.72 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,${force}) 100%)`,
    }}
  />
);

/**
 * Cadre néon jaune. L'épaisseur et la lueur suivent `intensite` (0 → 1),
 * ce qui permet de le faire pulser sur chaque temps.
 */
export const CadreNeon: React.FC<{ intensite: number; marge?: number }> = ({
  intensite,
  marge = 28,
}) => {
  if (intensite <= 0.01) return null;
  return (
    <AbsoluteFill style={{ padding: marge, pointerEvents: 'none' }}>
      <div
        style={{
          flex: 1,
          border: `${1 + intensite * 3}px solid ${COULEURS.jaune}`,
          opacity: 0.25 + intensite * 0.6,
          boxShadow: `0 0 ${12 + intensite * 40}px rgba(255,197,1,${
            0.2 + intensite * 0.45
          }), inset 0 0 ${10 + intensite * 30}px rgba(255,197,1,${
            intensite * 0.22
          })`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Flash plein écran, utilisé sur les temps forts. */
export const Flash: React.FC<{ intensite: number; couleur?: string }> = ({
  intensite,
  couleur = COULEURS.blanc,
}) => {
  if (intensite <= 0.01) return null;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: couleur,
        opacity: intensite,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
      }}
    />
  );
};
