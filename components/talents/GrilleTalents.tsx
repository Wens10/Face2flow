'use client';

import { useMemo, useState } from 'react';
import type { Talent } from '@/lib/types';
import CarteTalent from '@/components/ui/CarteTalent';

/** Grille complète des talents, avec recherche par nom, rôle ou catégorie. */
export default function GrilleTalents({ talents }: { talents: Talent[] }) {
  const [recherche, setRecherche] = useState('');

  const filtres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    if (!terme) return talents;

    return talents.filter((talent) =>
      [talent.nom, talent.role ?? '', talent.categorie ?? '', talent.bio ?? '']
        .join(' ')
        .toLowerCase()
        .includes(terme),
    );
  }, [talents, recherche]);

  return (
    <>
      <div className="conteneur-f2f flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <label htmlFor="recherche-talents" className="sr-only">
            Rechercher un talent
          </label>
          <input
            id="recherche-talents"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un talent"
            className="w-full border border-f2f-yellow/30 bg-f2f-coal px-4 py-3 text-sm text-f2f-white placeholder:text-f2f-grey/70 focus:border-f2f-yellow focus:outline-none"
          />
        </div>

        <p
          className="font-condensed text-sm uppercase tracking-[0.25em] text-f2f-grey"
          aria-live="polite"
        >
          {filtres.length} talent{filtres.length > 1 ? 's' : ''}
        </p>
      </div>

      <div className="conteneur-f2f mt-9">
        {filtres.length === 0 ? (
          <p className="border border-f2f-yellow/20 bg-f2f-coal p-10 text-center text-f2f-grey">
            Aucun talent ne correspond à cette recherche.
          </p>
        ) : (
          <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filtres.map((talent, index) => (
              <li key={talent.id}>
                <CarteTalent talent={talent} priorite={index < 3} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
