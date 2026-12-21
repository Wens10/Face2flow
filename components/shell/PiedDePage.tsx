import Image from 'next/image';
import Link from 'next/link';
import { SITE } from '@/content/donnees-site';

const ANNEE = new Date().getFullYear();

export default function PiedDePage() {
  return (
    <footer className="relative border-t border-f2f-yellow/25 bg-f2f-ink">
      <div className="pointer-events-none absolute inset-0 bg-concrete opacity-70" />

      {/* Grande signature typographique */}
      <div className="relative overflow-hidden border-b border-f2f-yellow/15">
        <p className="titre-massif whitespace-nowrap px-4 py-6 text-center text-[17vw] leading-none text-f2f-white/[0.045]">
          FACE2FLOW
        </p>
      </div>

      <div className="conteneur-f2f relative grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <Image
            src="/images/logo-f2f-removebg-preview.webp"
            alt="Face2Flow"
            width={200}
            height={88}
            unoptimized
            className="h-11 w-auto"
          />
          <p className="max-w-xs text-sm leading-relaxed text-f2f-grey">
            {SITE.baseline}
          </p>
          <p className="surtitre text-[10px]">{SITE.accrocheForte}</p>
        </div>

        <div>
          <h3 className="font-condensed text-lg uppercase tracking-[0.25em] text-f2f-white">
            Navigation
          </h3>
          <ul className="mt-5 space-y-3">
            {[
              { href: '/', libelle: 'Accueil' },
              { href: '/#mission', libelle: 'Notre mission' },
              { href: '/#fondateurs', libelle: 'Les fondateurs' },
              { href: '/#videos', libelle: 'Nos vidéos' },
              { href: '/#moments', libelle: 'Moments F2F' },
            ].map((lien) => (
              <li key={lien.libelle}>
                <Link
                  href={lien.href}
                  className="text-sm text-f2f-grey transition-colors hover:text-f2f-yellow"
                >
                  {lien.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-condensed text-lg uppercase tracking-[0.25em] text-f2f-white">
            Communauté
          </h3>
          <ul className="mt-5 space-y-3">
            {[
              { href: '/articles', libelle: 'Articles' },
              { href: '/talents', libelle: 'Talents' },
              { href: '/collaborer', libelle: 'Collaborer' },
              { href: '/collaborer#faq', libelle: 'Questions fréquentes' },
            ].map((lien) => (
              <li key={lien.libelle}>
                <Link
                  href={lien.href}
                  className="text-sm text-f2f-grey transition-colors hover:text-f2f-yellow"
                >
                  {lien.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-condensed text-lg uppercase tracking-[0.25em] text-f2f-white">
            Suivez-nous
          </h3>
          <ul className="mt-5 space-y-3">
            <li>
              <a
                href={SITE.reseaux.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-f2f-grey transition-colors hover:text-f2f-yellow"
              >
                Instagram {SITE.pseudos.instagram}
              </a>
            </li>
            <li>
              <a
                href={SITE.reseaux.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-f2f-grey transition-colors hover:text-f2f-yellow"
              >
                TikTok {SITE.pseudos.tiktok}
              </a>
            </li>
            <li>
              <a
                href={SITE.reseaux.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-f2f-grey transition-colors hover:text-f2f-yellow"
              >
                YouTube {SITE.pseudos.youtube}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${SITE.email}`}
                className="text-sm text-f2f-yellow transition-colors hover:text-f2f-gold"
              >
                {SITE.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="conteneur-f2f relative flex flex-col items-center gap-4 border-t border-f2f-white/10 py-7 sm:flex-row sm:justify-between">
        <div className="flex flex-wrap items-center justify-center gap-5">
          <Link
            href="/mentions-legales"
            className="text-xs uppercase tracking-[0.18em] text-f2f-grey transition-colors hover:text-f2f-yellow"
          >
            Mentions légales
          </Link>
          <Link
            href="/politique-de-confidentialite"
            className="text-xs uppercase tracking-[0.18em] text-f2f-grey transition-colors hover:text-f2f-yellow"
          >
            Politique de confidentialité
          </Link>
          <Link
            href="/admin"
            className="text-xs uppercase tracking-[0.18em] text-f2f-grey/50 transition-colors hover:text-f2f-yellow"
          >
            Admin
          </Link>
        </div>

        <p className="text-xs text-f2f-grey">
          © {ANNEE} Face2Flow. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
