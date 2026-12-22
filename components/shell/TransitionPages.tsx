'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useMouvementReduit } from '@/lib/hooks';

type Phase = 'repos' | 'couvre' | 'decouvre';

/** Durées en ms — le total reste dans la fourchette 400–700 ms du brief. */
const DUREE_COUVRE = 300;
const DUREE_DECOUVRE = 260;

/**
 * Transition de page futuriste : un rideau de bandes noires et jaunes balaie
 * l'écran de bas en haut, avec un glitch RGB rapide et une ligne de scan
 * horizontale, puis se retire sur la nouvelle page.
 *
 * Le composant intercepte les clics sur les liens internes (y compris ceux
 * rendus par next/link) et déclenche la navigation lui-même, ce qui permet de
 * jouer le rideau avant le changement de route.
 *
 * En mouvement réduit : aucun rideau, navigation immédiate.
 */
export default function TransitionPages() {
  const [phase, setPhase] = useState<Phase>('repos');
  const chemin = usePathname();
  const router = useRouter();
  const mouvementReduit = useMouvementReduit();
  const cheminPrecedent = useRef(chemin);
  const navigationEnCours = useRef(false);

  const lancer = useCallback(
    (href: string) => {
      if (navigationEnCours.current) return;
      navigationEnCours.current = true;
      setPhase('couvre');
      window.setTimeout(() => router.push(href), DUREE_COUVRE);
    },
    [router],
  );

  // Interception des clics sur les liens internes
  useEffect(() => {
    if (mouvementReduit) return;

    const surClic = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const lien = (event.target as HTMLElement | null)?.closest(
        'a',
      ) as HTMLAnchorElement | null;
      if (!lien) return;

      const href = lien.getAttribute('href');
      if (!href) return;

      // Hors scope : ancres, liens externes, nouvelle fenêtre, téléchargements
      if (
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        lien.target === '_blank' ||
        lien.hasAttribute('download') ||
        lien.dataset.sansTransition === 'true'
      ) {
        return;
      }

      const url = new URL(lien.href, window.location.href);
      if (url.origin !== window.location.origin) return;

      // Même page : rien à faire
      if (url.pathname === window.location.pathname && !url.hash) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      lancer(url.pathname + url.search + url.hash);
    };

    // Préchargement au survol, pour que le rideau ne reste pas bloqué
    const surSurvol = (event: MouseEvent) => {
      const lien = (event.target as HTMLElement | null)?.closest(
        'a',
      ) as HTMLAnchorElement | null;
      if (!lien?.href) return;
      try {
        const url = new URL(lien.href, window.location.href);
        if (url.origin === window.location.origin) router.prefetch(url.pathname);
      } catch {
        /* lien mal formé : on ignore */
      }
    };

    document.addEventListener('click', surClic);
    document.addEventListener('pointerover', surSurvol, { passive: true });

    return () => {
      document.removeEventListener('click', surClic);
      document.removeEventListener('pointerover', surSurvol);
    };
  }, [lancer, mouvementReduit, router]);

  // Arrivée sur la nouvelle page : on retire le rideau
  useEffect(() => {
    if (cheminPrecedent.current === chemin) return;
    cheminPrecedent.current = chemin;
    navigationEnCours.current = false;

    if (mouvementReduit) {
      setPhase('repos');
      return;
    }

    setPhase('decouvre');
    const minuteur = window.setTimeout(
      () => setPhase('repos'),
      DUREE_DECOUVRE,
    );
    return () => window.clearTimeout(minuteur);
  }, [chemin, mouvementReduit]);

  // Retour navigateur : on s'assure de ne pas rester couvert
  useEffect(() => {
    const surRetour = () => {
      navigationEnCours.current = false;
      setPhase('repos');
    };
    window.addEventListener('popstate', surRetour);
    return () => window.removeEventListener('popstate', surRetour);
  }, []);

  if (mouvementReduit || phase === 'repos') return null;

  const couvre = phase === 'couvre';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
    >
      {/* 5 bandes verticales qui montent en décalé */}
      <div className="absolute inset-0 flex">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-full flex-1"
            style={{
              background:
                i % 2 === 0
                  ? 'linear-gradient(180deg, #e4b531 0%, #0a0a0a 65%)'
                  : 'linear-gradient(180deg, #0a0a0a 0%, #e4b531 100%)',
              transform: couvre ? 'translateY(0%)' : 'translateY(-101%)',
              transition: `transform ${
                couvre ? DUREE_COUVRE : DUREE_DECOUVRE
              }ms cubic-bezier(0.76, 0, 0.24, 1)`,
              transitionDelay: `${(couvre ? i : 4 - i) * 28}ms`,
            }}
          />
        ))}
      </div>

      {/* Glitch RGB rapide par-dessus le rideau */}
      <div
        className="absolute inset-0 animate-glitch-x mix-blend-screen"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,0,60,0.3), transparent 35%, rgba(0,220,255,0.3))',
          opacity: couvre ? 0.75 : 0,
          transition: 'opacity 180ms linear',
        }}
      />

      {/* Ligne de scan horizontale */}
      <div
        className="absolute inset-x-0 h-[3px] bg-f2f-white/80"
        style={{
          boxShadow: '0 0 26px 6px rgba(228,181,49,0.75)',
          top: couvre ? '100%' : '0%',
          transition: `top ${DUREE_COUVRE + 80}ms cubic-bezier(0.76, 0, 0.24, 1)`,
        }}
      />

      {/* Sigle au centre pendant la couverture */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          opacity: couvre ? 1 : 0,
          transition: 'opacity 200ms ease 120ms',
        }}
      >
        <span className="font-display text-6xl uppercase tracking-tightest text-f2f-black/80 sm:text-8xl">
          F2F
        </span>
      </div>
    </div>
  );
}
