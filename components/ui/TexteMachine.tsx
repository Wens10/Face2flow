'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useMouvementReduit } from '@/lib/hooks';

/**
 * Effet machine à écrire avec curseur clignotant : le texte s'écrit
 * caractère par caractère dès que l'élément entre dans le viewport
 * (ou dès que `actif` passe à true, pour l'enchaîner à une autre animation).
 *
 * Le texte complet est lisible par les lecteurs d'écran via aria-label.
 */
export default function TexteMachine({
  texte,
  className,
  vitesse = 36,
  delai = 0,
  actif,
  curseur = true,
}: {
  texte: string;
  className?: string;
  /** Millisecondes par caractère. */
  vitesse?: number;
  delai?: number;
  /** Si fourni, pilote le démarrage à la place de l'IntersectionObserver. */
  actif?: boolean;
  curseur?: boolean;
}) {
  const conteneur = useRef<HTMLSpanElement>(null);
  const [demarre, setDemarre] = useState(false);
  const [nbCaracteres, setNbCaracteres] = useState(0);
  const mouvementReduit = useMouvementReduit();

  // Démarrage : soit piloté par `actif`, soit à l'entrée dans le viewport
  useEffect(() => {
    if (actif !== undefined) {
      setDemarre(actif);
      return;
    }

    const element = conteneur.current;
    if (!element) return;

    const observateur = new IntersectionObserver(
      (entrees) => {
        if (entrees[0]?.isIntersecting) {
          setDemarre(true);
          observateur.disconnect();
        }
      },
      { threshold: 0.4 },
    );

    observateur.observe(element);
    return () => observateur.disconnect();
  }, [actif]);

  // Frappe
  useEffect(() => {
    if (!demarre) {
      setNbCaracteres(0);
      return;
    }

    if (mouvementReduit) {
      setNbCaracteres(texte.length);
      return;
    }

    let index = 0;
    let intervalle = 0;

    const depart = window.setTimeout(() => {
      intervalle = window.setInterval(() => {
        index += 1;
        setNbCaracteres(index);
        if (index >= texte.length) window.clearInterval(intervalle);
      }, vitesse);
    }, delai);

    return () => {
      window.clearTimeout(depart);
      window.clearInterval(intervalle);
    };
  }, [demarre, texte, vitesse, delai, mouvementReduit]);

  const fini = nbCaracteres >= texte.length;

  return (
    <span ref={conteneur} className={cn('inline', className)} aria-label={texte}>
      <span aria-hidden="true">{texte.slice(0, nbCaracteres)}</span>
      {curseur && !mouvementReduit && (
        <span
          aria-hidden="true"
          className={cn(
            'ml-0.5 inline-block w-[0.5ch] border-b-2 border-f2f-yellow align-baseline',
            fini ? 'opacity-0' : 'animate-blink',
          )}
          style={{ height: '1em' }}
        />
      )}
    </span>
  );
}
