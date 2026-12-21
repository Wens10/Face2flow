import type { Metadata } from 'next';
import { MARQUEE, SITE } from '@/content/donnees-site';
import {
  obtenirArticles,
  obtenirFondateurs,
  obtenirMoments,
  obtenirTalents,
} from '@/lib/donnees';
import Hero from '@/components/accueil/Hero';
import Mission from '@/components/accueil/Mission';
import Fondateurs from '@/components/accueil/Fondateurs';
import Videos from '@/components/accueil/Videos';
import Moments from '@/components/accueil/Moments';
import TalentsApercu from '@/components/accueil/TalentsApercu';
import ArticlesApercu from '@/components/accueil/ArticlesApercu';
import Marquee from '@/components/shell/Marquee';

export const metadata: Metadata = {
  title: `${SITE.nom} — ${SITE.accrocheCourte}`,
  description: SITE.description,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${SITE.nom} — ${SITE.accrocheCourte}`,
    description: SITE.description,
    url: '/',
  },
};

/** Revalidation ISR : le contenu Supabase est rafraîchi au plus toutes les minutes. */
export const revalidate = 60;

export default async function PageAccueil() {
  // Les quatre lectures partent en parallèle
  const [fondateurs, talents, articles, moments] = await Promise.all([
    obtenirFondateurs(),
    obtenirTalents(),
    obtenirArticles(),
    obtenirMoments(),
  ]);

  return (
    <>
      <Hero />

      <Marquee mots={MARQUEE} />

      <Mission />

      <Fondateurs fondateurs={fondateurs} />

      <Videos />

      <Moments moments={moments} />

      <Marquee mots={MARQUEE} vitesse="lente" inverse />

      <TalentsApercu talents={talents} />

      <ArticlesApercu articles={articles} />
    </>
  );
}
