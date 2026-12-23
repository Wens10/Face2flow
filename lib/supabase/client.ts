'use client';

import { createBrowserClient } from '@supabase/ssr';
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigure } from './config';

/**
 * Client Supabase côté navigateur (espace admin).
 * Renvoie null si les clés ne sont pas configurées : l'admin affiche alors
 * un message d'installation plutôt que de planter.
 */
export function creerClientNavigateur() {
  if (!supabaseConfigure) return null;
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}
