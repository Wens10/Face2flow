import React from 'react';
import { Composition } from 'remotion';
import { DUREE_SANS_FIN, DUREE_TOTALE, FPS } from './config';
import { VideoF2F, type ProprietesVideo } from './Video';

/**
 * Les compositions exportables.
 *
 *   F2F-Vertical           1080×1920 — TikTok, Reels, Shorts
 *   F2F-Horizontal         1920×1080 — YouTube, site
 *   F2F-Vertical-Intro     idem, sans la carte de fin (réutilisable en intro)
 *   F2F-Horizontal-Intro   idem
 *
 * Rendu : `npm run rendu` exporte les quatre d'un coup dans out/.
 */
export const RemotionRoot: React.FC = () => {
  const communes = {
    component: VideoF2F,
    fps: FPS,
  } as const;

  return (
    <>
      <Composition
        {...communes}
        id="F2F-Vertical"
        width={1080}
        height={1920}
        durationInFrames={DUREE_TOTALE}
        defaultProps={
          { avecCarteFin: true, avecMusique: true } satisfies ProprietesVideo
        }
      />

      <Composition
        {...communes}
        id="F2F-Horizontal"
        width={1920}
        height={1080}
        durationInFrames={DUREE_TOTALE}
        defaultProps={
          { avecCarteFin: true, avecMusique: true } satisfies ProprietesVideo
        }
      />

      {/*
        Versions sans la carte de fin : elles s'arrêtent sur « EXPRIME-TOI
        SANS FILTRE », ce qui permet de les enchaîner avec autre chose ou de
        s'en servir d'intro. Exportées sans musique, pour être posées sous
        une autre bande-son.
      */}
      <Composition
        {...communes}
        id="F2F-Vertical-Intro"
        width={1080}
        height={1920}
        durationInFrames={DUREE_SANS_FIN}
        defaultProps={
          { avecCarteFin: false, avecMusique: false } satisfies ProprietesVideo
        }
      />

      <Composition
        {...communes}
        id="F2F-Horizontal-Intro"
        width={1920}
        height={1080}
        durationInFrames={DUREE_SANS_FIN}
        defaultProps={
          { avecCarteFin: false, avecMusique: false } satisfies ProprietesVideo
        }
      />
    </>
  );
};
