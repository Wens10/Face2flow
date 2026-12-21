import type { Article, Talent } from '@/lib/types';
import ModeleInterview from './modeles/ModeleInterview';
import ModeleReportage from './modeles/ModeleReportage';
import ModelePortrait from './modeles/ModelePortrait';
import ModeleActu from './modeles/ModeleActu';

/**
 * Aiguillage vers l'un des 4 modèles de mise en page, selon le champ `modele`
 * choisi dans l'espace administrateur. Sert aussi à l'aperçu en direct.
 */
export default function RenduArticle({
  article,
  talent = null,
}: {
  article: Article;
  talent?: Talent | null;
}) {
  switch (article.modele) {
    case 'interview':
      return <ModeleInterview article={article} talent={talent} />;
    case 'reportage':
      return <ModeleReportage article={article} />;
    case 'portrait':
      return <ModelePortrait article={article} talent={talent} />;
    case 'actu':
    default:
      return <ModeleActu article={article} />;
  }
}

/** Libellés lisibles des modèles, pour les menus de l'admin. */
export const LIBELLES_MODELES = {
  interview: 'Interview — grande photo, questions en jaune, citations géantes',
  reportage: 'Reportage photo — galerie plein écran, mise en page magazine',
  portrait: 'Portrait talent — fiche du talent puis le récit',
  actu: 'Actu / Brève — format court, lecture rapide',
} as const;
