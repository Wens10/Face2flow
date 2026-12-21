import type { Metadata } from 'next';
import { SITE } from '@/content/donnees-site';
import EnTetePage from '@/components/ui/EnTetePage';

export const metadata: Metadata = {
  title: 'Mentions légales',
  description:
    'Mentions légales du site Face2Flow : éditeur, hébergement, propriété intellectuelle et responsabilité.',
  alternates: { canonical: '/mentions-legales' },
  robots: { index: true, follow: true },
};

export default function PageMentionsLegales() {
  return (
    <>
      <EnTetePage surtitre="Informations" titre="Mentions légales" />

      <section className="border-t border-f2f-yellow/15 bg-f2f-ink py-16 sm:py-20">
        <div className="conteneur-f2f mx-auto max-w-3xl space-y-12">
          <section>
            <h2 className="font-condensed text-2xl uppercase tracking-[0.12em] text-f2f-yellow">
              Éditeur du site
            </h2>
            <p className="mt-4 leading-relaxed text-f2f-mist">
              <strong className="text-f2f-white">
                Face2Flow par Wenceslas BOUITY
              </strong>
              <br />
              Média culturel indépendant
              <br />
              Responsable de la publication : Wenceslas BOUITY
              <br />
              Email :{' '}
              <a
                href={`mailto:${SITE.emailLegal}`}
                className="text-f2f-yellow underline underline-offset-4"
              >
                {SITE.emailLegal}
              </a>
            </p>
          </section>

          <section>
            <h2 className="font-condensed text-2xl uppercase tracking-[0.12em] text-f2f-yellow">
              Hébergement
            </h2>
            <p className="mt-4 leading-relaxed text-f2f-mist">
              Le site est hébergé par :
              <br />
              <strong className="text-f2f-white">Vercel</strong>
              <br />
              Site web :{' '}
              <a
                href="https://vercel.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-f2f-yellow underline underline-offset-4"
              >
                https://vercel.com/
              </a>
            </p>
          </section>

          <section>
            <h2 className="font-condensed text-2xl uppercase tracking-[0.12em] text-f2f-yellow">
              Propriété intellectuelle
            </h2>
            <p className="mt-4 leading-relaxed text-f2f-mist">
              L’ensemble des contenus présents sur le site Face2Flow (textes,
              images, vidéos, logos, graphismes, etc.) sont protégés par le droit
              d’auteur.
            </p>
            <p className="mt-4 leading-relaxed text-f2f-mist">
              Toute reproduction, représentation ou diffusion, totale ou
              partielle, sans autorisation préalable est strictement interdite.
            </p>
          </section>

          <section>
            <h2 className="font-condensed text-2xl uppercase tracking-[0.12em] text-f2f-yellow">
              Responsabilité
            </h2>
            <p className="mt-4 leading-relaxed text-f2f-mist">
              Face2Flow s’efforce de fournir des informations exactes et à jour,
              mais ne saurait être tenu responsable des erreurs ou omissions.
            </p>
          </section>

          <section>
            <h2 className="font-condensed text-2xl uppercase tracking-[0.12em] text-f2f-yellow">
              Liens externes
            </h2>
            <p className="mt-4 leading-relaxed text-f2f-mist">
              Le site peut contenir des liens vers des sites tiers. Face2Flow
              n’exerce aucun contrôle sur ces sites et décline toute
              responsabilité quant à leur contenu.
            </p>
          </section>
        </div>
      </section>
    </>
  );
}
