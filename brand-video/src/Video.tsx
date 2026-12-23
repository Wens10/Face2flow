import React from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Sequence,
  staticFile,
  useVideoConfig,
} from 'remotion';
import {
  COULEURS,
  DUREE_SANS_FIN,
  FICHIER_MUSIQUE,
  SCENES,
  t,
} from './config';
import { policesPretes } from './polices';
import { Ouverture } from './scenes/Ouverture';
import { Drop } from './scenes/Drop';
import { MotsCles } from './scenes/MotsCles';
import { Accroches } from './scenes/Accroches';
import { Fin } from './scenes/Fin';
import { FiltresGlitch } from './effets/GlitchRGB';

export type ProprietesVideo = {
  /** Faux pour la version réutilisable en intro : le montage s'arrête avant la carte de fin. */
  avecCarteFin: boolean;
  /** Mettre à faux pour exporter une version strictement muette. */
  avecMusique: boolean;
};

/**
 * Attend que les polices soient réellement chargées avant de laisser Remotion
 * rendre la moindre frame. Sans cela, les premières secondes s'exportent dans
 * la police de secours.
 */
const useAttendrePolices = () => {
  const [poignee] = React.useState(() =>
    delayRender('Chargement des polices Face2Flow'),
  );

  React.useEffect(() => {
    policesPretes()
      .then(() => continueRender(poignee))
      .catch(() => continueRender(poignee));
  }, [poignee]);
};

/**
 * La vidéo de marque Face2Flow.
 *
 * Tout le montage est calé sur le tempo défini dans config.ts : il suffit d'y
 * changer le BPM pour que chaque coupe se recale sur une autre musique.
 */
export const VideoF2F: React.FC<ProprietesVideo> = ({
  avecCarteFin,
  avecMusique,
}) => {
  useAttendrePolices();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: COULEURS.noir }}>
      {/* Les filtres SVG du glitch, montés une seule fois. */}
      <FiltresGlitch />

      {avecMusique && <PisteMusicale duree={durationInFrames} />}

      <Sequence
        from={t(SCENES.ouverture.debut)}
        durationInFrames={t(SCENES.ouverture.duree)}
        layout="none"
      >
        <Ouverture />
      </Sequence>

      <Sequence
        from={t(SCENES.drop.debut)}
        durationInFrames={t(SCENES.drop.duree)}
        layout="none"
      >
        <Drop />
      </Sequence>

      <Sequence
        from={t(SCENES.motsCles.debut)}
        durationInFrames={t(SCENES.motsCles.duree)}
        layout="none"
      >
        <MotsCles />
      </Sequence>

      <Sequence
        from={t(SCENES.accroches.debut)}
        durationInFrames={t(SCENES.accroches.duree)}
        layout="none"
      >
        <Accroches />
      </Sequence>

      {avecCarteFin && (
        <Sequence
          from={t(SCENES.fin.debut)}
          durationInFrames={t(SCENES.fin.duree)}
          layout="none"
        >
          <Fin />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/**
 * La musique, si elle existe.
 *
 * `public/music.mp3` n'est pas versionné : Wens y dépose le morceau de son
 * choix. Quand le fichier est absent, Remotion lèverait une erreur de
 * chargement — on vérifie donc sa présence avant de monter la balise, et la
 * vidéo s'exporte simplement sans audio.
 */
const PisteMusicale: React.FC<{ duree: number }> = ({ duree }) => {
  const [existe, setExiste] = React.useState<boolean | null>(null);
  const [poignee] = React.useState(() =>
    delayRender('Recherche de la musique'),
  );

  React.useEffect(() => {
    let annule = false;
    fetch(staticFile(FICHIER_MUSIQUE), { method: 'HEAD' })
      .then((r) => {
        if (!annule) setExiste(r.ok);
      })
      .catch(() => {
        if (!annule) setExiste(false);
      })
      .finally(() => continueRender(poignee));
    return () => {
      annule = true;
    };
  }, [poignee]);

  if (!existe) return null;

  return (
    <Audio
      src={staticFile(FICHIER_MUSIQUE)}
      // Le morceau est coupé net à la fin de la vidéo, avec une descente
      // d'une demi-seconde pour éviter le clic.
      volume={(f) =>
        f > duree - 15 ? Math.max(0, (duree - f) / 15) : f < 6 ? f / 6 : 1
      }
    />
  );
};

export { DUREE_SANS_FIN };
