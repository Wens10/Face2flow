/**
 * ============================================================================
 *  FACE2FLOW — Réglages de la vidéo de marque
 * ============================================================================
 *  Toute la vidéo est montée sur un tempo. Changer le BPM ci-dessous suffit à
 *  recaler l'intégralité du montage sur un autre morceau : chaque coupe, chaque
 *  apparition de texte et chaque flash est exprimé en temps musicaux, jamais en
 *  secondes figées.
 * ============================================================================
 */

/** Images par seconde. 30 est le standard TikTok / Reels / Shorts. */
export const FPS = 30;

/**
 * Tempo du morceau, en battements par minute.
 *
 * ⚠️ C'EST LE SEUL CHIFFRE À CHANGER pour recaler la vidéo sur ta musique.
 * Pour le trouver : tape le rythme sur https://www.all8.com/tools/bpm.htm
 * en écoutant ton morceau, ou lis-le dans ton logiciel de montage.
 *
 * Repères : drill/trap ≈ 140, afrobeat ≈ 100-110, rap FR ≈ 90-95,
 * house/amapiano ≈ 112-124.
 */
export const BPM = 120;

/** Durée d'un temps, en frames. À 120 BPM et 30 fps : 15 frames (0,5 s). */
export const BEAT = (FPS * 60) / BPM;

/** Durée d'une mesure (4 temps). À 120 BPM : 60 frames (2 s). */
export const MESURE = BEAT * 4;

/** Convertit un nombre de temps en frames. `t(8)` = 8 temps. */
export const t = (temps: number) => Math.round(temps * BEAT);

/**
 * Découpage en temps musicaux. Total : 60 temps = 30 s à 120 BPM.
 *
 *   ┌─ 0 ──────── 8 ─────────── 24 ─────────── 40 ──── 52 ──── 60
 *   │  ouverture  │   drop      │  mots-clés   │ accroches │ fin │
 */
export const SCENES = {
  /** Le logo se forme en particules 3D jaunes. */
  ouverture: { debut: 0, duree: 8 },
  /** Montage photo, une coupe par temps. */
  drop: { debut: 8, duree: 16 },
  /** Un mot plein écran par temps et demi. */
  motsCles: { debut: 24, duree: 16 },
  /** Les deux accroches du média, en texte cinétique. */
  accroches: { debut: 40, duree: 12 },
  /** Carte de fin : logo + réseaux. */
  fin: { debut: 52, duree: 8 },
} as const;

/** Durée totale de la vidéo, en frames. */
export const DUREE_TOTALE = t(SCENES.fin.debut + SCENES.fin.duree);

/** Durée de la version « sans texte final », pour réutiliser la vidéo en intro. */
export const DUREE_SANS_FIN = t(SCENES.fin.debut);

// ─────────────────────────────── Identité ──────────────────────────────────

export const COULEURS = {
  noir: '#000000',
  noirProfond: '#0a0a0a',
  jaune: '#FFC501',
  jauneDoux: '#e4b531',
  or: '#FFD700',
  blanc: '#ffffff',
  gris: '#aaaaaa',
} as const;

// ──────────────────────────────── Contenu ──────────────────────────────────

/** Un mot par temps fort, pendant la montée. */
export const MOTS_CLES = [
  'CULTURE',
  'MUSIQUE',
  'MODE',
  'BUSINESS',
  'DIASPORA',
] as const;

/** Les deux accroches du média, reprises telles quelles de l'ancien site. */
export const ACCROCHES = {
  premiere: 'LA CULTURE PLUS PROCHE DE TOI',
  seconde: 'EXPRIME-TOI SANS FILTRE',
} as const;

/** Les réseaux, affichés sur la carte de fin. */
export const RESEAUX = [
  { plateforme: 'TikTok', compte: '@face2flow' },
  { plateforme: 'Instagram', compte: '@face2flow' },
  { plateforme: 'YouTube', compte: '@FACE2FLOW' },
] as const;

export const SITE = 'face2flow.vercel.app';

/**
 * Les photos du montage, dans l'ordre de passage.
 *
 * Choix assumé : **uniquement les trois co-fondateurs**. Aucun invité, aucun
 * talent, aucune photo d'événement — chaque image montre Mike, Wens ou Walace,
 * seuls, à deux ou tous les trois. Chacun des trois revient le même nombre de
 * fois, et la photo de groupe ouvre le montage.
 *
 * L'ordre alterne volontairement : groupe → Wens → Mike → Walace → groupe…
 * pour qu'aucun ne paraisse passer avant les autres.
 *
 * Les 16 premières alimentent le montage, les suivantes servent de fond aux
 * mots-clés. Fichiers dans public/photos/ : pour en changer, dépose les
 * tiennes et modifie cette liste.
 */
export const PHOTOS = [
  'les-fondateurs.webp', // les trois
  'dsc08730.webp', // Wens
  'dsc08748.webp', // Mike
  'moment-dsc08754.webp', // Walace
  'dsc08743.webp', // les trois
  'dsc08816.webp', // Wens, noir et blanc
  'moment-dsc08749.webp', // Mike, noir et blanc
  'dsc08761.webp', // Walace
  'dsc08798.webp', // Wens et Walace
  'wens-president-et-responsable-developpement-web-et-app-co-fondateurs.webp',
  'mike-responsable-technique-et-visuel-co-fondateurs.webp',
  'walace-responsable-reseau-socio-et-montage-video-co-fondateurs.webp',
  'dsc08744.webp', // les trois
  'dsc08721.webp', // Wens
  'dsc08752.webp', // Mike
  'moment-dsc08799.webp', // Wens et Walace, noir et blanc
  // À partir d'ici : les fonds des mots-clés.
  'dsc08746.webp', // les trois
  'mr-wens.webp', // Wens
  'wens.webp', // Wens
] as const;

/**
 * Proportions de chaque photo (largeur ÷ hauteur), relevées sur les fichiers.
 *
 * Elles servent à cadrer : une photo verticale (0,67) placée dans une image
 * 16/9 perd les deux tiers de sa hauteur, et un recadrage centré décapiterait
 * le sujet. On connaît donc le format à l'avance plutôt que de le mesurer au
 * rendu, ce qui éviterait de retarder 900 frames pour trois divisions.
 *
 * Après avoir changé une photo : `node scripts/proportions.mjs` remet cette
 * table à jour.
 */
export const PROPORTIONS: Record<string, number> = {
  'les-fondateurs.webp': 1.36,
  'dsc08730.webp': 1.04,
  'dsc08748.webp': 1.5,
  'moment-dsc08754.webp': 1.5,
  'dsc08743.webp': 1.5,
  'dsc08816.webp': 0.78,
  'moment-dsc08749.webp': 1.5,
  'dsc08761.webp': 1.5,
  'dsc08798.webp': 0.67,
  'wens-president-et-responsable-developpement-web-et-app-co-fondateurs.webp': 0.89,
  'mike-responsable-technique-et-visuel-co-fondateurs.webp': 0.74,
  'walace-responsable-reseau-socio-et-montage-video-co-fondateurs.webp': 0.77,
  'dsc08744.webp': 1.5,
  'dsc08721.webp': 1.5,
  'dsc08752.webp': 1.5,
  'moment-dsc08799.webp': 0.67,
  'dsc08746.webp': 1.5,
  'mr-wens.webp': 0.79,
  'wens.webp': 0.75,
};

/**
 * Où caler la photo dans son cadre, pour garder les visages.
 *
 * Quand le cadre est plus large que la photo, c'est la hauteur qui est
 * rognée : on remonte alors le point de cadrage vers le tiers supérieur, là
 * où se trouvent les têtes sur toutes nos photos de plateau. Quand c'est la
 * largeur qui est rognée, on reste centré — les sujets sont au milieu.
 */
export const cadragePhoto = (
  fichier: string,
  largeurCadre: number,
  hauteurCadre: number,
) => {
  const photo = PROPORTIONS[fichier] ?? 1.5;
  const cadre = largeurCadre / hauteurCadre;
  if (photo >= cadre) return 'center center';
  // Plus la photo est verticale par rapport au cadre, plus on remonte.
  const exces = cadre / photo; // > 1
  const hauteurVisible = 1 / exces;
  // On vise le point situé à 34 % du haut de la photo.
  const position = Math.min(
    0.5,
    Math.max(0, (0.34 - hauteurVisible / 2) / (1 - hauteurVisible)),
  );
  return `center ${Math.round(position * 100)}%`;
};

/**
 * Nom du fichier musical, cherché dans public/.
 * S'il est absent, la vidéo s'exporte simplement sans audio.
 */
export const FICHIER_MUSIQUE = 'music.mp3';
