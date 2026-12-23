import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
/*
 * Import relatif volontaire, et non l'alias `@/lib/supabase/config`.
 *
 * Le middleware est compilé à part, pour l'Edge Runtime. Selon le bundler
 * utilisé, l'alias `@/` n'y est pas toujours résolu : l'import reste alors
 * littéral dans le fichier produit et le déploiement est refusé avec
 * « The Edge Function "middleware" is referencing unsupported modules ».
 * Un chemin relatif ne dépend d'aucune configuration et ne peut pas échouer.
 */
import {
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  supabaseConfigure,
} from './lib/supabase/config';

/**
 * Anciennes URLs qui ne diffèrent de la nouvelle que par la casse.
 *
 * Elles ne peuvent pas passer par `redirects()` dans next.config.ts : Next y
 * compile les sources sans tenir compte de la casse, si bien qu'une règle
 * `/Talents → /talents` se déclencherait aussi sur `/talents` et bouclerait
 * (ERR_TOO_MANY_REDIRECTS). Ici la comparaison est exacte, donc sans risque.
 */
const ANCIENNES_URLS_CASSE: Record<string, string> = {
  '/Talents': '/talents',
  '/Articles': '/articles',
  '/A_propos': '/#mission',
  '/Collabs': '/collaborer',
};

/**
 * Protège l'espace /admin, rafraîchit la session Supabase à chaque requête,
 * et assure les redirections 301 sensibles à la casse.
 *
 * Règles de l'admin :
 *   • /admin/connexion est toujours accessible
 *   • toute autre page /admin exige une session valide
 *   • un visiteur déjà connecté qui ouvre /admin/connexion est renvoyé au
 *     tableau de bord
 */
export async function middleware(requete: NextRequest) {
  const chemin = requete.nextUrl.pathname;

  // 301 des anciennes URLs dont seule la casse change
  const destination = ANCIENNES_URLS_CASSE[chemin];
  if (destination) {
    return NextResponse.redirect(new URL(destination, requete.url), 301);
  }

  if (!chemin.startsWith('/admin')) {
    return NextResponse.next();
  }

  const estPageConnexion = chemin.startsWith('/admin/connexion');

  // Supabase non configuré : on laisse passer. L'admin affichera lui-même
  // la marche à suivre pour renseigner les clés.
  if (!supabaseConfigure) {
    return NextResponse.next();
  }

  let reponse = NextResponse.next({ request: requete });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return requete.cookies.getAll();
      },
      setAll(cookiesAEcrire) {
        for (const { name, value } of cookiesAEcrire) {
          requete.cookies.set(name, value);
        }
        reponse = NextResponse.next({ request: requete });
        for (const { name, value, options } of cookiesAEcrire) {
          reponse.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !estPageConnexion) {
    const url = requete.nextUrl.clone();
    url.pathname = '/admin/connexion';
    url.searchParams.set('suite', chemin);
    return NextResponse.redirect(url);
  }

  if (user && estPageConnexion) {
    const url = requete.nextUrl.clone();
    url.pathname = '/admin';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return reponse;
}

export const config = {
  matcher: [
    '/admin/:path*',
    // Anciennes URLs sensibles à la casse (voir ANCIENNES_URLS_CASSE)
    '/Talents',
    '/Articles',
    '/A_propos',
    '/Collabs',
  ],
};
