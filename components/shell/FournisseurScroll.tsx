'use client';

import { useEffect } from 'react';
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

    document.addEventListener('click', surClicAncre);

    return () => {
      document.removeEventListener('click', surClicAncre);
      gsap.ticker.remove(avancer);
      lenis.destroy();
    };
  }, [mouvementReduit]);

  // Après chaque navigation : on remonte en haut et on recalcule les triggers
  useEffect(() => {
    window.scrollTo(0, 0);
    const minuteur = window.setTimeout(() => ScrollTrigger.refresh(), 220);
    return () => window.clearTimeout(minuteur);
  }, [chemin]);

  return <>{children}</>;
}
