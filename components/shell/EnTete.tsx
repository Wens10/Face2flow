'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE } from '@/content/donnees-site';
import { cn } from '@/lib/utils';

const LIENS = [
  { href: '/', libelle: 'Accueil' },
  { href: '/articles', libelle: 'Articles' },
  { href: '/talents', libelle: 'Talents' },
  { href: '/collaborer', libelle: 'Collaborer' },
] as const;

/** Raccourcis vers les sections de la page d'accueil. */
const ANCRES = [
  { href: '/#mission', libelle: 'Mission' },
  { href: '/#fondateurs', libelle: 'Les fondateurs' },
  { href: '/#videos', libelle: 'Nos vidéos' },
  { href: '/#moments', libelle: 'Moments F2F' },
] as const;

export default function EnTete() {
  const [ouvert, setOuvert] = useState(false);
  const [compact, setCompact] = useState(false);
  const chemin = usePathname();

  // Fond opaque dès qu'on quitte le haut de la page
  useEffect(() => {
    const surScroll = () => setCompact(window.scrollY > 40);
    surScroll();
    window.addEventListener('scroll', surScroll, { passive: true });
    return () => window.removeEventListener('scroll', surScroll);
  }, []);

  // Fermeture du menu à chaque navigation
  useEffect(() => {
    setOuvert(false);
  }, [chemin]);

  // Blocage du scroll quand le menu plein écran est ouvert
  useEffect(() => {
    document.body.style.overflow = ouvert ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [ouvert]);

  // Échap ferme le menu
  useEffect(() => {
    if (!ouvert) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOuvert(false);
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [ouvert]);

  const estActif = (href: string) =>
    href === '/' ? chemin === '/' : chemin.startsWith(href);

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[80] transition-all duration-500',
          compact
            ? 'border-b border-f2f-yellow/20 bg-f2f-black/85 backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-black/70 to-transparent',
        )}
      >
        <div className="conteneur-f2f flex h-[72px] items-center justify-between gap-6 sm:h-20">
          <Link
            href="/"
            aria-label="Face2Flow — accueil"
            className="relative shrink-0"
            data-magnetique
          >
            <Image
              src="/images/logo-f2f-removebg-preview.webp"
              alt="Face2Flow"
              width={200}
              height={88}
              priority
              unoptimized
              className="h-10 w-auto sm:h-12"
            />
          </Link>

          {/* Navigation desktop */}
          <nav className="hidden items-center gap-1 lg:flex">
            {LIENS.map((lien) => (
              <Link
                key={lien.href}
                href={lien.href}
                data-magnetique
                className={cn(
                  'group relative px-4 py-2 font-condensed text-base uppercase tracking-[0.22em] transition-colors',
                  estActif(lien.href)
                    ? 'text-f2f-yellow'
                    : 'text-f2f-mist hover:text-f2f-white',
                )}
              >
                {lien.libelle}
                <span
                  className={cn(
                    'absolute bottom-1 left-4 right-4 h-px bg-f2f-yellow transition-transform duration-300 origin-left',
                    estActif(lien.href)
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover:scale-x-100',
                  )}
                />
              </Link>
            ))}

            <Link
              href="/collaborer"
              data-magnetique
              className="btn-f2f ml-4 !px-5 !py-2.5 !text-sm"
            >
              Nous écrire
            </Link>
          </nav>

          {/* Bouton menu mobile */}
          <button
            type="button"
            onClick={() => setOuvert((v) => !v)}
            aria-expanded={ouvert}
            aria-controls="menu-principal"
            aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'}
            data-magnetique
            className="relative z-[86] flex h-11 w-11 flex-col items-center justify-center gap-[6px] border border-f2f-yellow/40 lg:hidden"
          >
            <span
              className={cn(
                'block h-[2px] w-5 bg-f2f-yellow transition-transform duration-300',
                ouvert && 'translate-y-[8px] rotate-45',
              )}
            />
            <span
              className={cn(
                'block h-[2px] w-5 bg-f2f-yellow transition-opacity duration-200',
                ouvert && 'opacity-0',
              )}
            />
            <span
              className={cn(
                'block h-[2px] w-5 bg-f2f-yellow transition-transform duration-300',
                ouvert && '-translate-y-[8px] -rotate-45',
              )}
            />
          </button>
        </div>
      </header>

      {/* Menu plein écran mobile */}
      <AnimatePresence>
        {ouvert && (
          <motion.div
            id="menu-principal"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-[82] bg-f2f-black lg:hidden"
          >
            <div className="pointer-events-none absolute inset-0 bg-scan-lines opacity-30" />

            <nav className="relative flex h-full flex-col justify-center gap-2 px-7 pb-24 pt-24">
              {LIENS.map((lien, index) => (
                <motion.div
                  key={lien.href}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + index * 0.06, duration: 0.4 }}
                >
                  <Link
                    href={lien.href}
                    className={cn(
                      'titre-massif block py-1 text-[13vw] leading-none transition-colors sm:text-6xl',
                      estActif(lien.href)
                        ? 'text-f2f-yellow'
                        : 'text-f2f-white hover:text-f2f-yellow',
                    )}
                  >
                    {lien.libelle}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-f2f-yellow/20 pt-6"
              >
                {ANCRES.map((ancre) => (
                  <Link
                    key={ancre.href}
                    href={ancre.href}
                    className="font-condensed text-sm uppercase tracking-[0.2em] text-f2f-grey hover:text-f2f-yellow"
                  >
                    {ancre.libelle}
                  </Link>
                ))}
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.46 }}
                className="mt-7 flex gap-6"
              >
                <a
                  href={SITE.reseaux.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-condensed text-sm uppercase tracking-[0.2em] text-f2f-yellow"
                >
                  Instagram
                </a>
                <a
                  href={SITE.reseaux.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-condensed text-sm uppercase tracking-[0.2em] text-f2f-yellow"
                >
                  TikTok
                </a>
                <a
                  href={SITE.reseaux.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-condensed text-sm uppercase tracking-[0.2em] text-f2f-yellow"
                >
                  YouTube
                </a>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
