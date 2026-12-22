import EnTete from '@/components/shell/EnTete';
import PiedDePage from '@/components/shell/PiedDePage';
import Loader from '@/components/shell/Loader';
import Grain from '@/components/shell/Grain';
import TransitionPages from '@/components/shell/TransitionPages';
import FournisseurScroll from '@/components/shell/FournisseurScroll';

/**
 * Habillage du site public : scroll fluide, loader d'entrée, grain animé,
 * transitions de page, en-tête et pied de page. Le curseur reste celui du
 * système : un curseur dessiné disparaît dans certains navigateurs.
 * L'espace /admin n'en hérite pas (il a son propre layout, plus sobre).
 */
export default function LayoutSite({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FournisseurScroll>
      <Loader />
      <Grain />
      <TransitionPages />

      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[95] focus:bg-f2f-yellow focus:px-4 focus:py-2 focus:font-condensed focus:uppercase focus:text-f2f-black"
      >
        Aller au contenu
      </a>

      <EnTete />

      <main id="contenu" className="relative z-10">
        {children}
      </main>

      <PiedDePage />
    </FournisseurScroll>
  );
}
