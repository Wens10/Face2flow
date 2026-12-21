import type { ClassValue } from 'clsx';
import clsx from 'clsx';

/** Fusionne des classes conditionnelles. */
export function cn(...classes: ClassValue[]) {
  return clsx(classes);
}

/** Transforme un titre en slug d'URL propre (accents et ponctuation retirés). */
export function slugifier(valeur: string) {
  return valeur
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 90);
}

const MOIS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

/** « 12 janvier 2026 » — formatage stable serveur/client, sans dépendance Intl. */
export function formaterDate(valeur: string | null | undefined) {
  if (!valeur) return '';
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getUTCDate()} ${MOIS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Date courte « 12.01.2026 » pour les légendes. */
export function formaterDateCourte(valeur: string | null | undefined) {
  if (!valeur) return '';
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return '';
  const jour = String(date.getUTCDate()).padStart(2, '0');
  const mois = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${jour}.${mois}.${date.getUTCFullYear()}`;
}

/** Temps de lecture approximatif, à partir du HTML de l'article. */
export function tempsDeLecture(html: string | null | undefined) {
  if (!html) return 1;
  const mots = html
    .replace(/<[^>]+>/g, ' ')
    .trim()
    .split(/\s+/).length;
  return Math.max(1, Math.round(mots / 220));
}

/** Retire les balises HTML — utile pour les meta descriptions. */
export function texteBrut(html: string | null | undefined, limite = 160) {
  if (!html) return '';
  const texte = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return texte.length > limite ? `${texte.slice(0, limite - 1)}…` : texte;
}

/**
 * Extrait l'identifiant d'une vidéo YouTube depuis n'importe quelle forme
 * d'URL (watch, youtu.be, embed, shorts). Renvoie null si ce n'en est pas une.
 */
export function idYoutube(url: string | null | undefined) {
  if (!url) return null;
  const motifs = [
    /youtube\.com\/watch\?(?:.*&)?v=([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/embed\/([\w-]{11})/,
    /youtube\.com\/shorts\/([\w-]{11})/,
  ];
  for (const motif of motifs) {
    const resultat = url.match(motif);
    if (resultat) return resultat[1];
  }
  return null;
}

/** Détecte un lien TikTok et renvoie son URL d'embed, sinon null. */
export function embedTiktok(url: string | null | undefined) {
  if (!url) return null;
  const resultat = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/);
  return resultat ? `https://www.tiktok.com/embed/v2/${resultat[1]}` : null;
}

/** Vrai si l'URL pointe vers un fichier vidéo lisible par <video>. */
export function estFichierVideo(url: string | null | undefined) {
  if (!url) return false;
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url);
}

/** Taille lisible : 52428800 → « 50 Mo ». */
export function tailleLisible(octets: number) {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
  return `${(octets / 1024 / 1024).toFixed(1)} Mo`;
}

/** Mélange déterministe d'un tableau (même ordre à chaque rendu). */
export function trierParOrdre<T extends { ordre: number }>(liste: T[]) {
  return [...liste].sort((a, b) => a.ordre - b.ordre);
}
