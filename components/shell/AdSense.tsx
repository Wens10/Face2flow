'use client';

import Script from 'next/script';
import { useEffect, useRef } from 'react';
import { SITE } from '@/content/donnees-site';

/**
 * Chargement du script Google AdSense (ca-pub-9662797327175556), repris de
 * l'ancien site. Chargé après l'hydratation pour ne pas pénaliser le LCP.
 * À monter une seule fois, dans le layout racine.
 */
export function ScriptAdSense() {
  if (!SITE.adsenseClient) return null;

  return (
    <Script
      id="google-adsense"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adsenseClient}`}
    />
  );
}

/**
 * Emplacement publicitaire AdSense.
 *
 * `slot` est l'identifiant du bloc créé dans l'interface AdSense. Sans slot,
 * on affiche une annonce automatique (format fluide), ce qui fonctionne avec
 * les « Auto ads » activées sur le compte.
 */
export function EmplacementAdSense({
  slot,
  format = 'auto',
  className,
}: {
  slot?: string;
  format?: string;
  className?: string;
}) {
  const pousse = useRef(false);

  useEffect(() => {
    if (pousse.current) return;
    pousse.current = true;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      /* bloqueur de pub : on n'affiche simplement rien */
    }
  }, []);

  if (!SITE.adsenseClient) return null;

  return (
    // `emplacement-pub` : tant que l'annonce n'est pas remplie (ou qu'un
    // bloqueur l'empêche), le bloc reste invisible — un rectangle blanc sur
    // fond noir serait pire que pas d'annonce du tout. Voir globals.css.
    <div className={`emplacement-pub ${className ?? ''}`}>
      <p className="mb-2 text-center font-condensed text-[10px] uppercase tracking-[0.4em] text-f2f-grey/60">
        Annonce
      </p>
      <ins
        className="adsbygoogle block"
        style={{ display: 'block', background: 'transparent' }}
        data-ad-client={SITE.adsenseClient}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
