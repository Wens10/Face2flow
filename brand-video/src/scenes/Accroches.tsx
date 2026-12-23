import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ACCROCHES, BEAT, COULEURS, t } from '../config';
import { Flash, Grain, LignesScan, Vignettage } from '../effets/Texture';
import { POLICE_TITRE } from '../polices';

/**
 * Première accroche : « LA CULTURE PLUS PROCHE DE TOI ».
 * Les mots montent un par un, chacun sur un demi-temps.
 */
const AccrocheMontante: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const paysage = width > height;
  const mots = ACCROCHES.premiere.split(' ');

  const corps = paysage ? width * 0.072 : width * 0.1;

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/*
        Pas d'overflow caché ici : en vertical la phrase passe sur trois
        lignes, et la dernière se faisait couper. Les mots sont de toute
        façon invisibles avant leur arrivée, puisque leur opacité suit leur
        ressort.
      */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: `${corps * 0.16}px ${corps * 0.22}px`,
          maxWidth: '88%',
          padding: corps * 0.2,
        }}
      >
        {mots.map((mot, i) => {
          // Un mot par demi-temps.
          const arrivee = spring({
            frame: frame - Math.round(i * BEAT * 0.5),
            fps,
            config: { damping: 17, mass: 0.7, stiffness: 160 },
            durationInFrames: Math.round(BEAT * 1.4),
          });

          // « CULTURE » est le mot qui compte : il est le seul en jaune.
          const enAvant = mot === 'CULTURE';

          return (
            <span
              key={`${mot}-${i}`}
              style={{
                display: 'inline-block',
                fontFamily: POLICE_TITRE,
                fontSize: corps,
                lineHeight: 1,
                letterSpacing: '0.04em',
                color: enAvant ? COULEURS.jaune : COULEURS.blanc,
                opacity: arrivee,
                transform: `translateY(${(1 - arrivee) * corps * 0.9}px)`,
                textShadow: enAvant
                  ? '0 0 36px rgba(255,197,1,0.45)'
                  : undefined,
              }}
            >
              {mot}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Seconde accroche : « EXPRIME-TOI SANS FILTRE ».
 * Le texte apparaît en contour jaune, puis se remplit de jaune de gauche à
 * droite — la signature du média, elle doit rester à l'écran.
 */
const AccrocheRemplie: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const paysage = width > height;
  const lignes = ['EXPRIME-TOI', 'SANS FILTRE'];

  const corps = paysage ? width * 0.105 : width * 0.155;

  // Le remplissage balaie de gauche à droite sur deux temps.
  const remplissage = interpolate(
    frame,
    [Math.round(BEAT * 0.8), Math.round(BEAT * 3.2)],
    [0, 100],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.cubic),
    },
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div style={{ textAlign: 'center' }}>
        {lignes.map((ligne, i) => {
          const arrivee = spring({
            frame: frame - Math.round(i * BEAT * 0.4),
            fps,
            config: { damping: 18, mass: 0.7, stiffness: 150 },
            durationInFrames: Math.round(BEAT * 1.4),
          });

          return (
            <div key={ligne}>
              {/*
                Ce bloc est en inline-block : il se réduit à la largeur du
                texte. C'est indispensable, car la couche de remplissage est
                positionnée à left: 0 — dans un bloc pleine largeur, elle se
                décalerait par rapport au contour, qui est centré.
              */}
              <div
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  fontFamily: POLICE_TITRE,
                  fontSize: corps,
                  lineHeight: 1.02,
                  letterSpacing: '0.035em',
                  opacity: arrivee,
                  transform: `scale(${interpolate(arrivee, [0, 1], [0.86, 1])})`,
                }}
              >
                {/* Couche du dessous : le contour seul. */}
                <span
                  style={{
                    color: 'transparent',
                    WebkitTextStroke: `${paysage ? 2.5 : 3}px rgba(255,197,1,0.85)`,
                  }}
                >
                  {ligne}
                </span>
                {/* Couche du dessus : le jaune plein, révélé au fur et à mesure. */}
                <span
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    whiteSpace: 'nowrap',
                    color: COULEURS.jaune,
                    textShadow: '0 0 40px rgba(255,197,1,0.5)',
                    clipPath: `inset(0 ${100 - remplissage}% 0 0)`,
                  }}
                >
                  {ligne}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Accroches — 12 temps (6 s). Les deux phrases du média, reprises telles
 * quelles de l'ancien site.
 */
export const Accroches: React.FC = () => {
  const frame = useCurrentFrame();

  // Flash à la bascule entre les deux accroches (temps 6).
  const flash = interpolate(
    frame,
    [t(6) - 2, t(6), t(6) + 5],
    [0, 0.75, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.noir }}>
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 50% 50%, rgba(255,197,1,0.1) 0%, transparent 72%)',
        }}
      />
      <Sequence from={0} durationInFrames={t(6)} layout="none">
        <AccrocheMontante />
      </Sequence>
      <Sequence from={t(6)} durationInFrames={t(6)} layout="none">
        <AccrocheRemplie />
      </Sequence>
      <LignesScan opacite={0.26} />
      <Grain opacite={0.15} />
      <Vignettage force={0.68} />
      <Flash intensite={flash} couleur={COULEURS.jaune} />
    </AbsoluteFill>
  );
};
