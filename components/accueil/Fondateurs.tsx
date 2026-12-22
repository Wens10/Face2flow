'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Fondateur } from '@/lib/types';
import { INTRO_FONDATEURS, PHOTO_FONDATEURS } from '@/content/donnees-site';
import CarteFondateur from './CarteFondateur';
import PileFondateurs from './PileFondateurs';
import TexteRevele from '@/components/ui/TexteRevele';
import { useEstMobile, useMouvementReduit } from '@/lib/hooks';

/**
 * Section « Les fondateurs ».
 *
 * Desktop — scène épinglée au scroll (GSAP pin + scrub) :
 *   1. la photo de groupe arrive plein écran avec un léger zoom et du grain ;
 *   2. elle se découpe en 3 bandes verticales façon glitch RGB ;
 *   3. les bandes se transforment en 3 cartes portrait, une par co-fondateur.
 *
 * Mobile — pile de cartes qu'on balaie (voir PileFondateurs).
 *
 * Mouvement réduit — simple fondu : la photo de groupe puis les 3 cartes,
 * sans épinglage ni découpe.
 *
 * Les trois cartes ont la même taille et le même poids visuel. Ordre :
 * Mike, Wens au centre, Walace.
 */
export default function Fondateurs({
  fondateurs,
}: {
  fondateurs: Fondateur[];
}) {
  const section = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const colonnes = useRef<HTMLDivElement>(null);
  const [cartesFormees, setCartesFormees] = useState(false);
  const mouvementReduit = useMouvementReduit();
  const mobile = useEstMobile(1024);

  // Ordre garanti : Mike, Wens, Walace (champ `ordre`)
  const liste = [...fondateurs].sort((a, b) => a.ordre - b.ordre);

  useEffect(() => {
    // Mobile et mouvement réduit : pas de scène épinglée
    if (mobile || mouvementReduit) {
      setCartesFormees(true);
      return;
    }
    if (!section.current || !colonnes.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const contexte = gsap.context(() => {
      const frise = gsap.timeline({
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: '+=2400',
          pin: scene.current,
          pinSpacing: true,
          scrub: 0.8,
          anticipatePin: 1,
          onUpdate: (self) => {
            // Les cartes sont considérées formées aux trois quarts de la scène
            const formees = self.progress > 0.8;
            setCartesFormees((actuel) =>
              actuel === formees ? actuel : formees,
            );
          },
        },
      });

      // 1 — Zoom lent sur la photo de groupe
      frise.fromTo(
        '[data-f="zoom"]',
        { scale: 1.14 },
        { scale: 1, ease: 'none', duration: 1.6 },
        0,
      );

      // Le titre d'intro s'efface au moment de la découpe
      frise.to(
        '[data-f="intro"]',
        { opacity: 0, y: -40, ease: 'power2.in', duration: 0.8 },
        1.1,
      );

      // 2 — Découpe : les bandes s'écartent, avec un flash glitch RGB
      frise.to(
        colonnes.current,
        { '--ecart': '22px', ease: 'power2.inOut', duration: 1.1 },
        1.5,
      );

      frise.to(
        '[data-f="glitch"]',
        {
          autoAlpha: 0.9,
          duration: 0.18,
          repeat: 5,
          yoyo: true,
          ease: 'steps(1)',
        },
        1.5,
      );

      // Chaque bande se décale légèrement, en décalé : la bande de gauche part
      // à gauche, celle de droite à droite, celle du centre reste.
      frise.to(
        '[data-f="colonne"]',
        {
          x: (index: number) => (index - 1) * 16,
          ease: 'power2.inOut',
          duration: 1,
          stagger: 0.08,
        },
        1.5,
      );

      // 3 — Les bandes deviennent des cartes portrait
      frise.to(
        colonnes.current,
        { '--ecart': '28px', ease: 'none', duration: 0.1 },
        2.6,
      );

      frise.to(
        '[data-f="colonne"]',
        {
          height: '68%',
          ease: 'power3.inOut',
          duration: 1.2,
          stagger: 0.08,
        },
        2.6,
      );

      // Bascule photo de groupe → portraits individuels.
      // Les deux ne se chevauchent pas : en fondu croisé, les noms et les
      // rôles se lisaient par transparence par-dessus la photo de groupe.
      frise.to(
        '[data-f="groupe"]',
        { autoAlpha: 0, ease: 'power2.in', duration: 0.5 },
        2.8,
      );
      frise.to(
        '[data-f="carte"]',
        { autoAlpha: 1, ease: 'power2.out', duration: 0.45, stagger: 0.07 },
        3.32,
      );

      // Petit rebond d'arrivée
      frise.fromTo(
        '[data-f="colonne"]',
        { y: 0 },
        {
          y: -14,
          ease: 'back.out(2.4)',
          duration: 0.5,
          stagger: 0.09,
        },
        3.5,
      );
      frise.to(
        '[data-f="colonne"]',
        { y: 0, ease: 'power2.out', duration: 0.5, stagger: 0.09 },
        3.9,
      );

      // Le titre de section réapparaît au-dessus des cartes
      frise.fromTo(
        '[data-f="titre-final"]',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, ease: 'power3.out', duration: 0.8 },
        3.4,
      );
    }, section);

    return () => contexte.revert();
    // `liste` n'est pas une dépendance : la frise ne cible que des sélecteurs,
    // et le tableau est recréé à chaque rendu (ce qui relancerait l'effet).
  }, [mobile, mouvementReduit]);

  /* ─────────────── Mobile : pile de cartes à balayer ─────────────── */
  if (mobile) {
    return (
      <section
        id="fondateurs"
        className="relative scroll-mt-24 overflow-hidden bg-f2f-black py-20"
      >
        <div className="conteneur-f2f relative">
          <p className="surtitre mb-4 text-[10px]">Trois co-fondateurs</p>
          <h2 className="titre-massif text-[10.5vw] leading-[0.84]">
            <TexteRevele texte="Les fondateurs" decalage={22} />
          </h2>
          <p className="mt-5 max-w-sm font-condensed text-base uppercase leading-snug tracking-wide text-f2f-yellow">
            {INTRO_FONDATEURS}
          </p>

          {/* Photo de groupe, en ouverture */}
          <div className="relative mt-9 aspect-[4/3] w-full overflow-hidden border border-f2f-yellow/25">
            <Image
              src={PHOTO_FONDATEURS}
              alt="Les trois co-fondateurs de Face2Flow"
              fill
              sizes="100vw"
              className="object-cover object-[center_18%]"
            />
            <div className="lignes-scan opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          </div>

          <div className="mt-12">
            <PileFondateurs fondateurs={liste} />
          </div>
        </div>
      </section>
    );
  }

  /* ─────────── Mouvement réduit : fondu simple, sans épinglage ─────────── */
  if (mouvementReduit) {
    return (
      <section
        id="fondateurs"
        className="relative scroll-mt-24 bg-f2f-black py-24"
      >
        <div className="conteneur-f2f">
          <p className="surtitre mb-4 text-xs">Trois co-fondateurs</p>
          <h2 className="titre-massif text-[3rem] lg:text-[3.75rem]">Les fondateurs</h2>
          <p className="mt-5 max-w-lg font-condensed text-base uppercase tracking-wide text-f2f-yellow">
            {INTRO_FONDATEURS}
          </p>

          <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden border border-f2f-yellow/25">
            <Image
              src={PHOTO_FONDATEURS}
              alt="Les trois co-fondateurs de Face2Flow"
              fill
              sizes="100vw"
              className="object-cover object-[center_18%]"
            />
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {liste.map((fondateur, index) => (
              <div key={fondateur.id} className="h-[520px]">
                <CarteFondateur
                  fondateur={fondateur}
                  actif
                  index={index}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  /* ─────────────── Desktop : scène épinglée au scroll ─────────────── */
  return (
    <section
      ref={section}
      id="fondateurs"
      className="relative scroll-mt-24 bg-f2f-black"
    >
      <div ref={scene} className="relative h-[100svh] w-full overflow-hidden">
        {/* Les 3 bandes / cartes */}
        <div
          ref={colonnes}
          data-f="colonnes"
          className="absolute inset-0 flex items-center justify-center px-0"
          style={{ ['--ecart' as string]: '0px', gap: 'var(--ecart)' }}
        >
          {liste.map((fondateur, index) => (
            <div
              key={fondateur.id}
              data-f="colonne"
              className="relative h-full flex-1 overflow-hidden"
              style={{ willChange: 'transform, height', contain: 'paint' }}
            >
              {/* Tranche de la photo de groupe : les 3 bandes la reconstituent */}
              <div
                data-f="groupe"
                className="absolute inset-0 overflow-hidden"
                aria-hidden={index !== 0}
              >
                <div
                  data-f="zoom"
                  className="absolute inset-y-0"
                  style={{
                    width: '300%',
                    left: `${-index * 100}%`,
                    willChange: 'transform',
                  }}
                >
                  <Image
                    src={PHOTO_FONDATEURS}
                    alt={
                      index === 0
                        ? 'Les trois co-fondateurs de Face2Flow, réunis'
                        : ''
                    }
                    fill
                    sizes="100vw"
                    priority
                    className="object-cover object-[center_18%]"
                  />
                </div>

                {/* Franges RGB du glitch */}
                <div
                  data-f="glitch"
                  aria-hidden="true"
                  className="pointer-events-none invisible absolute inset-0 opacity-0"
                  style={{
                    background:
                      index === 0
                        ? 'linear-gradient(90deg, rgba(255,0,70,0.55), transparent 45%)'
                        : index === 1
                          ? 'linear-gradient(90deg, rgba(0,255,160,0.4), transparent 60%)'
                          : 'linear-gradient(270deg, rgba(0,180,255,0.55), transparent 45%)',
                  }}
                />

                <div className="lignes-scan opacity-40" />
              </div>

              {/* Carte portrait, révélée à la fin de la scène */}
              <div
                data-f="carte"
                className="invisible absolute inset-0 opacity-0"
                style={{ willChange: 'opacity' }}
              >
                <CarteFondateur
                  fondateur={fondateur}
                  actif={cartesFormees}
                  index={index}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Voile et intro, au début de la scène */}
        <div
          data-f="intro"
          className="pointer-events-none absolute inset-0 z-20 flex items-end"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/55" />
          <div className="conteneur-f2f relative pb-20">
            <p className="surtitre mb-4 text-xs">Trois co-fondateurs</p>
            <h2 className="titre-massif text-[7.5vw] leading-[0.84] lg:text-[4.2rem]">
              Les fondateurs
            </h2>
            <p className="mt-6 max-w-xl font-condensed text-lg uppercase leading-snug tracking-wide text-f2f-yellow">
              {INTRO_FONDATEURS}
            </p>
          </div>
        </div>

        {/* Titre réaffiché une fois les cartes formées */}
        <div
          data-f="titre-final"
          className="pointer-events-none absolute inset-x-0 top-[6.5rem] z-20 opacity-0"
        >
          <div className="conteneur-f2f flex items-baseline justify-between gap-6">
            <h2 className="titre-massif text-[1.625rem] lg:text-[1.875rem]">
              Les fondateurs
            </h2>
            <p className="hidden max-w-sm text-right font-condensed text-sm uppercase tracking-[0.18em] text-f2f-yellow lg:block">
              {INTRO_FONDATEURS}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
