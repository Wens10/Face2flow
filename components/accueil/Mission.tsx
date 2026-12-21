'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MISSION, VALEURS } from '@/content/donnees-site';
import TexteRevele from '@/components/ui/TexteRevele';
import { useMouvementReduit } from '@/lib/hooks';

/**
 * Section « Notre mission » et « Nos valeurs », reprise de l'ancienne page
 * À propos. Les paragraphes et les cartes entrent en cascade au scroll.
 */
export default function Mission() {
  const section = useRef<HTMLElement>(null);
  const mouvementReduit = useMouvementReduit();

  useEffect(() => {
    if (mouvementReduit || !section.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const contexte = gsap.context(() => {
      gsap.from('[data-anim="paragraphe"]', {
        y: 42,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.14,
        scrollTrigger: {
          trigger: '[data-anim="bloc-mission"]',
          start: 'top 78%',
        },
      });

      gsap.from('[data-anim="valeur"]', {
        y: 60,
        opacity: 0,
        duration: 0.8,
        ease: 'back.out(1.5)',
        stagger: 0.12,
        scrollTrigger: {
          trigger: '[data-anim="valeurs"]',
          start: 'top 82%',
        },
      });

      // Barre jaune qui se déploie sous le titre
      gsap.from('[data-anim="barre"]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.9,
        ease: 'power4.out',
        scrollTrigger: {
          trigger: '[data-anim="bloc-mission"]',
          start: 'top 80%',
        },
      });
    }, section);

    return () => contexte.revert();
  }, [mouvementReduit]);

  return (
    <section
      ref={section}
      id="mission"
      className="relative scroll-mt-24 border-t border-f2f-yellow/15 bg-f2f-ink py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute inset-0 bg-concrete" />

      <div className="conteneur-f2f relative">
        <div
          data-anim="bloc-mission"
          className="grid gap-14 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-20"
        >
          <div>
            <p className="surtitre mb-5 text-[10px] sm:text-xs">À propos</p>

            <h2 className="titre-massif text-[11vw] leading-[0.86] sm:text-6xl lg:text-7xl">
              <TexteRevele texte={MISSION.titre} decalage={26} />
            </h2>

            <div
              data-anim="barre"
              className="mt-7 h-[3px] w-40 bg-f2f-yellow"
              style={{ boxShadow: '0 0 20px rgba(255,197,1,0.5)' }}
            />

            <p className="mt-8 max-w-md font-condensed text-xl uppercase leading-snug tracking-wide text-f2f-yellow sm:text-2xl">
              {MISSION.intro}
            </p>
          </div>

          <div className="space-y-6">
            {MISSION.paragraphes.map((paragraphe, index) => (
              <p
                key={index}
                data-anim="paragraphe"
                className="text-base leading-relaxed text-f2f-mist sm:text-lg"
              >
                {paragraphe}
              </p>
            ))}
          </div>
        </div>

        {/* Nos valeurs */}
        <div data-anim="valeurs" className="mt-24">
          <h3 className="titre-massif mb-12 text-center text-[13vw] leading-none text-f2f-white/90 sm:text-5xl lg:text-6xl">
            Nos valeurs
          </h3>

          <ul className="grid gap-6 md:grid-cols-3">
            {VALEURS.map((valeur) => (
              <li
                key={valeur.titre}
                data-anim="valeur"
                className="groupe-carte surface-beton reflet-holo relative overflow-hidden p-8 transition-transform duration-500 hover:-translate-y-2"
              >
                <div className="lignes-scan opacity-40" />

                <div className="relative flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-f2f-yellow/40 bg-f2f-black/60">
                    <Image
                      src={valeur.icone}
                      alt=""
                      width={26}
                      height={26}
                      aria-hidden="true"
                      className="opacity-90"
                    />
                  </span>
                  <h4 className="font-condensed text-2xl uppercase tracking-[0.12em] text-f2f-white">
                    {valeur.titre}
                  </h4>
                </div>

                <p className="relative mt-5 text-sm leading-relaxed text-f2f-grey">
                  {valeur.texte}
                </p>

                {/* Liseré néon bas */}
                <span className="absolute inset-x-0 bottom-0 h-px scale-x-0 bg-f2f-yellow transition-transform duration-500 group-hover:scale-x-100 [.groupe-carte:hover_&]:scale-x-100" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
