'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMouvementReduit } from '@/lib/hooks';

/**
 * Scroll fluide (Lenis) branché sur le ticker GSAP, pour que ScrollTrigger
 * et Lenis restent parfaitement synchronisés.
 *
 * Respecte prefers-reduced-motion : dans ce cas on garde le scroll natif.
 */
export default function FournisseurScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const mouvementReduit = useMouvementReduit();
  const chemin = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (mouvementReduit) {
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    // Lenis pilote le scroll, GSAP pilote le temps.
    lenis.on('scroll', ScrollTrigger.update);

    const avancer = (temps: number) => lenis.raf(temps * 1000);
    gsap.ticker.add(avancer);
    gsap.ticker.lagSmoothing(0);

    // Ancres internes : on laisse Lenis faire le déplacement
    const surClicAncre = (event: MouseEvent) => {
      const cible = (event.target as HTMLElement | null)?.closest(
        'a[href^="#"]',
      ) as HTMLAnchorElement | null;
      if (!cible) return;
      const id = cible.getAttribute('href');
      if (!id || id === '#') return;
      const element = document.querySelector(id);
      if (!element) return;
      event.preventDefault();
      lenis.scrollTo(element as HTMLElement, { offset: -90 });
    };

    // Arrivée directe sur une ancre (/#videos depuis une redirection 301,
    // un lien partagé…) : Lenis part de 0, il faut l'y amener nous-mêmes.
    // On attend que le loader ait rendu la main (il bloque le scroll du body).
    let ancre = 0;
    if (window.location.hash.length > 1) {
      const id = window.location.hash;
      let essais = 0;
      ancre = window.setInterval(() => {
        essais += 1;
        if (document.body.style.overflow === 'hidden' && essais < 20) return;
        window.clearInterval(ancre);
        const element = document.querySelector(id);
        if (element) {
          lenis.scrollTo(element as HTMLElement, { offset: -90, immediate: true });
        }
      }, 120);
    }

    document.addEventListener('click', surClicAncre);

    return () => {
      window.clearInterval(ancre);
      document.removeEventListener('click', surClicAncre);
      gsap.ticker.remove(avancer);
      lenis.destroy();
    };
  }, [mouvementReduit]);

  // Après chaque navigation : on remonte en haut et on recalcule les triggers.
  // Surtout pas au premier montage : sinon un rechargement au milieu de la page
  // (le navigateur restaure la position) ou une arrivée sur une ancre
  // (/#videos, /#mission) sauterait brutalement en haut après l'hydratation.
  const premierMontage = useRef(true);

  useEffect(() => {
    if (premierMontage.current) {
      premierMontage.current = false;
    } else {
      window.scrollTo(0, 0);
    }
    const minuteur = window.setTimeout(() => ScrollTrigger.refresh(), 220);
    return () => window.clearTimeout(minuteur);
  }, [chemin]);

  return <>{children}</>;
}
