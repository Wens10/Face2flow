import React, { useMemo } from 'react';
import * as THREE from 'three';
import { random } from 'remotion';
import points from '../points-logo.json';
import { COULEURS } from '../config';

/** [x, y, luminance] × N, produit par scripts/points-logo.mjs */
const DONNEES = points as number[];
const NB = DONNEES.length / 3;

/** Position d'arrivée de chaque particule : la forme du logo. */
const CIBLES = new Float32Array(NB * 3);
/** Position de départ : un nuage chaotique en orbite. */
const DEPARTS = new Float32Array(NB * 3);
/** Couleur de chaque particule, du jaune profond au blanc. */
const COULEURS_POINTS = new Float32Array(NB * 3);
/** Retard d'arrivée propre à chaque particule, pour une formation en vague. */
const RETARDS = new Float32Array(NB);

{
  const jaune = new THREE.Color(COULEURS.jaune);
  const or = new THREE.Color(COULEURS.or);
  const blanc = new THREE.Color(COULEURS.blanc);
  const teinte = new THREE.Color();

  for (let i = 0; i < NB; i++) {
    const x = DONNEES[i * 3];
    const y = DONNEES[i * 3 + 1];
    const lum = DONNEES[i * 3 + 2];

    // Cible : la forme du logo, large de 2 unités (le script la normalise
    // ainsi), avec une très légère épaisseur pour que la rotation révèle du
    // volume. L'échelle à l'écran est réglée par la prop `echelle`.
    CIBLES[i * 3] = x;
    CIBLES[i * 3 + 1] = y;
    CIBLES[i * 3 + 2] = (random(`z${i}`) - 0.5) * 0.07;

    // Départ : réparti sur une coquille sphérique, loin derrière la caméra.
    const theta = random(`t${i}`) * Math.PI * 2;
    const phi = Math.acos(2 * random(`p${i}`) - 1);
    const rayon = 2.6 + random(`r${i}`) * 5;
    DEPARTS[i * 3] = rayon * Math.sin(phi) * Math.cos(theta);
    DEPARTS[i * 3 + 1] = rayon * Math.sin(phi) * Math.sin(theta) * 0.8;
    DEPARTS[i * 3 + 2] = rayon * Math.cos(phi) * 0.5 - 1.2;

    // Les pixels clairs du logo (le texte blanc, le micro) virent au blanc ;
    // les pixels sombres restent dans les ors. Le résultat garde la lecture
    // du logo au lieu d'une masse uniformément jaune.
    teinte.copy(lum > 0.72 ? blanc : lum > 0.4 ? or : jaune);
    COULEURS_POINTS[i * 3] = teinte.r;
    COULEURS_POINTS[i * 3 + 1] = teinte.g;
    COULEURS_POINTS[i * 3 + 2] = teinte.b;

    // Les particules du bas arrivent légèrement après celles du haut.
    RETARDS[i] = random(`d${i}`) * 0.3 + (1 - (y + 1) / 2) * 0.12;
  }
}

/** Texture ronde et floue : c'est elle qui donne la lueur, sans shader. */
const faireHalo = () => {
  const taille = 64;
  const toile = document.createElement('canvas');
  toile.width = taille;
  toile.height = taille;
  const ctx = toile.getContext('2d');
  if (ctx) {
    const d = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, 'rgba(255,255,255,1)');
    d.addColorStop(0.25, 'rgba(255,255,255,0.75)');
    d.addColorStop(0.55, 'rgba(255,255,255,0.18)');
    d.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = d;
    ctx.fillRect(0, 0, taille, taille);
  }
  const texture = new THREE.CanvasTexture(toile);
  texture.needsUpdate = true;
  return texture;
};

const douceur = (v: number) => {
  const c = Math.min(1, Math.max(0, v));
  return c * c * (3 - 2 * c);
};

/**
 * Le logo Face2Flow en particules.
 *
 * `avancement` va de 0 (chaos total) à 1 (logo net). `dispersion` permet de
 * refaire exploser le nuage à la fin de la scène.
 */
export const NuageLogo: React.FC<{
  avancement: number;
  dispersion?: number;
  rotation?: number;
  taillePoint?: number;
  /** Facteur appliqué au nuage, qui mesure 2 unités de large au repos. */
  echelle?: number;
}> = ({
  avancement,
  dispersion = 0,
  rotation = 0,
  taillePoint = 0.045,
  echelle = 1,
}) => {
  const halo = useMemo(faireHalo, []);

  // Les positions sont recalculées à chaque frame : 8 000 points, c'est
  // négligeable, et cela évite tout état mutable entre deux rendus — ce qui
  // compte beaucoup ici, car Remotion rend les frames dans le désordre.
  const geometrie = useMemo(() => {
    const positions = new Float32Array(NB * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.BufferAttribute(COULEURS_POINTS, 3));
    return g;
  }, []);

  const positions = geometrie.getAttribute('position') as THREE.BufferAttribute;
  const tableau = positions.array as Float32Array;

  for (let i = 0; i < NB; i++) {
    // Chaque particule a son propre tempo : la formation se fait en vague.
    const local = douceur((avancement - RETARDS[i]) / (1 - RETARDS[i]));
    const k = Math.min(1, Math.max(0, local));

    for (let a = 0; a < 3; a++) {
      const j = i * 3 + a;
      const depart = DEPARTS[j];
      const cible = CIBLES[j];
      tableau[j] = depart + (cible - depart) * k;
    }

    if (dispersion > 0) {
      // Explosion finale : chacune repart dans sa direction d'origine.
      for (let a = 0; a < 3; a++) {
        const j = i * 3 + a;
        tableau[j] += (DEPARTS[j] - CIBLES[j]) * dispersion * 0.55;
      }
    }
  }
  positions.needsUpdate = true;

  return (
    <points
      geometry={geometrie}
      rotation={[0, rotation, 0]}
      scale={[echelle, echelle, echelle]}
    >
      <pointsMaterial
        /*
         * three.js exprime la taille d'un point en unités monde, sans tenir
         * compte du `scale` de l'objet : sans cette multiplication, agrandir
         * le nuage espacerait les points sans les grossir, et le logo
         * paraîtrait grillagé.
         */
        size={taillePoint * echelle}
        map={halo}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
        opacity={1}
      />
    </points>
  );
};
