'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { creerClientNavigateur } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

const LIENS = [
  { href: '/admin', libelle: 'Tableau de bord' },
  { href: '/admin/moments', libelle: 'Moments F2F' },
  { href: '/admin/equipe', libelle: 'Équipe' },
] as const;

/** Barre de navigation de l'espace administrateur. */
export default function NavAdmin({ email }: { email: string | null }) {
  const chemin = usePathname();
  const router = useRouter();
  const [deconnexion, setDeconnexion] = useState(false);

  const seDeconnecter = async () => {
    const supabase = creerClientNavigateur();
    if (!supabase) return;
    setDeconnexion(true);
    await supabase.auth.signOut();
    router.push('/admin/connexion');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-f2f-yellow/20 bg-f2f-black/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-3">
            <Image
              src="/images/logo-f2f-removebg-preview.webp"
              alt="Face2Flow"
              width={200}
              height={88}
              unoptimized
              className="h-8 w-auto"
            />
            <span className="font-condensed text-sm uppercase tracking-[0.3em] text-f2f-yellow">
              Admin
            </span>
          </Link>

          <nav className="flex flex-wrap gap-1">
            {LIENS.map((lien) => {
              const actif =
                lien.href === '/admin'
                  ? chemin === '/admin' || chemin.startsWith('/admin/articles')
                  : chemin.startsWith(lien.href);

              return (
                <Link
                  key={lien.href}
                  href={lien.href}
                  data-sans-transition="true"
                  className={cn(
                    'px-3 py-2 font-condensed text-sm uppercase tracking-[0.18em] transition-colors',
                    actif
                      ? 'text-f2f-yellow'
                      : 'text-f2f-mist hover:text-f2f-white',
                  )}
                >
                  {lien.libelle}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/"
            target="_blank"
            className="font-condensed text-xs uppercase tracking-[0.18em] text-f2f-grey hover:text-f2f-yellow"
          >
            Voir le site ↗
          </Link>

          {email && (
            <span className="hidden text-xs text-f2f-grey sm:inline">
              {email}
            </span>
          )}

          <button
            type="button"
            onClick={seDeconnecter}
            disabled={deconnexion}
            className="border border-f2f-white/20 px-3 py-1.5 font-condensed text-xs uppercase tracking-[0.18em] text-f2f-mist transition-colors hover:border-f2f-yellow hover:text-f2f-yellow disabled:opacity-50"
          >
            {deconnexion ? 'Déconnexion…' : 'Déconnexion'}
          </button>
        </div>
      </div>
    </header>
  );
}
