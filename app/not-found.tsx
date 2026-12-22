import Link from 'next/link';

export const metadata = {
  title: 'Page introuvable',
  robots: { index: false, follow: true },
};

export default function PageIntrouvable() {
  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-f2f-black">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-scan-lines opacity-30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 50% 40%, rgba(228,181,49,0.16), transparent 70%)',
        }}
      />

      <div className="conteneur-f2f relative text-center">
        <p className="surtitre text-xs">Erreur 404</p>

        <h1 className="titre-massif mt-5 text-[26vw] leading-[0.8] text-f2f-yellow sm:text-[12rem]">
          404
        </h1>

        <p className="mx-auto mt-6 max-w-lg font-condensed text-2xl uppercase leading-snug tracking-wide text-f2f-white">
          Cette page a quitté le plateau
        </p>

        <p className="mx-auto mt-4 max-w-md text-sm text-f2f-grey">
          Le lien est peut-être ancien, ou l&apos;article a changé d&apos;adresse.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="btn-f2f">
            Retour à l&apos;accueil
          </Link>
          <Link href="/articles" className="btn-f2f-contour">
            Voir les articles
          </Link>
        </div>
      </div>
    </main>
  );
}
