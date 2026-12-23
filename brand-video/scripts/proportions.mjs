/**
 * Relève les proportions des photos de public/photos/ et les affiche au format
 * de la table PROPORTIONS de src/config.ts.
 *
 *   node scripts/proportions.mjs
 *
 * À lancer après avoir ajouté ou remplacé une photo : le cadrage des plans en
 * dépend, c'est lui qui évite de couper les visages.
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = path.dirname(fileURLToPath(import.meta.url));
const dossier = path.join(ici, '..', 'public', 'photos');

const fichiers = fs
  .readdirSync(dossier)
  .filter((f) => /\.(webp|jpe?g|png|avif)$/i.test(f))
  .sort();

console.log('export const PROPORTIONS: Record<string, number> = {');
for (const fichier of fichiers) {
  const { width, height } = await sharp(path.join(dossier, fichier)).metadata();
  const ratio = Number((width / height).toFixed(2));
  console.log(`  '${fichier}': ${ratio},`);
}
console.log('};');
