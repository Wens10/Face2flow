/**
 * Calcule l'échelle à donner au nuage de points pour qu'il occupe la part
 * voulue de la largeur de l'image, quel que soit le format.
 *
 * Le logo Face2Flow est très large (environ 2,8 fois plus large que haut) :
 * en 1080×1920 il déborderait largement si on lui donnait la même échelle
 * qu'en 1920×1080. On part donc de la largeur réellement visible par la
 * caméra à la distance z, et on en prend le pourcentage souhaité.
 */
export const echelleLogo = ({
  width,
  height,
  z,
  fov,
  part = 0.86,
}: {
  width: number;
  height: number;
  /** Distance de la caméra au nuage. */
  z: number;
  /** Champ de vision vertical, en degrés. */
  fov: number;
  /** Part de la largeur de l'image occupée par le logo. */
  part?: number;
}) => {
  const hauteurVisible = 2 * z * Math.tan((fov * Math.PI) / 180 / 2);
  const largeurVisible = hauteurVisible * (width / height);
  // Le nuage mesure 2 unités de large au repos.
  return (largeurVisible * part) / 2;
};

/** Champ de vision commun aux deux scènes 3D. */
export const FOV = 46;
