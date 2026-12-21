/**
 * Configuration Supabase partagée.
 *
 * Le site est conçu pour tourner SANS Supabase : tant que les variables
 * d'environnement ne sont pas renseignées, `supabaseConfigure` vaut false et
 * la couche de données (lib/donnees.ts) sert le contenu de départ local.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabaseConfigure = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
