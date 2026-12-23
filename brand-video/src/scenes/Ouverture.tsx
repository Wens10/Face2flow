import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { COULEURS, t } from '../config';
import { echelleLogo, FOV } from '../cadrage';
import { NuageLogo } from './NuageLogo';
import { Flash, Grain, LignesScan, Vignettage } from '../effets/Texture';

/**
 * Ouverture — 8 temps (4 s à 120 BPM).
 *
 *   temps 0 → 1   : noir, lignes de scan, une lueur qui monte
 *   temps 1 → 5,5 : les particules convergent et forment le logo
 *   temps 5,5 → 7 : le logo tient, tourne à peine, respire
 *   temps 7 → 8   : il explose vers la caméra, flash sur le temps fort
 */
export const Ouverture: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const formation = interpolate(frame, [t(0.8), t(5.4)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const dispersion = interpolate(frame, [t(7), t(8)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });

  // Rotation : un balayage lent qui s'arrête quand le logo est formé, puis
  // repart au moment de l'explosion.
  const rotation =
    interpolate(frame, [0, t(5.4)], [-0.55, 0], {
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }) + dispersion * 0.35;

  // La caméra recule très légèrement pendant toute la scène : le logo
  // « s'installe » au lieu d'être posé là.
  const z = interpolate(frame, [0, t(8)], [3.1, 3.9], {
    extrapolateRight: 'clamp',
  });

  // Respiration une fois le logo formé.
  const souffle =
    formation > 0.98 ? Math.sin((frame - t(5.4)) * 0.16) * 0.012 : 0;

  // Flash sur le temps 7 : la coupe vers le drop.
  const flash = interpolate(frame, [t(7) - 2, t(7), t(7) + 5], [0, 0.9, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Halo jaune au sol, qui grandit avec la formation.
  const halo = formation * 0.5 + (frame > t(7) ? dispersion * 0.3 : 0);

  const apparition = interpolate(frame, [0, t(0.6)], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.noir }}>
      <AbsoluteFill
        style={{
          opacity: halo,
          background: `radial-gradient(ellipse 60% 45% at 50% 55%, rgba(255,197,1,0.17) 0%, transparent 70%)`,
        }}
      />

      <AbsoluteFill style={{ opacity: apparition }}>
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ fov: FOV, position: [0, 0, z + souffle] }}
          gl={{ antialias: true }}
          style={{ backgroundColor: 'transparent' }}
        >
          <NuageLogo
            avancement={formation}
            dispersion={dispersion}
            rotation={rotation}
            echelle={echelleLogo({
              width,
              height,
              z,
              fov: FOV,
              // Le logo est très large : en paysage il remplit vite l'image,
              // alors qu'en vertical il faut le pousser pour qu'il pèse.
              part: width > height ? 0.66 : 0.92,
            })}
            taillePoint={0.03}
          />
        </ThreeCanvas>
      </AbsoluteFill>

      <LignesScan opacite={0.2} />
      <Grain opacite={0.2} />
      <Vignettage force={0.78} />
      <Flash intensite={flash} couleur={COULEURS.jaune} />
    </AbsoluteFill>
  );
};
