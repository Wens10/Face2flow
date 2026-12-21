import type { Metadata } from 'next';
import Link from 'next/link';
import { obtenirTalents } from '@/lib/donnees';
import EnTetePage from '@/components/ui/EnTetePage';
import GrilleTalents from '@/components/talents/GrilleTalents';

export const metadata: Metadata = {
  title: 'Talents',
  description:
    'Rencontrez les créateurs qui façonnent la culture urbaine de demain : artistes, musiciens, designers et innovateurs mis en lumière par Face2Flow.',
  alternates: { canonical: '/talents' },
  openGraph: {
    title: 'Talents — Face2Flow',
    description:
      'Rencontrez les créateurs qui façonnent la culture urbaine de demain.',
    url: '/talents',
  },
};

export const revalidate = 60;

export default async function PageTalents() {
  const talents = await obtenirTalents();

  return (
    <>
      <EnTetePage
        surtitre="Notre communauté de créateurs"
        titre="Talents"
        accroche="Rencontrez les créateurs qui façonnent la culture urbaine de demain. Face2Flow met en lumière les artistes, musiciens, designers et innovateurs qui redéfinissent les codes de la création urbaine."
      />

      <section className="border-t border-f2f-yellow/15 bg-f2f-ink py-14 sm:py-16">
        <GrilleTalents talents={talents} />
      </section>

      {/* Appel à candidature */}
      <section className="relative overflow-hidden border-t border-f2f-yellow/15 bg-f2f-black py-20 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(50% 60% at 50% 50%, rgba(255,197,1,0.14), transparent 70%)',
          }}
        />

        <div className="conteneur-f2f relative text-center">
          <h2 className="titre-massif mx-auto max-w-3xl text-[10vw] leading-[0.88] sm:text-5xl lg:text-6xl">
            Vous souhaitez rejoindre notre communauté ?
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-base text-f2f-mist">
            Artiste, musicien, designer, photographe ou vidéaste : présentez-nous
            votre univers, on vous met en lumière.
          </p>

          <Link
            href="/collaborer"
            className="btn-f2f mt-9 inline-flex"
            data-magnetique
          >
            Proposer votre profil
          </Link>
        </div>
      </section>
    </>
  );
}
