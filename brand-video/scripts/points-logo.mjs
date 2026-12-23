/**
 * Transforme le logo Face2Flow en nuage de points, utilisé par la scène
 * d'ouverture (le logo se forme en particules 3D jaunes).
 *
 * Lancer après tout changement du logo :
 *   node scripts/points-logo.mjs
 *
 * Produit src/points-logo.json : un tableau plat [x, y, lum, x, y, lum, …]
 * où x et y sont centrés dans [-1, 1] et lum vaut la luminance du pixel
 * (0 → sombre, 1 → clair), ce qui permet de teinter les particules.
 *
 * On échantillonne au build plutôt qu'au rendu : c'est déterministe, et
 * aucune lecture de pixel n'a lieu pendant les 900 frames de la vidéo.
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.join(ici, '..');

// Résolution d'échantillonnage. 460 colonnes donnent ~8 000 points : assez
// dense pour que le logo soit lisible, assez léger pour rester fluide.
const LARGEUR = 460;
const SEUIL = 42; // en dessous, le pixel est considéré comme du fond noir

const source = path.join(racine, 'public', 'logo.png');

const image = sharp(source).removeAlpha().resize(LARGEUR, null, { fit: 'inside' });
const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });

const points = [];
const { width: w, height: h, channels } = info;

for (let y = 0; y < h; y++) {
  for (let x = 0; x < w; x++) {
    const i = (y * w + x) * channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (lum < SEUIL) continue;

    // Coordonnées brutes en pixels : elles seront recentrées plus bas.
    points.push(x, y, Math.min(1, lum / 255));
  }
}

/*
 * Le logo n'occupe pas tout le carré de l'image source : il est posé un peu
 * à droite et au milieu, entouré de noir. Si on se contentait de centrer sur
 * l'image, le nuage apparaîtrait décalé à l'écran. On recentre donc sur la
 * boîte englobante des points retenus, et on normalise pour que le logo
 * remplisse [-1, 1] en largeur, ratio préservé.
 */
let minX = Infinity;
let maxX = -Infinity;
let minY = Infinity;
let maxY = -Infinity;

for (let i = 0; i < points.length; i += 3) {
  minX = Math.min(minX, points[i]);
  maxX = Math.max(maxX, points[i]);
  minY = Math.min(minY, points[i + 1]);
  maxY = Math.max(maxY, points[i + 1]);
}

const largeur = maxX - minX;
const hauteur = maxY - minY;
const centreX = (minX + maxX) / 2;
const centreY = (minY + maxY) / 2;

for (let i = 0; i < points.length; i += 3) {
  points[i] = ((points[i] - centreX) / largeur) * 2;
  // L'axe Y de l'image descend, celui de three.js monte.
  points[i + 1] = -((points[i + 1] - centreY) / largeur) * 2;
}

const sortie = path.join(racine, 'src', 'points-logo.json');
fs.writeFileSync(sortie, JSON.stringify(points.map((v) => Number(v.toFixed(4)))));

console.log(
  `${points.length / 3} points écrits dans src/points-logo.json ` +
    `(source ${w}×${h}, seuil ${SEUIL}, ` +
    `logo ${largeur}×${hauteur} px recentré sur sa boîte englobante).`,
);
