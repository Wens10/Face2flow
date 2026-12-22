'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type {
  Article,
  ModeleArticle,
  StatutArticle,
  Talent,
} from '@/lib/types';
import { CATEGORIES_ARTICLES } from '@/content/donnees-site';
import { creerClientNavigateur } from '@/lib/supabase/client';
import { revaliderSite } from '@/app/admin/actions';
import { slugifier, texteBrut } from '@/lib/utils';
import RenduArticle, {
  LIBELLES_MODELES,
} from '@/components/articles/RenduArticle';
import EditeurTiptap from './EditeurTiptap';
import TeleverseurImage from './TeleverseurImage';
import { Bouton, Carte, Champ, Message, classesChamp } from './UiAdmin';

/** Valeurs par défaut d'un nouvel article. */
function articleVide(): Article {
  return {
    id: '',
    slug: '',
    titre: '',
    categorie: 'Culture',
    extrait: '',
    contenu: '',
    modele: 'actu',
    statut: 'brouillon',
    couverture: null,
    couverture_blur: null,
    couverture_alt: null,
    talent_id: null,
    meta_titre: null,
    meta_description: null,
    tags: [],
    video_url: null,
    publie_le: null,
  };
}

/** « 2026-04-13T10:00:00Z » → « 2026-04-13T10:00 » pour <input datetime-local>. */
function versChampDate(valeur: string | null) {
  if (!valeur) return '';
  const date = new Date(valeur);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function EditeurArticle({
  article: initial,
  talents,
  estNouveau,
}: {
  article: Article | null;
  talents: Talent[];
  estNouveau: boolean;
}) {
  const router = useRouter();
  const [article, setArticle] = useState<Article>(initial ?? articleVide());
  const [slugManuel, setSlugManuel] = useState(!estNouveau);
  const [tagsTexte, setTagsTexte] = useState(
    (initial?.tags ?? []).join(', '),
  );
  const [apercu, setApercu] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const premierRendu = useRef(true);

  // Slug automatique à partir du titre, tant qu'il n'a pas été modifié à la main
  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    if (slugManuel) return;
    setArticle((a) => ({ ...a, slug: slugifier(a.titre) }));
  }, [article.titre, slugManuel]);

  const modifier = <C extends keyof Article>(champ: C, valeur: Article[C]) =>
    setArticle((a) => ({ ...a, [champ]: valeur }));

  const talentChoisi = useMemo(
    () => talents.find((t) => t.id === article.talent_id) ?? null,
    [talents, article.talent_id],
  );

  const enregistrer = async (statutVoulu?: StatutArticle) => {
    const supabase = creerClientNavigateur();
    if (!supabase) return;

    const statut = statutVoulu ?? article.statut;

    // Garde-fous avant écriture
    if (!article.titre.trim()) {
      setErreur('Le titre est obligatoire.');
      return;
    }
    if (!article.slug.trim()) {
      setErreur('Le slug est obligatoire.');
      return;
    }
    if (statut === 'programme' && !article.publie_le) {
      setErreur(
        'Un article programmé a besoin d’une date de publication future.',
      );
      return;
    }

    setOccupe(true);
    setErreur('');
    setMessage('');

    // Un article publié sans date prend la date du jour
    const publieLe =
      statut === 'brouillon'
        ? article.publie_le
        : article.publie_le || new Date().toISOString();

    const charge = {
      slug: article.slug.trim(),
      titre: article.titre.trim(),
      categorie: article.categorie,
      extrait: article.extrait || null,
      contenu: article.contenu || null,
      modele: article.modele,
      statut,
      couverture: article.couverture,
      couverture_alt: article.couverture_alt,
      talent_id: article.talent_id,
      meta_titre: article.meta_titre || null,
      meta_description:
        article.meta_description || article.extrait || texteBrut(article.contenu),
      tags: tagsTexte
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      video_url: article.video_url || null,
      publie_le: publieLe,
    };

    const requete = estNouveau
      ? supabase.from('articles').insert(charge).select('id, slug').single()
      : supabase
          .from('articles')
          .update(charge)
          .eq('id', article.id)
          .select('id, slug')
          .single();

    const { data, error } = await requete;

    if (error) {
      setOccupe(false);
      setErreur(
        error.code === '23505'
          ? 'Ce slug est déjà utilisé par un autre article. Changez-le.'
          : `Enregistrement impossible : ${error.message}`,
      );
      return;
    }

    // Publication → revalidation ISR immédiate
    await revaliderSite(charge.slug);

    setOccupe(false);
    setMessage(
      statut === 'publie'
        ? 'Article publié. Le site est à jour.'
        : statut === 'programme'
          ? 'Article programmé. Il apparaîtra à la date prévue.'
          : 'Brouillon enregistré.',
    );

    if (estNouveau && data?.id) {
      router.replace(`/admin/articles/${data.id}`);
      router.refresh();
    } else {
      setArticle((a) => ({ ...a, statut, publie_le: publieLe }));
      router.refresh();
    }
  };

  /* ───────────────────────── Aperçu en direct ───────────────────────── */
  if (apercu) {
    return (
      <div className="-mx-5 -my-8 sm:-mx-8 sm:-my-10">
        <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-4 border-b border-f2f-yellow/30 bg-f2f-black/95 px-5 py-3 backdrop-blur-md sm:px-8">
          <p className="font-condensed text-sm uppercase tracking-[0.25em] text-f2f-yellow">
            Aperçu — modèle « {article.modele} »
          </p>
          <Bouton variante="contour" onClick={() => setApercu(false)}>
            ← Revenir à l&apos;édition
          </Bouton>
        </div>

        <div className="bg-f2f-black">
          <RenduArticle
            article={article}
            talent={talentChoisi}
            corps={
              <div
                className="contenu-article"
                // Contenu que l'admin vient de taper, affiché dans son propre
                // navigateur : pas de nettoyage ici. Le nettoyage a lieu côté
                // serveur au moment du rendu public (voir ContenuRiche).
                dangerouslySetInnerHTML={{ __html: article.contenu ?? '' }}
              />
            }
          />
        </div>
      </div>
    );
  }

  /* ───────────────────────────── Édition ───────────────────────────── */
  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <Link
            href="/admin"
            data-sans-transition="true"
            className="font-condensed text-xs uppercase tracking-[0.2em] text-f2f-grey hover:text-f2f-yellow"
          >
            ← Tableau de bord
          </Link>
          <h1 className="titre-massif mt-3 text-[1.875rem] sm:text-[2.25rem]">
            {estNouveau ? 'Nouvel article' : 'Modifier l’article'}
          </h1>
        </div>

        <div className="flex flex-wrap gap-3">
          <Bouton variante="discret" onClick={() => setApercu(true)}>
            Aperçu
          </Bouton>
          <Bouton
            variante="contour"
            onClick={() => enregistrer('brouillon')}
            disabled={occupe}
          >
            Enregistrer le brouillon
          </Bouton>
          <Bouton onClick={() => enregistrer('publie')} disabled={occupe}>
            {occupe ? 'Enregistrement…' : 'Publier'}
          </Bouton>
        </div>
      </header>

      {message && <Message type="succes">{message}</Message>}
      {erreur && <Message type="erreur">{erreur}</Message>}

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        {/* Colonne principale */}
        <div className="space-y-7">
          <Carte>
            <div className="space-y-5">
              <Champ label="Titre" obligatoire>
                <input
                  type="text"
                  value={article.titre}
                  onChange={(e) => modifier('titre', e.target.value)}
                  placeholder="Titre de l’article"
                  className={`${classesChamp} font-condensed text-lg uppercase`}
                />
              </Champ>

              <Champ
                label="Slug (adresse de la page)"
                aide={`La page sera publiée sur /articles/${article.slug || '…'}`}
                obligatoire
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={article.slug}
                    onChange={(e) => {
                      setSlugManuel(true);
                      modifier('slug', slugifier(e.target.value));
                    }}
                    className={classesChamp}
                  />
                  <Bouton
                    type="button"
                    variante="discret"
                    onClick={() => {
                      setSlugManuel(false);
                      modifier('slug', slugifier(article.titre));
                    }}
                  >
                    Auto
                  </Bouton>
                </div>
              </Champ>

              <Champ
                label="Extrait"
                aide="Affiché sur les cartes et en chapô. Sert aussi de meta description par défaut."
              >
                <textarea
                  rows={3}
                  value={article.extrait ?? ''}
                  onChange={(e) => modifier('extrait', e.target.value)}
                  className={`${classesChamp} resize-y`}
                />
              </Champ>
            </div>
          </Carte>

          <Carte titre="Contenu">
            <EditeurTiptap
              contenu={article.contenu ?? ''}
              surChangement={(html) => modifier('contenu', html)}
            />
          </Carte>

          <Carte titre="Référencement">
            <div className="space-y-5">
              <Champ
                label="Meta title"
                aide="Laissez vide pour reprendre le titre de l’article."
              >
                <input
                  type="text"
                  value={article.meta_titre ?? ''}
                  onChange={(e) => modifier('meta_titre', e.target.value)}
                  maxLength={70}
                  className={classesChamp}
                />
              </Champ>

              <Champ
                label="Meta description"
                aide="Laissez vide pour reprendre l’extrait. 160 caractères maximum."
              >
                <textarea
                  rows={3}
                  maxLength={170}
                  value={article.meta_description ?? ''}
                  onChange={(e) => modifier('meta_description', e.target.value)}
                  className={`${classesChamp} resize-y`}
                />
              </Champ>

              <Champ label="Tags" aide="Séparés par des virgules.">
                <input
                  type="text"
                  value={tagsTexte}
                  onChange={(e) => setTagsTexte(e.target.value)}
                  placeholder="musique, diaspora, podcast"
                  className={classesChamp}
                />
              </Champ>
            </div>
          </Carte>
        </div>

        {/* Colonne latérale */}
        <div className="space-y-7">
          <Carte titre="Publication">
            <div className="space-y-5">
              <Champ label="Statut">
                <select
                  value={article.statut}
                  onChange={(e) =>
                    modifier('statut', e.target.value as StatutArticle)
                  }
                  className={classesChamp}
                >
                  <option value="brouillon">Brouillon</option>
                  <option value="publie">Publié</option>
                  <option value="programme">Programmé</option>
                </select>
              </Champ>

              <Champ
                label="Date de publication"
                aide="Une date future avec le statut « Programmé » publie l’article automatiquement."
              >
                <input
                  type="datetime-local"
                  value={versChampDate(article.publie_le)}
                  onChange={(e) =>
                    modifier(
                      'publie_le',
                      e.target.value
                        ? new Date(e.target.value).toISOString()
                        : null,
                    )
                  }
                  className={classesChamp}
                />
              </Champ>
            </div>
          </Carte>

          <Carte titre="Mise en page">
            <Champ label="Modèle">
              <select
                value={article.modele}
                onChange={(e) =>
                  modifier('modele', e.target.value as ModeleArticle)
                }
                className={classesChamp}
              >
                {(
                  Object.keys(LIBELLES_MODELES) as Array<
                    keyof typeof LIBELLES_MODELES
                  >
                ).map((cle) => (
                  <option key={cle} value={cle}>
                    {cle}
                  </option>
                ))}
              </select>
            </Champ>

            <p className="mt-3 text-xs leading-relaxed text-f2f-grey">
              {LIBELLES_MODELES[article.modele]}
            </p>
          </Carte>

          <Carte titre="Classement">
            <div className="space-y-5">
              <Champ label="Catégorie">
                <select
                  value={article.categorie}
                  onChange={(e) => modifier('categorie', e.target.value)}
                  className={classesChamp}
                >
                  {CATEGORIES_ARTICLES.map((categorie) => (
                    <option key={categorie} value={categorie}>
                      {categorie}
                    </option>
                  ))}
                </select>
              </Champ>

              <Champ
                label="Talent associé"
                aide="Utilisé par les modèles Interview et Portrait."
              >
                <select
                  value={article.talent_id ?? ''}
                  onChange={(e) =>
                    modifier('talent_id', e.target.value || null)
                  }
                  className={classesChamp}
                >
                  <option value="">Aucun</option>
                  {talents.map((talent) => (
                    <option key={talent.id} value={talent.id}>
                      {talent.nom}
                    </option>
                  ))}
                </select>
              </Champ>
            </div>
          </Carte>

          <Carte titre="Couverture">
            <div className="space-y-5">
              <TeleverseurImage
                valeur={article.couverture}
                surChangement={(url) => modifier('couverture', url)}
                prefixe="couverture-"
                label="Image de couverture"
              />

              <Champ
                label="Texte alternatif"
                aide="Décrit l’image pour les lecteurs d’écran et le référencement."
              >
                <input
                  type="text"
                  value={article.couverture_alt ?? ''}
                  onChange={(e) => modifier('couverture_alt', e.target.value)}
                  className={classesChamp}
                />
              </Champ>

              <Champ
                label="Vidéo principale"
                aide="Lien YouTube affiché en haut de l’article (optionnel)."
              >
                <input
                  type="url"
                  value={article.video_url ?? ''}
                  onChange={(e) => modifier('video_url', e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=…"
                  className={classesChamp}
                />
              </Champ>
            </div>
          </Carte>
        </div>
      </div>
    </div>
  );
}
