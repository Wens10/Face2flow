import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BEAT, cadragePhoto, COULEURS, PHOTOS, t } from '../config';
import {
  CadreNeon,
  Flash,
  Grain,
  LignesScan,
  Vignettage,
} from '../effets/Texture';
import { GlitchRGB } from '../effets/GlitchRGB';

/**
 * Durée de chaque plan, en temps musicaux. Total : 16 temps.
 *
 * Le rythme n'est pas mécanique : des demi-temps se glissent en fin de mesure
 * pour accélérer, et les derniers plans tiennent un temps entier pour poser la
 * transition vers les mots-clés.
 */
const DUREES = [
  1, 1, 1, 1, // on installe : un plan par temps
  1, 1, 0.5, 0.5, // ça se resserre
  1, 0.5, 0.5, 1, // rafale
  1, 1, 2, 2, // on respire, puis coupe vers les mots-clés
];

// Garde-fou : la somme doit faire exactement les 16 temps de la scène, sinon
// la fin du drop s'exporterait en noir.
if (DUREES.reduce((a, b) => a + b, 0) !== 16) {
  throw new Error(
    `Drop : les plans totalisent ${DUREES.reduce((a, b) => a + b, 0)} temps au lieu de 16.`,
  );
}

/** Départ de chaque plan, en temps cumulés depuis le début de la scène. */
const DEPARTS = DUREES.reduce<number[]>((acc, _, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + DUREES[i - 1]);
  return acc;
}, []);

/** Un plan du montage : une photo, son zoom, son glitch d'entrée, son cadre. */
const Plan: React.FC<{ fichier: string; index: number; duree: number }> = ({
  fichier,
  index,
  duree,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const longueur = duree * BEAT;
  const avancement = Math.min(1, frame / longueur);
  const paysage = width > height;

  // Un plan sur deux zoome, l'autre dézoome : le montage respire au lieu de
  // pousser toujours dans le même sens.
  const sens = index % 2 === 0 ? 1 : -1;
  const zoom = 1.07 + sens * interpolate(avancement, [0, 1], [-0.05, 0.05]);

  // Léger panoramique, propre à chaque plan. Volontairement discret : au-delà,
  // les visages sortent du cadre sur les photos serrées.
  const panX = (random(`px${index}`) - 0.5) * 42 * avancement;
  const panY = (random(`py${index}`) - 0.5) * 26 * avancement;

  // Le glitch ne dure que les trois premières frames : c'est l'impact de la
  // coupe, pas un effet permanent.
  const glitch = interpolate(frame, [0, 3], [0.85, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // Le cadre néon claque à la coupe puis s'éteint.
  const neon = interpolate(frame, [0, 2, longueur * 0.6], [1, 0.55, 0.12], {
    extrapolateRight: 'clamp',
  });

  // Une image sur trois passe en noir et blanc contrasté : cela casse la
  // monotonie chromatique des photos de plateau, toutes très orangées.
  const monochrome = index % 3 === 2;

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.noir }}>
      <GlitchRGB force={glitch} amplitude={paysage ? 26 : 18}>
        <AbsoluteFill>
          <Img
            src={staticFile(`photos/${fichier}`)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: cadragePhoto(fichier, width, height),
              transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`,
              filter: monochrome
                ? 'grayscale(1) contrast(1.28) brightness(0.92)'
                : 'contrast(1.12) saturate(1.1) brightness(0.96)',
            }}
          />
        </AbsoluteFill>
      </GlitchRGB>

      {/* Dégradé de raccord : un soupçon de jaune en haut, du noir en bas. */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(255,197,1,0.06) 0%, transparent 35%, transparent 62%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      <CadreNeon intensite={neon} marge={paysage ? 34 : 24} />
      <Vignettage force={0.6} />
    </AbsoluteFill>
  );
};

/**
 * Drop — 16 temps (8 s). Le montage : une coupe sèche par temps, pas un seul
 * fondu, c'est ce qui donne l'impact. Tous les quatre temps, un flash blanc
 * marque le début de mesure.
 */
export const Drop: React.FC = () => {
  const frame = useCurrentFrame();

  // Flash sur chaque début de mesure (temps 0, 4, 8, 12).
  const dansLaMesure = (frame / BEAT) % 4;
  const flash =
    dansLaMesure < 0.22
      ? interpolate(dansLaMesure, [0, 0.22], [0.5, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.noir }}>
      {DUREES.map((duree, i) => (
        <Sequence
          key={i}
          from={t(DEPARTS[i])}
          durationInFrames={t(duree)}
          layout="none"
        >
          <Plan
            fichier={PHOTOS[i % PHOTOS.length]}
            index={i}
            duree={duree}
          />
        </Sequence>
      ))}
      <LignesScan opacite={0.22} />
      <Grain opacite={0.17} />
      <Flash intensite={flash} />
    </AbsoluteFill>
  );
};

/** Nombre de photos consommées par le drop, pour que la suite enchaîne. */
export const PHOTOS_UTILISEES = DUREES.length;
