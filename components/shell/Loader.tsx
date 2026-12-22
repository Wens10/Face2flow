'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useMouvementReduit } from '@/lib/hooks';

/** Durée totale du loader d'entrée — volontairement sous 1,5 s. */
const DUREE = 1250;
const CLE_SESSION = 'f2f-loader-vu';

/**
 * Loader d'entrée : fond noir, lignes de scan, le logo F2F apparaît avec un
 * balayage jaune et une barre de progression, puis le rideau se retire vers
 * le haut. Ne se joue qu'une fois par session.
 */
export default function Loader() {
  const mouvementReduit = useMouvementReduit();
  const [etat, setEtat] = useState<'inconnu' | 'actif' | 'sortie' | 'fini'>(
    'inconnu',
  );
  const [progression, setProgression] = useState(0);

  useEffect(() => {
    // Déjà vu pendant cette session, ou mouvement réduit → on saute
    let dejaVu = false;
    try {
      dejaVu = window.sessionStorage.getItem(CLE_SESSION) === '1';
    } catch {
      dejaVu = false;
    }

    if (dejaVu || mouvementReduit) {
      setEtat('fini');
      return;
    }

    setEtat('actif');
    document.body.style.overflow = 'hidden';

    const debut = performance.now();
    let image = 0;

    const avancer = (maintenant: number) => {
      const ratio = Math.min(1, (maintenant - debut) / DUREE);
      setProgression(ratio);
      if (ratio < 1) image = requestAnimationFrame(avancer);
    };
    image = requestAnimationFrame(avancer);

    const sortie = window.setTimeout(() => setEtat('sortie'), DUREE);
    const fin = window.setTimeout(() => {
      setEtat('fini');
      document.body.style.overflow = '';
      try {
        window.sessionStorage.setItem(CLE_SESSION, '1');
      } catch {
        /* mode privé : tant pis, le loader se rejouera */
      }
    }, DUREE + 420);

    return () => {
      cancelAnimationFrame(image);
      window.clearTimeout(sortie);
      window.clearTimeout(fin);
      document.body.style.overflow = '';
    };
  }, [mouvementReduit]);

  if (etat === 'fini' || etat === 'inconnu') return null;

  const sort = etat === 'sortie';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-f2f-black"
      style={{
        transform: sort ? 'translateY(-100%)' : 'translateY(0)',
        transition: 'transform 420ms cubic-bezier(0.76, 0, 0.24, 1)',
      }}
      role="status"
      aria-label="Chargement de Face2Flow"
    >
      <div className="pointer-events-none absolute inset-0 bg-scan-lines opacity-40" />

      <div className="relative flex w-[min(80vw,420px)] flex-col items-center gap-7">
        <div className="relative">
          <Image
            src="/images/logo-f2f-removebg-preview.webp"
            alt="Face2Flow"
            width={200}
            height={88}
            priority
            unoptimized
            className="w-[180px] drop-shadow-[0_0_28px_rgba(228,181,49,0.45)] sm:w-[220px]"
          />
          {/* Balayage jaune qui révèle le logo */}
          <div
            className="pointer-events-none absolute inset-0 bg-yellow-sweep mix-blend-overlay"
            style={{
              transform: `translateX(${-120 + progression * 240}%)`,
            }}
          />
        </div>

        <p className="surtitre text-[10px] sm:text-xs">
          EXPRIME-TOI SANS FILTRE
        </p>

        {/* Barre de progression */}
        <div className="h-[2px] w-full overflow-hidden bg-f2f-white/10">
          <div
            className="h-full bg-f2f-yellow"
            style={{
              width: `${Math.round(progression * 100)}%`,
              boxShadow: '0 0 14px rgba(228,181,49,0.8)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
