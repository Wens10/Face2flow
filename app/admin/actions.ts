'use server';

import { revalidatePath } from 'next/cache';
import { creerClientServeur } from '@/lib/supabase/server';

/**
 * Revalidation ISR déclenchée depuis l'admin après une publication ou une
 * modification. Seul un utilisateur connecté peut l'appeler.
 */
export async function revaliderSite(slugArticle?: string) {
  const supabase = await creerClientServeur();
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };

  if (!data.user) {
    return { ok: false, message: 'Non autorisé.' };
  }

  revalidatePath('/', 'page');
  revalidatePath('/articles', 'page');
  revalidatePath('/talents', 'page');
  revalidatePath('/sitemap.xml');

  if (slugArticle) {
    revalidatePath(`/articles/${slugArticle}`, 'page');
  } else {
    revalidatePath('/articles/[slug]', 'page');
  }

  return { ok: true, message: 'Site mis à jour.' };
}
