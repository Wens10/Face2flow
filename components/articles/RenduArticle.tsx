import type { Article, Talent } from '@/lib/types';
import ModeleInterview from './modeles/ModeleInterview';
import ModeleReportage from './modeles/ModeleReportage';
import ModelePortrait from './modeles/ModelePortrait';
import ModeleActu from './modeles/ModeleActu';

/**
 * Aiguillage vers l'un des 4 modèles de mise en page, selon le champ `modele`
 * choisi dans l'espace administrateur.
 *
 * Le corps de l'article est passé en prop (`corps`) plutôt qu'importé ici :
 *   • côté site, la page passe <ContenuRiche/>, qui nettoie le HTML sur le
 *     serveur avec sanitize-html ;
 *   • côté admin, l'aperçu en direct passe le HTML de l'éditeur tel quel.
 * C'est ce qui permet d'utiliser exactement les mêmes modèles dans les deux
 * cas, sans embarquer sanitize-html dans le bundle du navigateur.
 */
export default function RenduArticle({
  article,
  talent = null,
  corps,
}: {
  article: Article;
  talent?: Talent | null;
  corps: React.ReactNode;
}) {
  switch (article.modele) {
    case 'interview':
      return (
        <ModeleInterview article={article} talent={talent} corps={corps} />
      );
    case 'reportage':
      return <ModeleReportage article={article} corps={corps} />;
    case 'portrait':
      return <ModelePortrait article={article} talent={talent} corps={corps} />;
    case 'actu':
    default:
      return <ModeleActu article={article} corps={corps} />;
  }
}

/** Libellés lisibles des modèles, pour les menus de l'admin. */
export const LIBELLES_MODELES = {
  interview: 'Interview — grande photo, questions en jaune, citations géantes',
  reportage: 'Reportage photo — galerie plein écran, mise en page magazine',
  portrait: 'Portrait talent — fiche du talent puis le récit',
  actu: 'Actu / Brève — format court, lecture rapide',
} as const;
