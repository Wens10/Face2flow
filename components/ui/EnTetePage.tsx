import TexteRevele from '@/components/ui/TexteRevele';

/**
 * Bandeau de titre commun aux pages intérieures : surtitre, titre massif
 * révélé lettre par lettre, et accroche.
 */
export default function EnTetePage({
  surtitre,
  titre,
  accroche,
  children,
}: {
  surtitre: string;
  titre: string;
  accroche?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-f2f-black pb-14 pt-32 sm:pb-20 sm:pt-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 60% at 20% 0%, rgba(228,181,49,0.16), transparent 70%)',
        }}
      />
      <div aria-hidden="true" className="lignes-scan opacity-30" />

      <div className="conteneur-f2f relative">
        <p className="surtitre mb-5 text-[10px] sm:text-xs">{surtitre}</p>

        <h1 className="titre-massif text-[10.5vw] leading-[0.84] sm:text-[3.75rem] lg:text-[4.5rem]">
          <TexteRevele texte={titre} decalage={22} />
        </h1>

        {accroche && (
          <p className="mt-7 max-w-2xl text-base leading-relaxed text-f2f-mist sm:text-lg">
            {accroche}
          </p>
        )}

        {children}
      </div>
    </section>
  );
}
