'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useMouvementReduit } from '@/lib/hooks';

/**
 * Révèle un texte lettre par lettre quand il entre dans le viewport.
 * Chaque caractère monte depuis le bas avec un léger décalage.
 *
 * Le texte complet reste présent dans le DOM pour les lecteurs d'écran
 * (aria-label sur le conteneur, caractères marqués aria-hidden).
 */
export default function TexteRevele({
  texte,
  className,
  decalage = 28,
  delai = 0,
  as: Composant = 'span',
}: {
  texte: string;
  className?: string;
  /** Décalage entre deux lettres, en ms. */
  decalage?: number;
  /** Attente avant le début, en ms. */
  delai?: number;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p' | 'div';
}) {
  const conteneur = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const mouvementReduit = useMouvementReduit();

  useEffect(() => {
    if (mouvementReduit) {
      setVisible(true);
      return;
    }

    const element = conteneur.current;
    if (!element) return;

    const observateur = new IntersectionObserver(
      (entrees) => {
        if (entrees[0]?.isIntersecting) {
          setVisible(true);
          observateur.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observateur.observe(element);
    return () => observateur.disconnect();
  }, [mouvementReduit]);

  const mots = texte.split(' ');
  let indexLettre = 0;

  return (
    <Composant
      ref={conteneur as never}
      className={cn('inline-block', className)}
      aria-label={texte}
    >
      {mots.map((mot, indexMot) => (
        <span key={`${mot}-${indexMot}`} className="inline-block whitespace-nowrap">
          {[...mot].map((lettre, i) => {
            const index = indexLettre++;
            return (
              <span
                key={`${lettre}-${i}`}
                aria-hidden="true"
                className="inline-block will-change-transform"
                style={{
                  transform: visible
                    ? 'translateY(0) rotateX(0deg)'
                    : 'translateY(0.7em) rotateX(-55deg)',
                  opacity: visible ? 1 : 0,
                  transition: mouvementReduit
                    ? 'none'
                    : `transform 520ms cubic-bezier(0.22,1,0.36,1) ${
                        delai + index * decalage
                      }ms, opacity 380ms ease ${delai + index * decalage}ms`,
                }}
              >
                {lettre}
              </span>
            );
          })}
          {indexMot < mots.length - 1 && (
            <span aria-hidden="true" className="inline-block">
              &nbsp;
            </span>
          )}
        </span>
      ))}
    </Composant>
  );
}
