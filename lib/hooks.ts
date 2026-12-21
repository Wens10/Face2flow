'use client';

import { useEffect, useState } from 'react';

/**
 * Vrai si la personne a demandé à réduire les animations dans son système.
 * Toutes les animations non essentielles doivent le respecter.
 */
export function useMouvementReduit() {
  const [reduit, setReduit] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduit(mq.matches);
    const ecouter = (e: MediaQueryListEvent) => setReduit(e.matches);
    mq.addEventListener('change', ecouter);
    return () => mq.removeEventListener('change', ecouter);
  }, []);

  return reduit;
}

/** Vrai en dessous du point de rupture indiqué (768 px par défaut). */
export function useEstMobile(largeur = 768) {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${largeur - 1}px)`);
    setMobile(mq.matches);
    const ecouter = (e: MediaQueryListEvent) => setMobile(e.matches);
    mq.addEventListener('change', ecouter);
    return () => mq.removeEventListener('change', ecouter);
  }, [largeur]);

  return mobile;
}

export type NiveauQualite = 'inconnu' | 'elevee' | 'reduite' | 'aucune';

/**
 * Évalue si l'appareil peut raisonnablement afficher de la 3D WebGL.
 *
 *   « elevee »  → WebGL disponible, écran large, assez de cœurs/mémoire
 *   « reduite » → WebGL disponible mais appareil modeste ou petit écran
 *   « aucune »  → pas de WebGL, ou mouvement réduit demandé
 *
 * Les composants 3D servent une version allégée en « reduite » et un repli
 * sans WebGL en « aucune ».
 */
export function useQualite3D(): NiveauQualite {
  const [niveau, setNiveau] = useState<NiveauQualite>('inconnu');
  const mouvementReduit = useMouvementReduit();

  useEffect(() => {
    if (mouvementReduit) {
      setNiveau('aucune');
      return;
    }

    // WebGL disponible ?
    let webgl = false;
    try {
      const canvas = document.createElement('canvas');
      webgl = Boolean(
        canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'),
      );
    } catch {
      webgl = false;
    }

    if (!webgl) {
      setNiveau('aucune');
      return;
    }

    const coeurs = navigator.hardwareConcurrency ?? 4;
    const memoire =
      (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const petitEcran = window.innerWidth < 900;
    const connexionLente = Boolean(
      (
        navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string };
        }
      ).connection?.saveData,
    );

    const modeste =
      coeurs <= 4 || memoire <= 4 || petitEcran || connexionLente;

    setNiveau(modeste ? 'reduite' : 'elevee');
  }, [mouvementReduit]);

  return niveau;
}

/**
 * Déclenche une seule fois quand l'élément entre dans le viewport.
 * Sert à ne monter les scènes 3D que lorsqu'on les approche.
 */
export function useVisibleUneFois<T extends Element>(marge = '220px') {
  const [ref, setRef] = useState<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref || visible) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observateur = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) {
          setVisible(true);
          observateur.disconnect();
        }
      },
      { rootMargin: marge },
    );

    observateur.observe(ref);
    return () => observateur.disconnect();
  }, [ref, visible, marge]);

  return [setRef, visible] as const;
}
