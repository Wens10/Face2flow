import React from 'react';
import { AbsoluteFill } from 'remotion';

/**
 * Séparation des canaux rouge et cyan, comme une vieille copie VHS.
 *
 * On empile trois copies du contenu : la couche du dessous décalée en rouge,
 * celle du milieu décalée en cyan, et l'originale par-dessus en fondu. Cela
 * reste du composite CSS pur — aucun shader, donc aucun coût au rendu.
 *
 * `force` vaut 0 (net) à 1 (décalage maximal).
 */
export const GlitchRGB: React.FC<{
  force: number;
  children: React.ReactNode;
  /** Décalage maximal en pixels, à force = 1. */
  amplitude?: number;
}> = ({ force, children, amplitude = 22 }) => {
  if (force <= 0.01) {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const d = force * amplitude;

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translateX(${-d}px)`,
          filter: 'url(#f2f-rouge)',
          mixBlendMode: 'screen',
          opacity: 0.85,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          transform: `translateX(${d}px)`,
          filter: 'url(#f2f-cyan)',
          mixBlendMode: 'screen',
          opacity: 0.85,
        }}
      >
        {children}
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 1 - force * 0.55 }}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Les deux filtres SVG dont GlitchRGB se sert. À monter une seule fois par
 * composition, n'importe où : un filtre SVG est global au document.
 */
export const FiltresGlitch: React.FC = () => (
  <svg
    width={0}
    height={0}
    style={{ position: 'absolute' }}
    aria-hidden="true"
  >
    <defs>
      {/* Ne garde que le rouge. */}
      <filter id="f2f-rouge" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="1 0 0 0 0
                  0 0 0 0 0
                  0 0 0 0 0
                  0 0 0 1 0"
        />
      </filter>
      {/* Ne garde que le vert et le bleu : le cyan complémentaire. */}
      <filter id="f2f-cyan" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0
                  0 1 0 0 0
                  0 0 1 0 0
                  0 0 0 1 0"
        />
      </filter>
    </defs>
  </svg>
);
