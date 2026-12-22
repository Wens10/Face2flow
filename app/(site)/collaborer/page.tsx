import type { Metadata } from 'next';
import Image from 'next/image';
import {
  ETAPES_COLLABORER,
  FAQ,
  RAISONS_COLLABORER,
  SITE,
  TEMOIGNAGES,
} from '@/content/donnees-site';
import EnTetePage from '@/components/ui/EnTetePage';
import FormulaireCollaborer from '@/components/collaborer/FormulaireCollaborer';
import Faq from '@/components/collaborer/Faq';
import Icone from '@/components/ui/Icone';

export const metadata: Metadata = {
  title: 'Collaborer avec Face2Flow',
  description:
    'Marques, artistes et créateurs : rejoignez Face2Flow et partagez votre créativité avec une communauté passionnée de culture urbaine. Proposition d’article, interview, partenariat média, contribution créative.',
  alternates: { canonical: '/collaborer' },
  openGraph: {
    title: 'Collaborer avec Face2Flow',
    description:
      'Rejoignez notre média et partagez votre créativité avec une communauté passionnée.',
    url: '/collaborer',
  },
};

export default function PageCollaborer() {
  return (
    <>
      <EnTetePage
        surtitre="Marques, artistes & créateurs"
        titre="Collaborer"
        accroche="Rejoignez notre média et partagez votre créativité avec une communauté passionnée. Une question, une suggestion, un projet ? Écrivez-nous."
      />

      {/* Pourquoi collaborer */}
      <section className="bg-f2f-black py-20 sm:py-24">
        <div className="conteneur-f2f">
          <h2 className="titre-massif text-[7.5vw] leading-[0.96] sm:text-[1.95rem] lg:text-[2.5rem]">
            Pourquoi collaborer avec nous ?
          </h2>

          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {RAISONS_COLLABORER.map((raison) => (
              <li
                key={raison.titre}
                className="groupe-carte surface-beton reflet-holo relative overflow-hidden p-8 transition-transform duration-500 hover:-translate-y-2"
              >
                <span className="flex h-12 w-12 items-center justify-center border border-f2f-yellow/40 bg-f2f-black/60">
                  <Icone nom={raison.icone} className="h-6 w-6 text-f2f-yellow" />
                </span>
                <h3 className="mt-4 font-condensed text-2xl uppercase tracking-[0.1em] text-f2f-white">
                  {raison.titre}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-f2f-grey">
                  {raison.texte}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Comment collaborer + formulaire */}
      <section className="bg-f2f-black py-20 sm:py-24">
        <div className="conteneur-f2f grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
          <div>
            <h2 className="titre-massif text-[7.5vw] leading-[0.96] sm:text-[1.95rem] lg:text-[2.5rem]">
              Comment collaborer ?
            </h2>

            <ol className="mt-10 space-y-8">
              {ETAPES_COLLABORER.map((etape, index) => (
                <li key={etape.titre} className="flex gap-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-f2f-yellow/50 font-display text-lg text-f2f-yellow">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="font-condensed text-xl uppercase tracking-[0.1em] text-f2f-white">
                      {etape.titre}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-f2f-grey">
                      {etape.texte}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Coordonnées, reprises de l'ancienne page Contact */}
            <div className="mt-12 space-y-6 border-t border-f2f-white/10 pt-10">
              <div>
                <h3 className="font-condensed text-sm uppercase tracking-[0.3em] text-f2f-grey">
                  Email
                </h3>
                <a
                  href={`mailto:${SITE.email}`}
                  className="mt-1 block font-condensed text-xl text-f2f-yellow hover:text-f2f-gold"
                >
                  {SITE.email}
                </a>
              </div>

              <div>
                <h3 className="font-condensed text-sm uppercase tracking-[0.3em] text-f2f-grey">
                  Réseaux sociaux
                </h3>
                <ul className="mt-2 space-y-1 text-sm text-f2f-mist">
                  <li>
                    Instagram{' '}
                    <a
                      href={SITE.reseaux.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-f2f-yellow"
                    >
                      {SITE.pseudos.instagram}
                    </a>
                  </li>
                  <li>
                    TikTok{' '}
                    <a
                      href={SITE.reseaux.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-f2f-yellow"
                    >
                      {SITE.pseudos.tiktok}
                    </a>
                  </li>
                  <li>
                    YouTube{' '}
                    <a
                      href={SITE.reseaux.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-f2f-yellow"
                    >
                      {SITE.pseudos.youtube}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-14">
            <FormulaireCollaborer />
            <Faq questions={FAQ} />
          </div>
        </div>
      </section>

      {/* Ils ont collaboré avec nous */}
      {TEMOIGNAGES.length > 0 && (
        <section className="bg-f2f-black py-20 sm:py-24">
          <div className="conteneur-f2f">
            <h2 className="titre-massif text-[7.5vw] leading-[0.96] sm:text-[1.95rem] lg:text-[2.5rem]">
              Ils ont collaboré avec nous
            </h2>

            <ul className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {TEMOIGNAGES.map((temoignage) => (
                <li
                  key={temoignage.nom}
                  className="groupe-carte surface-beton reflet-holo relative overflow-hidden p-8"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden border border-f2f-yellow/40">
                      <Image
                        src={temoignage.photo}
                        alt={temoignage.nom}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-condensed text-xl uppercase tracking-[0.1em] text-f2f-white">
                        {temoignage.nom}
                      </h3>
                      <p className="font-condensed text-xs uppercase tracking-[0.25em] text-f2f-yellow">
                        {temoignage.role}
                      </p>
                    </div>
                  </div>

                  <blockquote className="mt-5 text-sm leading-relaxed text-f2f-mist">
                    « {temoignage.texte} »
                  </blockquote>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
