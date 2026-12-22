'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useQualite3D } from '@/lib/hooks';
import { ANNONCE, SITE } from '@/content/donnees-site';
import TexteRevele from '@/components/ui/TexteRevele';

/**
 * La scène 3D n'est jamais rendue côté serveur et n'est téléchargée que
 * lorsqu'on en a besoin : `ssr: false` + import dynamique. C'est ce qui permet
 * de tenir le budget Lighthouse mobile.
 */
const SceneHero = dynamic(() => import('@/components/trois-d/SceneHero'), {
  ssr: false,
  loading: () => null,
});

export default function Hero() {
  const qualite = useQualite3D();
  const afficher3D = qualite === 'elevee' || qualite === 'reduite';

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-f2f-black pt-24">
      {/* Halo jaune de fond, présent même sans WebGL */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 50% at 74% 44%, rgba(228,181,49,0.11), transparent 70%), radial-gradient(40% 40% at 12% 80%, rgba(228,181,49,0.05), transparent 70%)',
        }}
      />

      {/* Scène 3D : micro + particules + bloom.
          Sur mobile et tablette elle se replie en bas de l'écran, atténuée :
          à pleine page elle passait derrière le titre et le rendait illisible. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[52%] opacity-40 md:top-[46%] md:opacity-50 lg:inset-0 lg:left-[44%] lg:opacity-100">
        {afficher3D ? (
          <SceneHero qualite={qualite} />
        ) : (
          /* Repli sans WebGL : le logo, net et léger */
          <div className="flex h-full items-center justify-center">
            <Image
              src="/images/logo-f2f-removebg-preview.webp"
              alt=""
              width={200}
              height={88}
              unoptimized
              aria-hidden="true"
              className="w-[42vw] max-w-[280px] opacity-60 drop-shadow-[0_0_30px_rgba(228,181,49,0.3)]"
            />
          </div>
        )}
      </div>

      {/* Voile sous le texte, sur les écrans où la 3D passe derrière lui */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-f2f-black via-f2f-black/80 to-transparent lg:hidden"
      />

      <div className="conteneur-f2f relative z-10 grid w-full items-center gap-10 pb-24 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
        <div className="max-w-[46rem]">
          <p className="surtitre mb-6 text-[10px] sm:text-xs">
            Média culturel nouvelle génération
          </p>

          <h1 className="titre-massif text-[8.5vw] leading-[0.88] sm:text-[6.8vw] lg:text-[4.2rem] xl:text-[4.9rem]">
            <TexteRevele
              texte={SITE.accrocheCourte}
              as="span"
              className="block text-f2f-white"
              decalage={24}
            />
            <TexteRevele
              texte={SITE.accrocheForte}
              as="span"
              className="mt-2 block text-f2f-yellow"
              decalage={20}
              delai={360}
            />
          </h1>

          <p className="mt-8 max-w-xl text-base leading-relaxed text-f2f-mist sm:text-lg">
            {SITE.description}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/articles" className="btn-f2f">
              Découvrir nos articles
            </Link>
            <Link href="/talents" className="btn-f2f-contour">
              Voir les talents
            </Link>
          </div>

          {/* Réseaux sociaux */}
          <div className="mt-10 flex items-center gap-6">
            <span className="font-condensed text-xs uppercase tracking-[0.3em] text-f2f-grey">
              Suivez
            </span>
            <a
              href={SITE.reseaux.youtube}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube Face2Flow"
             
              className="transition-transform duration-300 hover:scale-125"
            >
              <Image
                src="/svg/youtube-color-svgrepo-com.svg"
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
              />
            </a>
            <a
              href={SITE.reseaux.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Face2Flow"
             
              className="transition-transform duration-300 hover:scale-125"
            >
              <Image
                src="/svg/instagram-1-svgrepo-com.svg"
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
              />
            </a>
            <a
              href={SITE.reseaux.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok Face2Flow"
             
              className="transition-transform duration-300 hover:scale-125"
            >
              <Image
                src="/svg/tiktok-logo-logo-svgrepo-com.svg"
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        {/* Bloc ANNONCE partenaire (désactivé par défaut, comme sur l'ancien site) */}
        {ANNONCE.actif && (
          <aside className="groupe-carte relative justify-self-end">
            <div className="surface-beton reflet-holo relative w-[min(90vw,420px)] overflow-hidden p-3 animate-pulse-neon">
              <p className="surtitre mb-2 text-[10px]">{ANNONCE.label}</p>
              <a
                href={ANNONCE.lien}
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
               
              >
                <div className="relative aspect-video overflow-hidden">
                  <Image
                    src={ANNONCE.image}
                    alt={ANNONCE.texte}
                    fill
                    sizes="420px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <span className="mt-3 block text-center font-condensed text-base uppercase tracking-[0.2em] text-f2f-yellow">
                  {ANNONCE.texte}
                </span>
              </a>
            </div>
          </aside>
        )}
      </div>

      {/* Indicateur de scroll */}
      <div
        aria-hidden="true"
        className="absolute bottom-7 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <span className="font-condensed text-[10px] uppercase tracking-[0.4em] text-f2f-grey">
          Scroll
        </span>
        <span className="relative h-12 w-px overflow-hidden bg-f2f-white/20">
          <span className="absolute inset-x-0 top-0 h-5 animate-scan-sweep bg-f2f-yellow" />
        </span>
      </div>
    </section>
  );
}
