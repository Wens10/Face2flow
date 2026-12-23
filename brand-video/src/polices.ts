/**
 * Polices de la vidéo, chargées depuis Google Fonts au démarrage du bundle.
 *
 * Anton : massive, condensée, très lisible en très grand — c'est la typo des
 * titres du site. Inter : tout le reste.
 *
 * `waitUntilDone()` est appelé par delayRender dans Video.tsx, pour qu'aucune
 * frame ne soit rendue avant que les polices soient réellement disponibles —
 * sinon la première seconde s'exporte en Times New Roman.
 */
import { loadFont as chargerAnton } from '@remotion/google-fonts/Anton';
import { loadFont as chargerInter } from '@remotion/google-fonts/Inter';

const anton = chargerAnton();
const inter = chargerInter();

export const POLICE_TITRE = anton.fontFamily;
export const POLICE_TEXTE = inter.fontFamily;

export const policesPretes = () =>
  Promise.all([anton.waitUntilDone(), inter.waitUntilDone()]);
