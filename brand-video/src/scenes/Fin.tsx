import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { BEAT, COULEURS, RESEAUX, SITE, t } from '../config';
import { echelleLogo, FOV } from '../cadrage';
import { NuageLogo } from './NuageLogo';
import { Grain, LignesScan, Vignettage } from '../effets/Texture';
import { POLICE_TEXTE, POLICE_TITRE } from '../polices';

/** Petits pictogrammes des réseaux, tracés au trait comme sur le site. */
const Picto: React.FC<{ nom: string; taille: number }> = ({ nom, taille }) => {
  const commun = {
    width: taille,
    height: taille,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: COULEURS.jaune,
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  if (nom === 'Instagram') {
    return (
      <svg {...commun}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1.1" fill={COULEURS.jaune} stroke="none" />
      </svg>
    );
  }
  if (nom === 'YouTube') {
    return (
      <svg {...commun}>
        <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
        <path d="M10.5 9.3l4.6 2.7-4.6 2.7z" />
      </svg>
    );
  }
  // TikTok : la note stylisée.
  return (
    <svg {...commun}>
      <path d="M14 3.5v10.3a3.6 3.6 0 1 1-3-3.55" />
      <path d="M14 3.5c.4 2.2 1.9 3.7 4.2 4" />
    </svg>
  );
};

/**
 * Carte de fin — 8 temps (4 s).
 *
 *   temps 0 → 2,5 : les particules se reforment en logo
 *   temps 2,5 → 6 : les réseaux montent un par un
 *   temps 6 → 8   : tout se stabilise, fondu au noir sur la dernière demi-mesure
 */
export const Fin: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const paysage = width > height;

  // Le logo se reforme, plus vite qu'à l'ouverture : on l'a déjà vu.
  const formation = interpolate(frame, [0, t(2.4)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  const rotation = interpolate(frame, [0, t(8)], [0.3, -0.08], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // Fondu au noir sur le dernier temps, pour que la boucle reparte proprement.
  const fondu = interpolate(frame, [t(7), t(8)], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const halo = formation * 0.55;
  const corpsReseau = paysage ? width * 0.019 : width * 0.034;

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.noir, opacity: fondu }}>
      <AbsoluteFill
        style={{
          opacity: halo,
          background:
            'radial-gradient(ellipse 60% 42% at 50% 42%, rgba(255,197,1,0.2) 0%, transparent 72%)',
        }}
      />

      {/* Le logo, en haut dans le cadre vertical, centré en paysage. */}
      <AbsoluteFill
        style={{
          transform: paysage
            ? 'translateY(-6%)'
            : `translateY(-${height * 0.1}px)`,
        }}
      >
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ fov: FOV, position: [0, 0, 3.4] }}
          gl={{ antialias: true }}
          style={{ backgroundColor: 'transparent' }}
        >
          <NuageLogo
            avancement={formation}
            rotation={rotation}
            echelle={echelleLogo({
              width,
              height,
              z: 3.4,
              fov: FOV,
              part: paysage ? 0.58 : 0.88,
            })}
            taillePoint={0.03}
          />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Les réseaux. */}
      <AbsoluteFill
        style={{
          justifyContent: 'flex-end',
          alignItems: 'center',
          paddingBottom: paysage ? height * 0.1 : height * 0.17,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: paysage ? 'row' : 'column',
            gap: paysage ? corpsReseau * 2.2 : corpsReseau * 0.85,
            alignItems: 'center',
          }}
        >
          {RESEAUX.map((reseau, i) => {
            const arrivee = spring({
              frame: frame - t(2.4) - Math.round(i * BEAT * 0.45),
              fps,
              config: { damping: 18, mass: 0.7, stiffness: 160 },
              durationInFrames: Math.round(BEAT * 1.4),
            });

            return (
              <div
                key={reseau.plateforme}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: corpsReseau * 0.5,
                  opacity: arrivee,
                  transform: `translateY(${(1 - arrivee) * corpsReseau * 1.2}px)`,
                }}
              >
                <Picto nom={reseau.plateforme} taille={corpsReseau * 1.25} />
                <span
                  style={{
                    fontFamily: POLICE_TEXTE,
                    fontWeight: 600,
                    fontSize: corpsReseau,
                    letterSpacing: '0.1em',
                    color: COULEURS.blanc,
                  }}
                >
                  {reseau.compte}
                </span>
              </div>
            );
          })}
        </div>

        {/* L'adresse du site, en dernier. */}
        {(() => {
          const arrivee = spring({
            frame: frame - t(4.4),
            fps,
            config: { damping: 20, mass: 0.8, stiffness: 150 },
            durationInFrames: Math.round(BEAT * 1.6),
          });
          return (
            <div
              style={{
                marginTop: corpsReseau * 1.6,
                paddingTop: corpsReseau * 0.9,
                borderTop: `1px solid rgba(255,197,1,${0.45 * arrivee})`,
                opacity: arrivee,
                fontFamily: POLICE_TITRE,
                fontSize: corpsReseau * 1.12,
                letterSpacing: '0.2em',
                color: COULEURS.jaune,
                textShadow: '0 0 26px rgba(255,197,1,0.4)',
              }}
            >
              {SITE.toUpperCase()}
            </div>
          );
        })()}
      </AbsoluteFill>

      <LignesScan opacite={0.3} />
      <Grain opacite={0.17} />
      <Vignettage force={0.76} />
    </AbsoluteFill>
  );
};
