import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_ANON_KEY, SUPABASE_URL, supabaseConfigure } from './config';

/**
 * Client Supabase pour les Server Components et les Server Actions.
 * Lit et écrit la session dans les cookies Next.
 */
export async function creerClientServeur() {
  if (!supabaseConfigure) return null;

  const magasin = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return magasin.getAll();
      },
      setAll(cookiesAEcrire) {
        try {
          for (const { name, value, options } of cookiesAEcrire) {
            magasin.set(name, value, options);
          }
        } catch {
          // Appelé depuis un Server Component : Next interdit l'écriture de
          // cookies ici. Le middleware rafraîchit déjà la session, donc on
          // peut ignorer l'erreur sans conséquence.
        }
      },
    },
  });
}

/**
 * Client de lecture publique, sans session : utilisé par les pages du site
 * pour lire le contenu publié. Évite de dépendre des cookies, ce qui permet
 * de garder les pages statiques / ISR.
 */
export function creerClientPublic() {
  if (!supabaseConfigure) return null;

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {
        /* lecture seule */
      },
    },
  });
}
