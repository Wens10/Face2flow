import { notFound } from 'next/navigation';
import { creerClientServeur } from '@/lib/supabase/server';
import type { Article, Talent } from '@/lib/types';
import EditeurArticle from '@/components/admin/EditeurArticle';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Éditeur d’article',
  robots: { index: false, follow: false },
};

export default async function PageEditeurArticle({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const estNouveau = id === 'nouveau';

  const supabase = await creerClientServeur();
  if (!supabase) notFound();

  const { data: talents } = await supabase
    .from('talents')
    .select('*')
    .order('ordre', { ascending: true });

  let article: Article | null = null;

  if (!estNouveau) {
    const { data } = await supabase
      .from('articles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!data) notFound();
    article = data as Article;
  }

  return (
    <EditeurArticle
      article={article}
      talents={(talents ?? []) as Talent[]}
      estNouveau={estNouveau}
    />
  );
}
