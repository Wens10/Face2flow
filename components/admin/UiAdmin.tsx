'use client';

import { cn } from '@/lib/utils';

/** Petite bibliothèque de composants partagés par l'espace administrateur. */

export function Champ({
  label,
  aide,
  children,
  obligatoire,
}: {
  label: string;
  aide?: string;
  children: React.ReactNode;
  obligatoire?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-2 block font-condensed text-xs uppercase tracking-[0.25em] text-f2f-grey">
        {label}
        {obligatoire && <span className="ml-1 text-f2f-yellow">*</span>}
      </span>
      {children}
      {aide && <span className="mt-1.5 block text-xs text-f2f-grey/70">{aide}</span>}
    </label>
  );
}

export const classesChamp =
  'w-full border border-f2f-yellow/25 bg-f2f-black px-4 py-3 text-sm text-f2f-white placeholder:text-f2f-grey/60 transition-colors focus:border-f2f-yellow focus:outline-none';

export function Bouton({
  variante = 'principal',
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: 'principal' | 'contour' | 'danger' | 'discret';
}) {
  const variantes = {
    principal:
      'bg-f2f-yellow text-f2f-black hover:brightness-110 disabled:opacity-50',
    contour:
      'border border-f2f-yellow/60 text-f2f-yellow hover:bg-f2f-yellow hover:text-f2f-black disabled:opacity-50',
    danger:
      'border border-red-500/60 text-red-300 hover:bg-red-500 hover:text-white disabled:opacity-50',
    discret:
      'border border-f2f-white/15 text-f2f-mist hover:border-f2f-white/40 disabled:opacity-50',
  } as const;

  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center gap-2 px-5 py-2.5 font-condensed text-sm uppercase tracking-[0.18em] transition-colors disabled:cursor-not-allowed',
        variantes[variante],
        className,
      )}
    />
  );
}

export function Carte({
  titre,
  action,
  children,
  className,
}: {
  titre?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn('border border-f2f-yellow/20 bg-f2f-coal p-6', className)}
    >
      {(titre || action) && (
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {titre && (
            <h2 className="font-condensed text-xl uppercase tracking-[0.15em] text-f2f-white">
              {titre}
            </h2>
          )}
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Etiquette({
  statut,
}: {
  statut: 'brouillon' | 'publie' | 'programme';
}) {
  const styles = {
    publie: 'border-f2f-yellow/60 bg-f2f-yellow/15 text-f2f-yellow',
    brouillon: 'border-f2f-white/25 bg-f2f-white/5 text-f2f-mist',
    programme: 'border-sky-400/50 bg-sky-400/10 text-sky-300',
  } as const;

  const libelles = {
    publie: 'Publié',
    brouillon: 'Brouillon',
    programme: 'Programmé',
  } as const;

  return (
    <span
      className={cn(
        'border px-2.5 py-1 font-condensed text-[11px] uppercase tracking-[0.2em]',
        styles[statut],
      )}
    >
      {libelles[statut]}
    </span>
  );
}

/** Bandeau de message (succès / erreur / info). */
export function Message({
  type = 'info',
  children,
}: {
  type?: 'succes' | 'erreur' | 'info';
  children: React.ReactNode;
}) {
  if (!children) return null;

  const styles = {
    succes: 'border-f2f-yellow/50 bg-f2f-yellow/10 text-f2f-yellow',
    erreur: 'border-red-500/50 bg-red-500/10 text-red-300',
    info: 'border-f2f-white/20 bg-f2f-white/5 text-f2f-mist',
  } as const;

  return (
    <p
      role="status"
      aria-live="polite"
      className={cn('border p-4 text-sm', styles[type])}
    >
      {children}
    </p>
  );
}
