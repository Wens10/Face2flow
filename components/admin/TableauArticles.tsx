'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Article } from '@/lib/types';
import { creerClientNavigateur } from '@/lib/supabase/client';
import { revaliderSite } from '@/app/admin/actions';
import { formaterDate } from '@/lib/utils';
import { Bouton, Etiquette, Message, classesChamp } from './UiAdmin';

/**
 * Liste des articles de l'admin : recherche, filtre par statut, et suppression
 * avec confirmation explicite (on demande de taper le mot « supprimer »).
 */
export default function TableauArticles({
  articles: initiaux,
}: {
  articles: Article[];
}) {
  const router = useRouter();
  const [articles, setArticles] = useState(initiaux);
  const [recherche, setRecherche] = useState('');
  const [statut, setStatut] = useState<'tous' | Article['statut']>('tous');
  const [aSupprimer, setASupprimer] = useState<Article | null>(null);
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);

  const filtres = useMemo(() => {
    const terme = recherche.trim().toLowerCase();
    return articles.filter((article) => {
      if (statut !== 'tous' && article.statut !== statut) return false;
      if (!terme) return true;
      return [article.titre, article.categorie, article.slug, ...article.tags]
        .join(' ')
        .toLowerCase()
        .includes(terme);
    });
  }, [articles, recherche, statut]);

  const supprimer = async () => {
    if (!aSupprimer) return;
    const supabase = creerClientNavigateur();
    if (!supabase) return;

    setOccupe(true);
    setErreur('');

    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', aSupprimer.id);

    setOccupe(false);

    if (error) {
      setErreur(`Suppression impossible : ${error.message}`);
      return;
    }

    setArticles((liste) => liste.filter((a) => a.id !== aSupprimer.id));
    setMessage(`« ${aSupprimer.titre} » a été supprimé.`);
    setASupprimer(null);
    setConfirmation('');
    await revaliderSite();
    router.refresh();
  };

  const compte = (valeur: Article['statut']) =>
    articles.filter((a) => a.statut === valeur).length;

  return (
    <div className="space-y-6">
      {/* Compteurs par statut */}
      <div className="grid gap-4 sm:grid-cols-4">
        {(
          [
            ['tous', 'Tous', articles.length],
            ['publie', 'Publiés', compte('publie')],
            ['programme', 'Programmés', compte('programme')],
            ['brouillon', 'Brouillons', compte('brouillon')],
          ] as const
        ).map(([valeur, libelle, nombre]) => (
          <button
            key={valeur}
            type="button"
            onClick={() => setStatut(valeur)}
            aria-pressed={statut === valeur}
            className={`border p-4 text-left transition-colors ${
              statut === valeur
                ? 'border-f2f-yellow bg-f2f-yellow/10'
                : 'border-f2f-yellow/20 bg-f2f-coal hover:border-f2f-yellow/50'
            }`}
          >
            <span className="block font-display text-3xl text-f2f-white">
              {nombre}
            </span>
            <span className="font-condensed text-xs uppercase tracking-[0.25em] text-f2f-grey">
              {libelle}
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="w-full sm:w-80">
          <label htmlFor="recherche-admin" className="sr-only">
            Rechercher un article
          </label>
          <input
            id="recherche-admin"
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher par titre, slug, catégorie…"
            className={classesChamp}
          />
        </div>

        <Link href="/admin/articles/nouveau" data-sans-transition="true">
          <Bouton>+ Nouvel article</Bouton>
        </Link>
      </div>

      {message && <Message type="succes">{message}</Message>}
      {erreur && <Message type="erreur">{erreur}</Message>}

      {/* Liste */}
      {filtres.length === 0 ? (
        <p className="border border-f2f-yellow/20 bg-f2f-coal p-10 text-center text-f2f-grey">
          Aucun article ne correspond.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtres.map((article) => (
            <li
              key={article.id}
              className="flex flex-wrap items-center gap-4 border border-f2f-yellow/20 bg-f2f-coal p-4"
            >
              <div className="relative h-16 w-24 shrink-0 overflow-hidden border border-f2f-white/10 bg-f2f-black">
                {article.couverture && (
                  <Image
                    src={article.couverture}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="min-w-[200px] flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <Etiquette statut={article.statut} />
                  <span className="font-condensed text-xs uppercase tracking-[0.2em] text-f2f-yellow">
                    {article.categorie}
                  </span>
                  <span className="font-condensed text-xs uppercase tracking-[0.2em] text-f2f-grey">
                    {article.modele}
                  </span>
                </div>

                <h3 className="mt-1.5 font-condensed text-lg uppercase leading-tight tracking-[0.04em] text-f2f-white">
                  {article.titre}
                </h3>

                <p className="mt-1 text-xs text-f2f-grey">
                  /articles/{article.slug}
                  {article.publie_le && (
                    <>
                      <span className="mx-2 text-f2f-yellow">•</span>
                      {formaterDate(article.publie_le)}
                    </>
                  )}
                </p>
              </div>

              <div className="flex shrink-0 gap-2">
                {article.statut === 'publie' && (
                  <Link
                    href={`/articles/${article.slug}`}
                    target="_blank"
                    data-sans-transition="true"
                  >
                    <Bouton variante="discret">Voir</Bouton>
                  </Link>
                )}
                <Link
                  href={`/admin/articles/${article.id}`}
                  data-sans-transition="true"
                >
                  <Bouton variante="contour">Modifier</Bouton>
                </Link>
                <Bouton
                  variante="danger"
                  onClick={() => {
                    setASupprimer(article);
                    setConfirmation('');
                    setErreur('');
                  }}
                >
                  Supprimer
                </Bouton>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Confirmation de suppression */}
      {aSupprimer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmer la suppression"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-5"
        >
          <div className="w-full max-w-md border border-red-500/40 bg-f2f-coal p-7">
            <h2 className="font-condensed text-2xl uppercase tracking-[0.12em] text-red-300">
              Supprimer cet article ?
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-f2f-mist">
              «&nbsp;{aSupprimer.titre}&nbsp;» sera définitivement supprimé de la
              base. Cette action est irréversible.
            </p>

            <p className="mt-5 text-xs uppercase tracking-[0.2em] text-f2f-grey">
              Tapez <span className="text-red-300">supprimer</span> pour
              confirmer
            </p>
            <input
              type="text"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              className={`${classesChamp} mt-2`}
              autoFocus
            />

            {erreur && (
              <div className="mt-4">
                <Message type="erreur">{erreur}</Message>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <Bouton
                variante="discret"
                onClick={() => {
                  setASupprimer(null);
                  setConfirmation('');
                }}
              >
                Annuler
              </Bouton>
              <Bouton
                variante="danger"
                disabled={
                  confirmation.trim().toLowerCase() !== 'supprimer' || occupe
                }
                onClick={supprimer}
              >
                {occupe ? 'Suppression…' : 'Supprimer définitivement'}
              </Bouton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
