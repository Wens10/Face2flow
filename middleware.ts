import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import {
  SUPABASE_ANON_KEY,
  SUPABASE_URL,
  supabaseConfigure,
} from '@/lib/supabase/config';

/**
 * Protège l'espace /admin et rafraîchit la session Supabase à chaque requête.
 *
 * Règles :
 *   • /admin/connexion est toujours accessible
 *   • toute autre page /admin exige une session valide
 *   • un visiteur déjà connecté qui ouvre /admin/connexion est renvoyé au
 *     tableau de bord
 */
export async function middleware(requete: NextRequest) {
  const chemin = requete.nextUrl.pathname;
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
  matcher: ['/admin/:path*'],
};
