import type { Metadata } from 'next';
import { SITE } from '@/content/donnees-site';
import EnTetePage from '@/components/ui/EnTetePage';

export const metadata: Metadata = {
  title: 'Politique de confidentialité',
  description:
    'Politique de confidentialité de Face2Flow : données collectées, finalité, durée de conservation, droits RGPD et cookies.',
  alternates: { canonical: '/politique-de-confidentialite' },
  robots: { index: true, follow: true },
};

const SECTIONS = [
  {
    titre: 'Introduction',
    contenu: [
      'Face2Flow attache une grande importance à la protection de vos données personnelles et au respect de votre vie privée.',
    ],
  },
  {
    titre: 'Données collectées',
    contenu: ['Nous pouvons collecter les données suivantes :'],
    liste: [
      'Nom et prénom',
      'Adresse email',
      'Numéro de téléphone (optionnel)',
      'Contenu des messages envoyés via nos formulaires',
    ],
  },
  {
    titre: 'Finalité de la collecte',
    contenu: ['Les données sont collectées uniquement pour :'],
    liste: [
      'Répondre à vos messages',
      'Gérer les demandes de collaboration',
      'Améliorer nos services',
    ],
  },
  {
    titre: 'Base légale',
    contenu: [
      'Le traitement des données repose sur votre consentement, donné lors de l’envoi d’un formulaire.',
    ],
  },
  {
    titre: 'Durée de conservation',
    contenu: [
      'Les données sont conservées pour une durée maximale de 3 ans à compter du dernier contact.',
    ],
  },
  {
    titre: 'Partage des données',
    contenu: [
      'Les données ne sont jamais vendues. Elles peuvent être transmises uniquement à des prestataires techniques (hébergement, formulaire) dans le cadre du service.',
    ],
  },
  {
    titre: 'Vos droits',
    contenu: ['Conformément au RGPD, vous disposez des droits suivants :'],
    liste: [
      'Droit d’accès',
      'Droit de rectification',
      'Droit à l’effacement',
      'Droit d’opposition',
      'Droit à la limitation',
    ],
    apres: 'Pour exercer vos droits, contactez-nous à :',
  },
  {
    titre: 'Cookies',
    contenu: [
      'Le site Face2Flow ne dépose pas de cookie de suivi publicitaire de son fait. La mesure d’audience Vercel Analytics fonctionne sans cookie. En revanche, les contenus intégrés de tiers (YouTube, TikTok, Instagram) et les annonces Google AdSense peuvent déposer leurs propres cookies lorsque vous les affichez ou les lancez : leur gestion relève de ces services.',
    ],
  },
  {
    titre: 'Modification de la politique',
    contenu: [
      'Cette politique peut être modifiée à tout moment. La version en vigueur est celle publiée sur le site.',
    ],
  },
];

export default function PagePolitique() {
  return (
    <>
      <EnTetePage surtitre="Vos données" titre="Politique de confidentialité" />

      <section className="border-t border-f2f-yellow/15 bg-f2f-ink py-16 sm:py-20">
        <div className="conteneur-f2f mx-auto max-w-3xl space-y-12">
          {SECTIONS.map((section) => (
            <section key={section.titre}>
              <h2 className="font-condensed text-2xl uppercase tracking-[0.12em] text-f2f-yellow">
                {section.titre}
              </h2>

              {section.contenu.map((paragraphe) => (
                <p
                  key={paragraphe}
                  className="mt-4 leading-relaxed text-f2f-mist"
                >
                  {paragraphe}
                </p>
              ))}

              {section.liste && (
                <ul className="mt-4 list-disc space-y-1.5 pl-6 text-f2f-mist marker:text-f2f-yellow">
                  {section.liste.map((element) => (
                    <li key={element}>{element}</li>
                  ))}
                </ul>
              )}

              {section.apres && (
                <p className="mt-4 leading-relaxed text-f2f-mist">
                  {section.apres}{' '}
                  <a
                    href={`mailto:${SITE.email}`}
                    className="text-f2f-yellow underline underline-offset-4"
                  >
                    {SITE.email}
                  </a>
                </p>
              )}
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
