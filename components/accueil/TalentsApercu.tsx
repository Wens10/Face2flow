import Link from 'next/link';
import type { Talent } from '@/lib/types';
import CarteTalent from '@/components/ui/CarteTalent';

/** Aperçu des talents sur la page d'accueil (ex-page Talents). */
export default function TalentsApercu({ talents }: { talents: Talent[] }) {
  if (talents.length === 0) return null;

  return (
    <section
      id="talents"
      className="relative scroll-mt-24 bg-f2f-black py-20 sm:py-28"
    >
      <div className="conteneur-f2f">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="surtitre mb-4 text-[10px] sm:text-xs">
              Notre communauté de créateurs
            </p>
            <h2 className="titre-massif text-[9.5vw] leading-[0.84] sm:text-[3rem] lg:text-[3.75rem]">
              Talents
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-f2f-mist">
              Face2Flow met en lumière les artistes, musiciens, designers et
              innovateurs qui redéfinissent les codes de la création urbaine.
            </p>
          </div>

          <Link href="/talents" className="btn-f2f-contour">
            Tous les talents
          </Link>
        </div>

        <ul className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {talents.slice(0, 3).map((talent, index) => (
            <li key={talent.id}>
              <CarteTalent talent={talent} priorite={index === 0} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
