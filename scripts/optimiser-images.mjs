/**
 * Conversion des photos sources (dossier `photos/`, ≈490 Mo) en visuels
 * optimisés pour le web dans `public/images/`.
 *
 *   node scripts/optimiser-images.mjs            → ne traite que le nouveau
 *   node scripts/optimiser-images.mjs --force    → retraite tout
 *
 * Pour chaque photo on produit :
 *   public/images/<slug>.webp          largeur max 2000 px  (affichage)
 *   public/images/<slug>.avif          largeur max 2000 px  (si le gain est réel)
 *   public/images/thumbs/<slug>.webp   largeur max 800 px   (carrousel 3D, cartes)
 *
 * Et un manifeste `content/images-manifest.json` contenant pour chaque image
 * son slug, ses dimensions et un `blurDataURL` minuscule servant de placeholder
 * à next/image. Les noms de fichiers sont normalisés : plus d'espaces,
 * de parenthèses ni d'accents.
 */

import { readdir, stat, mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(__dirname, '..');
const SOURCE = path.join(RACINE, 'photos');
const SORTIE = path.join(RACINE, 'public', 'images');
const SORTIE_THUMBS = path.join(SORTIE, 'thumbs');
const MANIFESTE = path.join(RACINE, 'content', 'images-manifest.json');

const LARGEUR_MAX = 2000;
const LARGEUR_THUMB = 800;
const FORCE = process.argv.includes('--force');

const EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

/** Dossier des photos de tournage, dont le nom contient des espaces. */
const DOSSIER_MOMENTS = 'moments pendants les tournages F2F';

/** Normalise un nom de fichier en slug propre et stable. */
function slugifier(valeur) {
  return valeur
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // accents
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

/** Parcourt récursivement un dossier et renvoie les chemins d'images. */
async function listerImages(dossier, base = '') {
  const entrees = await readdir(dossier, { withFileTypes: true });
  const resultats = [];

  for (const entree of entrees) {
    const chemin = path.join(dossier, entree.name);
    const relatif = base ? path.join(base, entree.name) : entree.name;

    if (entree.isDirectory()) {
      resultats.push(...(await listerImages(chemin, relatif)));
    } else if (EXTENSIONS.has(path.extname(entree.name).toLowerCase())) {
      resultats.push({ chemin, relatif });
    }
  }

  return resultats;
}

/**
 * Construit le slug de sortie. Les photos de tournage sont préfixées
 * `moment-` pour être repérables facilement côté site et côté admin.
 */
function slugDeSortie(relatif) {
  const dossier = path.dirname(relatif);
  const nom = path.basename(relatif, path.extname(relatif));
  const estMoment = dossier.includes(DOSSIER_MOMENTS);
  const base = slugifier(nom);
  return estMoment ? `moment-${base}` : base;
}

async function main() {
  if (!existsSync(SOURCE)) {
    console.error(`Dossier source introuvable : ${SOURCE}`);
    process.exit(1);
  }

  await mkdir(SORTIE, { recursive: true });
  await mkdir(SORTIE_THUMBS, { recursive: true });
  await mkdir(path.dirname(MANIFESTE), { recursive: true });

  const images = await listerImages(SOURCE);
  console.log(`${images.length} image(s) trouvée(s) dans photos/\n`);

  /** @type {Record<string, any>} */
  let manifeste = {};
  if (existsSync(MANIFESTE) && !FORCE) {
    try {
      manifeste = JSON.parse(await readFile(MANIFESTE, 'utf8'));
    } catch {
      manifeste = {};
    }
  }

  const slugsVus = new Map();
  let traitees = 0;
  let ignorees = 0;
  let octetsSource = 0;
  let octetsSortie = 0;

  for (const { chemin, relatif } of images) {
    let slug = slugDeSortie(relatif);

    // Collision de slug (ex. taffotins2.jpg et taffotins2.png) → suffixe
    if (slugsVus.has(slug)) {
      const n = slugsVus.get(slug) + 1;
      slugsVus.set(slug, n);
      slug = `${slug}-${n}`;
    } else {
      slugsVus.set(slug, 1);
    }

    const infosFichier = await stat(chemin);
    octetsSource += infosFichier.size;

    const cibleWebp = path.join(SORTIE, `${slug}.webp`);
    const cibleAvif = path.join(SORTIE, `${slug}.avif`);
    const cibleThumb = path.join(SORTIE_THUMBS, `${slug}.webp`);

    const dejaFait =
      !FORCE &&
      manifeste[slug] &&
      manifeste[slug].sourceSize === infosFichier.size &&
      existsSync(cibleWebp) &&
      existsSync(cibleThumb);

    if (dejaFait) {
      ignorees += 1;
      continue;
    }

    try {
      const entree = sharp(chemin, { failOn: 'none' }).rotate();
      const meta = await entree.metadata();
      const aDeLaTransparence = Boolean(meta.hasAlpha);

      const redimensionne = (largeur) =>
        sharp(chemin, { failOn: 'none' })
          .rotate()
          .resize({
            width: largeur,
            withoutEnlargement: true,
            fit: 'inside',
          });

      // WebP principal
      const infoWebp = await redimensionne(LARGEUR_MAX)
        .webp({ quality: 80, effort: 5, alphaQuality: 100 })
        .toFile(cibleWebp);

      // Miniature (textures du carrousel 3D, cartes, grilles)
      await redimensionne(LARGEUR_THUMB)
        .webp({ quality: 72, effort: 5, alphaQuality: 100 })
        .toFile(cibleThumb);

      // AVIF : plus lent, mais nettement plus léger sur les photos.
      // On le saute pour les images à transparence (support plus capricieux).
      let infoAvif = null;
      if (!aDeLaTransparence) {
        infoAvif = await redimensionne(LARGEUR_MAX)
          .avif({ quality: 50, effort: 4 })
          .toFile(cibleAvif);
      }

      // Placeholder flou en base64 (16 px de large)
      const tampon = await redimensionne(16).webp({ quality: 40 }).toBuffer();
      const blurDataURL = `data:image/webp;base64,${tampon.toString('base64')}`;

      octetsSortie += infoWebp.size + (infoAvif?.size ?? 0);

      manifeste[slug] = {
        slug,
        source: relatif.split(path.sep).join('/'),
        sourceSize: infosFichier.size,
        src: `/images/${slug}.webp`,
        avif: infoAvif ? `/images/${slug}.avif` : null,
        thumb: `/images/thumbs/${slug}.webp`,
        width: infoWebp.width,
        height: infoWebp.height,
        hasAlpha: aDeLaTransparence,
        isMoment: relatif.includes(DOSSIER_MOMENTS),
        blurDataURL,
      };

      traitees += 1;
      process.stdout.write(
        `✓ ${slug} (${infoWebp.width}×${infoWebp.height})            \r`,
      );
    } catch (erreur) {
      console.warn(`\n✗ Échec sur ${relatif} : ${erreur.message}`);
    }
  }

  // Tri alphabétique pour un manifeste stable d'un run à l'autre
  const trie = Object.fromEntries(
    Object.entries(manifeste).sort(([a], [b]) => a.localeCompare(b)),
  );

  await writeFile(MANIFESTE, `${JSON.stringify(trie, null, 2)}\n`, 'utf8');

  const mo = (o) => (o / 1024 / 1024).toFixed(1);
  console.log(`\n\nTerminé.`);
  console.log(`  ${traitees} image(s) converties, ${ignorees} déjà à jour.`);
  if (traitees > 0) {
    console.log(
      `  Source traitée : ${mo(octetsSource)} Mo → sortie : ${mo(octetsSortie)} Mo`,
    );
  }
  console.log(`  Manifeste : content/images-manifest.json`);
}

main().catch((erreur) => {
  console.error(erreur);
  process.exit(1);
});
