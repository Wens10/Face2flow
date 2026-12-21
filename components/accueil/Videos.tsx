import Link from 'next/link';
import { SITE, VIDEOS } from '@/content/donnees-site';
import LecteurYoutube from '@/components/ui/LecteurYoutube';

/**
 * Section « Nos vidéos » (ex-page Nos vidéos) : les embeds YouTube du média,
 * chargés en façade pour rester légers.
 */
export default function Videos() {
  return (
    <section
      id="videos"
      className="relative scroll-mt-24 border-t border-f2f-yellow/15 bg-f2f-ink py-20 sm:py-28"
    >
      <div className="conteneur-f2f">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="surtitre mb-4 text-[10px] sm:text-xs">
              Interviews & documentaires
            </p>
            <h2 className="titre-massif text-[12vw] leading-[0.84] sm:text-6xl lg:text-7xl">
              Nos vidéos
            </h2>
          </div>

          <a
            href={SITE.reseaux.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-f2f-contour"
            data-magnetique
          >
            Toute la chaîne
          </a>
        </div>

        <ul className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {VIDEOS.map((video) => (
            <li key={video.id} className="groupe-carte">
              <LecteurYoutube youtubeId={video.youtubeId} titre={video.titre} />
            </li>
          ))}
        </ul>

        <div className="mt-14 flex flex-wrap items-center justify-center gap-4 border-t border-f2f-white/10 pt-12 text-center">
          <p className="w-full font-condensed text-2xl uppercase tracking-[0.1em] text-f2f-white sm:text-3xl">
            Vous êtes un talent créatif ?
          </p>
          <p className="mx-auto max-w-xl text-sm text-f2f-grey">
            Rejoignez notre communauté de créateurs urbains et faites découvrir
            votre art au monde entier.
          </p>
          <Link href="/collaborer" className="btn-f2f mt-2" data-magnetique>
            Collaborer
          </Link>
        </div>
      </div>
    </section>
  );
}
