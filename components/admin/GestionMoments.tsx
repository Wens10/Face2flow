'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Moment, TypeMoment } from '@/lib/types';
import { MOMENTS } from '@/content/donnees-site';
import { creerClientNavigateur } from '@/lib/supabase/client';
import { revaliderSite } from '@/app/admin/actions';
import {
  LIMITE_VIDEO_DURE,
  compresserImage,
  extrairePremiereFrame,
  televerser,
} from '@/lib/televersement';
import { embedTiktok, idYoutube, tailleLisible } from '@/lib/utils';
import { Bouton, Carte, Champ, Message, classesChamp } from './UiAdmin';

type Brouillon = Omit<Moment, 'id'> & { id: string };

/* ────────────────────────── Une ligne réordonnable ────────────────────────── */

function LigneMoment({
  moment,
  surModifier,
  surSupprimer,
}: {
  moment: Moment;
  surModifier: (champs: Partial<Moment>) => void;
  surSupprimer: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: moment.id });

  const vignette = moment.poster || moment.thumb || moment.url;
  const estImage = moment.type === 'photo' || Boolean(moment.poster);

  return (
    <li
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.6 : 1,
      }}
      className="border border-f2f-yellow/20 bg-f2f-coal"
    >
      <div className="flex flex-wrap items-start gap-4 p-4">
        {/* Poignée de glisser-déposer */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Déplacer : ${moment.legende || 'média'}`}
          className="mt-1 cursor-grab border border-f2f-white/15 px-2.5 py-2 text-f2f-grey hover:border-f2f-yellow hover:text-f2f-yellow active:cursor-grabbing"
        >
          ⠿
        </button>

        {/* Vignette */}
        <div className="relative h-20 w-28 shrink-0 overflow-hidden border border-f2f-white/10 bg-f2f-black">
          {estImage && vignette ? (
            <Image
              src={vignette}
              alt=""
              fill
              sizes="112px"
              unoptimized
              className="object-cover"
            />
          ) : (
            <span className="flex h-full items-center justify-center font-condensed text-[10px] uppercase tracking-[0.2em] text-f2f-grey">
              {moment.type}
            </span>
          )}

          {moment.type !== 'photo' && (
            <span className="absolute bottom-1 right-1 bg-f2f-yellow px-1.5 text-[10px] text-f2f-black">
              ▶
            </span>
          )}
        </div>

        {/* Champs */}
        <div className="grid min-w-[240px] flex-1 gap-3 sm:grid-cols-3">
          <label className="sm:col-span-3">
            <span className="mb-1 block font-condensed text-[10px] uppercase tracking-[0.25em] text-f2f-grey">
              Légende
            </span>
            <input
              type="text"
              value={moment.legende ?? ''}
              onChange={(e) => surModifier({ legende: e.target.value })}
              placeholder="Sur le plateau F2F"
              className={classesChamp}
            />
          </label>

          <label>
            <span className="mb-1 block font-condensed text-[10px] uppercase tracking-[0.25em] text-f2f-grey">
              Tournage
            </span>
            <input
              type="text"
              value={moment.tournage ?? ''}
              onChange={(e) => surModifier({ tournage: e.target.value })}
              placeholder="Tournage F2F"
              className={classesChamp}
            />
          </label>

          <label>
            <span className="mb-1 block font-condensed text-[10px] uppercase tracking-[0.25em] text-f2f-grey">
              Invité
            </span>
            <input
              type="text"
              value={moment.invite ?? ''}
              onChange={(e) => surModifier({ invite: e.target.value })}
              placeholder="Nom de l’invité"
              className={classesChamp}
            />
          </label>

          <label>
            <span className="mb-1 block font-condensed text-[10px] uppercase tracking-[0.25em] text-f2f-grey">
              Date
            </span>
            <input
              type="date"
              value={moment.prise_le ?? ''}
              onChange={(e) => surModifier({ prise_le: e.target.value || null })}
              className={classesChamp}
            />
          </label>

          {moment.type !== 'photo' && (
            <label className="sm:col-span-3">
              <span className="mb-1 block font-condensed text-[10px] uppercase tracking-[0.25em] text-f2f-grey">
                Poster (généré automatiquement, modifiable)
              </span>
              <input
                type="url"
                value={moment.poster ?? ''}
                onChange={(e) => surModifier({ poster: e.target.value || null })}
                placeholder="https://…"
                className={classesChamp}
              />
            </label>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 flex-col gap-2">
          <Bouton
            type="button"
            variante={moment.visible ? 'contour' : 'discret'}
            onClick={() => surModifier({ visible: !moment.visible })}
          >
            {moment.visible ? 'Visible' : 'Masqué'}
          </Bouton>
          <Bouton type="button" variante="danger" onClick={surSupprimer}>
            Supprimer
          </Bouton>
        </div>
      </div>
    </li>
  );
}

/* ──────────────────────────── Écran de gestion ───────────────────────────── */

export default function GestionMoments({
  moments: initiaux,
}: {
  moments: Moment[];
}) {
  const router = useRouter();
  const entreeFichiers = useRef<HTMLInputElement>(null);
  const [moments, setMoments] = useState<Moment[]>(initiaux);
  const [survol, setSurvol] = useState(false);
  const [progression, setProgression] = useState('');
  const [message, setMessage] = useState('');
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [aSupprimer, setASupprimer] = useState<Moment | null>(null);
  const [lienEmbed, setLienEmbed] = useState('');

  const capteurs = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  /* ── Envoi de fichiers (photos et vidéos) ─────────────────────────────── */
  const envoyerFichiers = async (fichiers: FileList | null) => {
    if (!fichiers || fichiers.length === 0) return;

    const supabase = creerClientNavigateur();
    if (!supabase) {
      setErreur('Supabase n’est pas configuré.');
      return;
    }

    setOccupe(true);
    setErreur('');
    setMessage('');

    const liste = Array.from(fichiers);
    const ajoutes: Moment[] = [];
    const refuses: string[] = [];
    let ordre = moments.length;

    for (const [index, fichier] of liste.entries()) {
      setProgression(`${index + 1} / ${liste.length} — ${fichier.name}`);

      const estVideo = fichier.type.startsWith('video/');
      const estPhoto = fichier.type.startsWith('image/');

      if (!estVideo && !estPhoto) {
        refuses.push(`${fichier.name} : format non pris en charge`);
        continue;
      }

      // L'offre gratuite Supabase limite le stockage : au-delà de 50 Mo,
      // mieux vaut héberger la vidéo sur YouTube et coller le lien.
      if (estVideo && fichier.size > LIMITE_VIDEO_DURE) {
        refuses.push(
          `${fichier.name} (${tailleLisible(
            fichier.size,
          )}) : au-delà de ${tailleLisible(
            LIMITE_VIDEO_DURE,
          )}, mettez la vidéo sur YouTube et collez le lien ci-dessous.`,
        );
        continue;
      }

      try {
        if (estPhoto) {
          const compresse = await compresserImage(fichier);
          const { url } = await televerser(
            supabase,
            'moments',
            compresse,
            'moment-',
          );
          ajoutes.push({
            id: `nouveau-${Date.now()}-${index}`,
            type: 'photo',
            url,
            poster: null,
            thumb: url,
            blur: null,
            legende: '',
            tournage: 'Tournage F2F',
            invite: null,
            prise_le: null,
            largeur: null,
            hauteur: null,
            ordre: ++ordre,
            visible: true,
          });
        } else {
          // Poster : première frame extraite dans le navigateur
          setProgression(`${index + 1} / ${liste.length} — poster de ${fichier.name}`);
          const frame = await extrairePremiereFrame(fichier);
          let poster: string | null = null;
          if (frame) {
            const { url } = await televerser(
              supabase,
              'moments',
              frame,
              'poster-',
            );
            poster = url;
          }

          setProgression(`${index + 1} / ${liste.length} — envoi de ${fichier.name}`);
          const { url } = await televerser(
            supabase,
            'moments',
            fichier,
            'video-',
          );

          ajoutes.push({
            id: `nouveau-${Date.now()}-${index}`,
            type: 'video',
            url,
            poster,
            thumb: poster,
            blur: null,
            legende: '',
            tournage: 'Tournage F2F',
            invite: null,
            prise_le: null,
            largeur: null,
            hauteur: null,
            ordre: ++ordre,
            visible: true,
          });
        }
      } catch (e) {
        refuses.push(
          `${fichier.name} : ${e instanceof Error ? e.message : 'échec de l’envoi'}`,
        );
      }
    }

    // Insertion en base
    if (ajoutes.length > 0) {
      const { data, error } = await supabase
        .from('moments')
        .insert(
          ajoutes.map(({ id: _id, ...reste }) => reste),
        )
        .select('*');

      if (error) {
        setErreur(`Enregistrement impossible : ${error.message}`);
      } else {
        setMoments((liste) => [...liste, ...((data ?? []) as Moment[])]);
        setMessage(
          `${ajoutes.length} média${ajoutes.length > 1 ? 's' : ''} ajouté${
            ajoutes.length > 1 ? 's' : ''
          }.`,
        );
        await revaliderSite();
        router.refresh();
      }
    }

    if (refuses.length > 0) {
      setErreur(refuses.join('\n'));
    }

    setProgression('');
    setOccupe(false);
  };

  /* ── Ajout par lien YouTube / TikTok ──────────────────────────────────── */
  const ajouterLien = async () => {
    const url = lienEmbed.trim();
    if (!url) return;

    const youtube = idYoutube(url);
    const tiktok = embedTiktok(url);

    if (!youtube && !tiktok) {
      setErreur(
        'Lien non reconnu. Collez un lien de vidéo YouTube ou TikTok.',
      );
      return;
    }

    const supabase = creerClientNavigateur();
    if (!supabase) return;

    setOccupe(true);
    setErreur('');

    const nouveau = {
      type: 'embed' as TypeMoment,
      url,
      poster: youtube ? `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg` : null,
      thumb: youtube ? `https://i.ytimg.com/vi/${youtube}/hqdefault.jpg` : null,
      legende: '',
      tournage: 'Tournage F2F',
      invite: null,
      prise_le: null,
      ordre: moments.length + 1,
      visible: true,
    };

    const { data, error } = await supabase
      .from('moments')
      .insert(nouveau)
      .select('*')
      .single();

    setOccupe(false);

    if (error) {
      setErreur(`Enregistrement impossible : ${error.message}`);
      return;
    }

    setMoments((liste) => [...liste, data as Moment]);
    setLienEmbed('');
    setMessage('Lien ajouté.');
    await revaliderSite();
    router.refresh();
  };

  /* ── Modification d'une ligne ─────────────────────────────────────────── */
  const modifier = async (id: string, champs: Partial<Moment>) => {
    setMoments((liste) =>
      liste.map((m) => (m.id === id ? { ...m, ...champs } : m)),
    );

    const supabase = creerClientNavigateur();
    if (!supabase) return;

    const { error } = await supabase.from('moments').update(champs).eq('id', id);
    if (error) setErreur(`Mise à jour impossible : ${error.message}`);
  };

  /* ── Réordonnancement ─────────────────────────────────────────────────── */
  const surFinGlisse = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const depart = moments.findIndex((m) => m.id === active.id);
    const arrivee = moments.findIndex((m) => m.id === over.id);
    const reordonnes = arrayMove(moments, depart, arrivee).map((m, i) => ({
      ...m,
      ordre: i + 1,
    }));

    setMoments(reordonnes);

    const supabase = creerClientNavigateur();
    if (!supabase) return;

    // Mise à jour de l'ordre, ligne par ligne
    await Promise.all(
      reordonnes.map((m) =>
        supabase.from('moments').update({ ordre: m.ordre }).eq('id', m.id),
      ),
    );

    await revaliderSite();
  };

  /* ── Suppression ──────────────────────────────────────────────────────── */
  const supprimer = async () => {
    if (!aSupprimer) return;
    const supabase = creerClientNavigateur();
    if (!supabase) return;

    setOccupe(true);
    const { error } = await supabase
      .from('moments')
      .delete()
      .eq('id', aSupprimer.id);
    setOccupe(false);

    if (error) {
      setErreur(`Suppression impossible : ${error.message}`);
      return;
    }

    setMoments((liste) => liste.filter((m) => m.id !== aSupprimer.id));
    setMessage('Média supprimé.');
    setASupprimer(null);
    await revaliderSite();
    router.refresh();
  };

  /* ── Import des 11 photos de départ ───────────────────────────────────── */
  const importerDepart = async () => {
    const supabase = creerClientNavigateur();
    if (!supabase) return;

    setOccupe(true);
    setErreur('');

    const { data, error } = await supabase
      .from('moments')
      .insert(
        MOMENTS.map(({ id: _id, ...reste }) => reste),
      )
      .select('*');

    setOccupe(false);

    if (error) {
      setErreur(`Import impossible : ${error.message}`);
      return;
    }

    setMoments((liste) => [...liste, ...((data ?? []) as Moment[])]);
    setMessage(`${data?.length ?? 0} photos de tournage importées.`);
    await revaliderSite();
    router.refresh();
  };

  return (
    <div className="space-y-7">
      <header>
        <p className="surtitre text-[10px]">Backstage</p>
        <h1 className="titre-massif mt-3 text-[1.95rem] sm:text-[2.5rem]">Moments F2F</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-f2f-grey">
          Ajoutez les photos et les vidéos de chaque tournage. Elles alimentent
          le carrousel 3D de la page d&apos;accueil. Les photos sont compressées
          automatiquement, et le poster des vidéos est généré à partir de la
          première image.
        </p>
      </header>

      {message && <Message type="succes">{message}</Message>}
      {erreur && (
        <Message type="erreur">
          <span className="whitespace-pre-line">{erreur}</span>
        </Message>
      )}

      {/* Zone de dépôt */}
      <Carte titre="Ajouter des médias">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setSurvol(true);
          }}
          onDragLeave={() => setSurvol(false)}
          onDrop={(e) => {
            e.preventDefault();
            setSurvol(false);
            void envoyerFichiers(e.dataTransfer.files);
          }}
          className={`flex min-h-[180px] flex-col items-center justify-center gap-3 border-2 border-dashed p-8 text-center transition-colors ${
            survol
              ? 'border-f2f-yellow bg-f2f-yellow/10'
              : 'border-f2f-yellow/25 bg-f2f-black'
          }`}
        >
          <p className="font-condensed text-lg uppercase tracking-[0.2em] text-f2f-white">
            {occupe ? 'Envoi en cours…' : 'Glissez vos photos et vidéos ici'}
          </p>

          {progression && (
            <p className="font-condensed text-xs uppercase tracking-[0.2em] text-f2f-yellow">
              {progression}
            </p>
          )}

          <p className="max-w-md text-xs leading-relaxed text-f2f-grey">
            Photos : JPG, PNG, WebP — compressées en WebP, 2000 px max.
            <br />
            Vidéos : MP4 ou WebM, {tailleLisible(LIMITE_VIDEO_DURE)} maximum.
            Au-delà, mettez la vidéo sur YouTube et collez le lien ci-dessous
            (l&apos;offre gratuite Supabase limite le stockage à 1 Go).
          </p>

          <input
            ref={entreeFichiers}
            type="file"
            accept="image/*,video/mp4,video/webm,video/quicktime"
            multiple
            hidden
            onChange={(e) => {
              void envoyerFichiers(e.target.files);
              e.target.value = '';
            }}
          />

          <Bouton
            type="button"
            variante="contour"
            onClick={() => entreeFichiers.current?.click()}
            disabled={occupe}
          >
            Choisir des fichiers
          </Bouton>
        </div>

        {/* Ajout par lien */}
        <div className="mt-6 border-t border-f2f-white/10 pt-6">
          <Champ
            label="…ou ajouter un lien YouTube / TikTok"
            aide="Pratique pour les vidéos longues : rien n’est stocké chez Supabase."
          >
            <div className="flex flex-wrap gap-2">
              <input
                type="url"
                value={lienEmbed}
                onChange={(e) => setLienEmbed(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=…"
                className={`${classesChamp} flex-1`}
              />
              <Bouton
                type="button"
                onClick={ajouterLien}
                disabled={occupe || !lienEmbed.trim()}
              >
                Ajouter
              </Bouton>
            </div>
          </Champ>
        </div>
      </Carte>

      {/* Liste réordonnable */}
      <Carte
        titre={`Médias (${moments.length})`}
        action={
          moments.length === 0 ? (
            <Bouton
              type="button"
              variante="contour"
              onClick={importerDepart}
              disabled={occupe}
            >
              Importer les 11 photos de tournage
            </Bouton>
          ) : null
        }
      >
        {moments.length === 0 ? (
          <p className="p-6 text-center text-sm text-f2f-grey">
            Aucun média pour l&apos;instant. Déposez des fichiers ci-dessus, ou
            importez les 11 photos de tournage déjà converties.
          </p>
        ) : (
          <DndContext
            sensors={capteurs}
            collisionDetection={closestCenter}
            onDragEnd={surFinGlisse}
          >
            <SortableContext
              items={moments.map((m) => m.id)}
              strategy={verticalListSortingStrategy}
            >
              <ul className="space-y-3">
                {moments.map((moment) => (
                  <LigneMoment
                    key={moment.id}
                    moment={moment}
                    surModifier={(champs) => modifier(moment.id, champs)}
                    surSupprimer={() => setASupprimer(moment)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </Carte>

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
              Supprimer ce média ?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-f2f-mist">
              {aSupprimer.legende
                ? `« ${aSupprimer.legende} » sera retiré du carrousel.`
                : 'Ce média sera retiré du carrousel.'}{' '}
              Le fichier reste dans le stockage Supabase : vous pouvez le
              nettoyer depuis le tableau de bord Supabase si besoin.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <Bouton variante="discret" onClick={() => setASupprimer(null)}>
                Annuler
              </Bouton>
              <Bouton variante="danger" onClick={supprimer} disabled={occupe}>
                {occupe ? 'Suppression…' : 'Supprimer'}
              </Bouton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
