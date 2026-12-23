import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BEAT, cadragePhoto, COULEURS, MOTS_CLES, PHOTOS, t } from '../config';
import { Flash, Grain, LignesScan, Vignettage } from '../effets/Texture';
import { GlitchRGB } from '../effets/GlitchRGB';
import { POLICE_TITRE } from '../polices';
import { PHOTOS_UTILISEES } from './Drop';

/** Chaque mot tient 3 temps ; le dernier en tient 4, pour poser la suite. */
const DUREES = [3, 3, 3, 3, 4];
const DEPARTS = DUREES.reduce<number[]>((acc, _, i) => {
  acc.push(i === 0 ? 0 : acc[i - 1] + DUREES[i - 1]);
  return acc;
}, []);

const Mot: React.FC<{ mot: string; index: number; duree: number }> = ({
  mot,
  index,
  duree,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const paysage = width > height;
  const longueur = duree * BEAT;

  // Le mot claque à l'arrivée : ressort serré, sans rebond mou.
  const impact = spring({
    frame,
    fps,
    config: { damping: 15, mass: 0.6, stiffness: 190 },
    durationInFrames: Math.round(BEAT * 1.6),
  });

  const echelle = interpolate(impact, [0, 1], [1.5, 1]);
  const opacite = interpolate(frame, [0, 3], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // Il repart en se resserrant juste avant la coupe suivante.
  const sortie = interpolate(frame, [longueur - 4, longueur], [1, 0.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Glitch sur les deux premières frames seulement.
  const glitch = interpolate(frame, [0, 3], [1, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });

  // Fond : une photo du lot, en noir et blanc très sombre, qui dérive.
  const photo = PHOTOS[(PHOTOS_UTILISEES + index) % PHOTOS.length];
  const deriveFond = interpolate(frame, [0, longueur], [1.22, 1.3]);

  // Le mot alterne blanc plein et jaune en contour : le contraste tient
  // l'attention sur huit secondes de texte.
  const enContour = index % 2 === 1;

  const corps = paysage
    ? Math.min(width * 0.155, (width * 0.92) / Math.max(6, mot.length) * 1.55)
    : Math.min(width * 0.26, (width * 0.9) / Math.max(5, mot.length) * 1.75);

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.noir }}>
      <AbsoluteFill style={{ opacity: 0.36 }}>
        <Img
          src={staticFile(`photos/${photo}`)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: cadragePhoto(photo, width, height),
            transform: `scale(${deriveFond})`,
            filter: 'grayscale(1) contrast(1.4) brightness(0.55)',
          }}
        />
      </AbsoluteFill>

      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 70% 50% at 50% 50%, rgba(255,197,1,0.1) 0%, transparent 72%)',
        }}
      />

      <GlitchRGB force={glitch * 0.75} amplitude={paysage ? 30 : 20}>
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: opacite,
          }}
        >
          <div
            style={{
              fontFamily: POLICE_TITRE,
              fontSize: corps,
              lineHeight: 0.9,
              letterSpacing: '0.03em',
              transform: `scale(${echelle * sortie})`,
              color: enContour ? 'transparent' : COULEURS.blanc,
              WebkitTextStroke: enContour
                ? `${paysage ? 3 : 4}px ${COULEURS.jaune}`
                : undefined,
              textShadow: enContour
                ? `0 0 ${34 * impact}px rgba(255,197,1,0.5)`
                : `0 0 ${26 * impact}px rgba(255,197,1,0.35)`,
              whiteSpace: 'nowrap',
            }}
          >
            {mot}
          </div>
        </AbsoluteFill>
      </GlitchRGB>

      {/* Barre jaune qui balaie sous le mot, une fois par plan. */}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div
          style={{
            marginTop: corps * 1.02,
            height: paysage ? 4 : 6,
            width: interpolate(frame, [2, Math.round(BEAT * 1.4)], [0, corps * 2.1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.cubic),
            }),
            backgroundColor: COULEURS.jaune,
            boxShadow: '0 0 22px rgba(255,197,1,0.75)',
            opacity: sortie,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Mots-clés — 16 temps (8 s). Un mot plein écran par temps fort : ce que
 * Face2Flow couvre, dit en cinq mots.
 */
export const MotsCles: React.FC = () => {
  const frame = useCurrentFrame();

  const dansLaMesure = (frame / BEAT) % 4;
  const flash =
    dansLaMesure < 0.18
      ? interpolate(dansLaMesure, [0, 0.18], [0.22, 0], {
          extrapolateRight: 'clamp',
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.noir }}>
      {MOTS_CLES.map((mot, i) => (
        <Sequence
          key={mot}
          from={t(DEPARTS[i])}
          durationInFrames={t(DUREES[i])}
          layout="none"
        >
          <Mot mot={mot} index={i} duree={DUREES[i]} />
        </Sequence>
      ))}
      <LignesScan opacite={0.26} />
      <Grain opacite={0.16} />
      <Vignettage force={0.7} />
      <Flash intensite={flash} couleur={COULEURS.jaune} />
    </AbsoluteFill>
  );
};
