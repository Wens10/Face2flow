import Link from 'next/link';
import { creerClientServeur } from '@/lib/supabase/server';
import type { Article } from '@/lib/types';
import TableauArticles from '@/components/admin/TableauArticles';
import { Message } from '@/components/admin/UiAdmin';

export const dynamic = 'force-dynamic';

export default async function PageAdmin() {
  const supabase = await creerClientServeur();

  // Connecté, les policies RLS donnent accès à tout, brouillons compris
  const { data, error } = (await supabase
    ?.from('articles')
    .select('*')
    .order('publie_le', { ascending: false, nullsFirst: false })
    .order('created_at', { ascending: false })) ?? { data: null, error: null };

  const articles = (data ?? []) as Article[];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="surtitre text-[10px]">Tableau de bord</p>
          <h1 className="titre-massif mt-3 text-[1.95rem] sm:text-[2.5rem]">Articles</h1>
          <p className="mt-3 text-sm text-f2f-grey">
            Rédigez, programmez et publiez. La publication déclenche la
            revalidation du site.
          </p>
        </div>

        <nav className="flex flex-wrap gap-3">
          <Link
            href="/admin/moments"
            data-sans-transition="true"
            className="border border-f2f-yellow/40 px-5 py-2.5 font-condensed text-sm uppercase tracking-[0.18em] text-f2f-yellow transition-colors hover:bg-f2f-yellow hover:text-f2f-black"
          >
            Moments F2F
          </Link>
          <Link
            href="/admin/equipe"
            data-sans-transition="true"
            className="border border-f2f-yellow/40 px-5 py-2.5 font-condensed text-sm uppercase tracking-[0.18em] text-f2f-yellow transition-colors hover:bg-f2f-yellow hover:text-f2f-black"
          >
            Équipe
          </Link>
        </nav>
      </header>

      {error && (
        <Message type="erreur">
          Lecture des articles impossible : {error.message}. Vérifiez que
          supabase/schema.sql a bien été exécuté.
        </Message>
      )}

      <TableauArticles articles={articles} />
    </div>
  );
}
