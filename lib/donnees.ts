import 'server-only';

import { creerClientPublic } from '@/lib/supabase/server';
import type { Article, Fondateur, Moment, Talent } from '@/lib/types';
import {
  ARTICLES,
  FONDATEURS,
  MOMENTS,
  TALENTS,
} from '@/content/donnees-site';

/**
 * Couche de lecture du contenu du site.
 *
 * Chaque fonction tente d'abord Supabase. Si Supabase n'est pas configuré,
 * ne répond pas, ou renvoie une table vide, on sert le contenu de départ
 * local (content/donnees-site.ts). Conséquence : la preview Vercel de la
 * branche fonctionne entièrement avant même que Wens n'ait créé son projet
 * Supabase, et un incident côté base ne fait jamais tomber le site.
 */

const INTERVALLE_REVALIDATION = 60; // secondes

/** Enveloppe une requête Supabase : jamais d'exception qui remonte. */
async function essayer<T>(
  requete: () => Promise<{ data: T[] | null; error: unknown }>,
  repli: T[],
): Promise<T[]> {
  const client = creerClientPublic();
  if (!client) return repli;

  try {
    const { data, error } = await requete();
    if (error || !data || data.length === 0) return repli;
    return data;
  } catch {
    return repli;
  }
}

// ───────────────────────────── Fondateurs ──────────────────────────────────

export async function obtenirFondateurs(): Promise<Fondateur[]> {
  return essayer<Fondateur>(async () => {
    const client = creerClientPublic()!;
    return client
      .from('team')
      .select('*')
      .eq('visible', true)
      .order('ordre', { ascending: true });
  }, FONDATEURS);
}

// ─────────────────────────────── Talents ───────────────────────────────────

export async function obtenirTalents(): Promise<Talent[]> {
  return essayer<Talent>(async () => {
    const client = creerClientPublic()!;
    return client
      .from('talents')
      .select('*')
      .eq('visible', true)
      .order('ordre', { ascending: true });
  }, TALENTS);
}

export async function obtenirTalent(id: string | null): Promise<Talent | null> {
  if (!id) return null;
  const talents = await obtenirTalents();
  return talents.find((t) => t.id === id || t.slug === id) ?? null;
}

// ────────────────────────────── Articles ───────────────────────────────────

/** Articles visibles du public : publiés, et programmés dont l'heure est passée. */
function filtrerPublies(articles: Article[]): Article[] {
  const maintenant = Date.now();
  return articles
    .filter((a) => {
      if (a.statut === 'publie') {
        return !a.publie_le || new Date(a.publie_le).getTime() <= maintenant;
      }
      if (a.statut === 'programme') {
        return Boolean(
          a.publie_le && new Date(a.publie_le).getTime() <= maintenant,
        );
      }
      return false;
    })
    .sort((a, b) => {
      const da = a.publie_le ? new Date(a.publie_le).getTime() : 0;
      const db = b.publie_le ? new Date(b.publie_le).getTime() : 0;
      return db - da;
    });
}

export async function obtenirArticles(): Promise<Article[]> {
  const lignes = await essayer<Article>(async () => {
    const client = creerClientPublic()!;
    return client
      .from('articles')
      .select('*')
      .in('statut', ['publie', 'programme'])
      .order('publie_le', { ascending: false });
  }, ARTICLES);

  return filtrerPublies(lignes);
}

export async function obtenirArticle(slug: string): Promise<Article | null> {
  const articles = await obtenirArticles();
  return articles.find((a) => a.slug === slug) ?? null;
}

/** Tous les slugs publiés — sert à generateStaticParams et au sitemap. */
export async function obtenirSlugsArticles(): Promise<string[]> {
  const articles = await obtenirArticles();
  return articles.map((a) => a.slug);
}

/** Catégories réellement présentes dans les articles publiés. */
export async function obtenirCategoriesArticles(): Promise<string[]> {
  const articles = await obtenirArticles();
  return [...new Set(articles.map((a) => a.categorie))].sort((a, b) =>
    a.localeCompare(b, 'fr'),
  );
}

/** Articles proches : même catégorie d'abord, puis les plus récents. */
export async function obtenirArticlesLies(
  slug: string,
  limite = 3,
): Promise<Article[]> {
  const articles = await obtenirArticles();
  const courant = articles.find((a) => a.slug === slug);
  if (!courant) return articles.slice(0, limite);

  const memeCategorie = articles.filter(
    (a) => a.slug !== slug && a.categorie === courant.categorie,
  );
  const autres = articles.filter(
    (a) => a.slug !== slug && a.categorie !== courant.categorie,
  );

  return [...memeCategorie, ...autres].slice(0, limite);
}

// ─────────────────────────── Moments F2F ───────────────────────────────────

export async function obtenirMoments(): Promise<Moment[]> {
  return essayer<Moment>(async () => {
    const client = creerClientPublic()!;
    return client
      .from('moments')
      .select('*')
      .eq('visible', true)
      .order('ordre', { ascending: true });
  }, MOMENTS);
}

export const revalidate = INTERVALLE_REVALIDATION;
