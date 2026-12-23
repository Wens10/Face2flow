/**
 * Configuration Supabase partagée.
 *
 * Le site est conçu pour tourner SANS Supabase : tant que les variables
 * d'environnement ne sont pas renseignées, `supabaseConfigure` vaut false et
 * la couche de données (lib/donnees.ts) sert le contenu de départ local.
 *
 * Ce fichier est aussi importé par `middleware.ts`, qui s'exécute dans
 * l'Edge Runtime : n'y mettre aucune API Node (fs, path, crypto…) ni aucun
 * import d'un module qui en contiendrait. De simples lectures de
 * `process.env` et des constantes, rien d'autre.
 */

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabaseConfigure = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
