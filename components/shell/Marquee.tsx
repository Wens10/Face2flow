import { cn } from '@/lib/utils';

/**
 * Bande défilante « FACE2FLOW • EXPRIME-TOI SANS FILTRE • ».
 * Le contenu est dupliqué une fois : l'animation translate de -50 %, ce qui
 * donne une boucle parfaitement continue.
 */
export default function Marquee({
  mots,
  vitesse = 'normale',
  className,
  inverse = false,
}: {
  mots: readonly string[];
  vitesse?: 'normale' | 'lente';
  className?: string;
  inverse?: boolean;
}) {
  const suite = [...mots, ...mots, ...mots, ...mots];

  return (
    <div
      className={cn(
        'relative flex w-full overflow-hidden border-y border-f2f-yellow/25 bg-f2f-black/80 py-3',
        className,
      )}
      aria-hidden="true"
    >
      <div
        className={cn(
          'flex shrink-0 items-center whitespace-nowrap',
          vitesse === 'lente' ? 'animate-marquee-slow' : 'animate-marquee',
        )}
        style={inverse ? { animationDirection: 'reverse' } : undefined}
      >
        {[0, 1].map((bloc) => (
          <span key={bloc} className="flex items-center">
            {suite.map((mot, index) => (
              <span key={`${bloc}-${index}`} className="flex items-center">
                <span className="px-5 font-condensed text-lg uppercase tracking-[0.3em] text-f2f-white/85 sm:text-xl">
                  {mot}
                </span>
                <span className="text-f2f-yellow">•</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
