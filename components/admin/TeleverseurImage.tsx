'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { creerClientNavigateur } from '@/lib/supabase/client';
import { compresserImage, televerser } from '@/lib/televersement';
import { Bouton, Message, classesChamp } from './UiAdmin';

/**
 * Champ d'image pour l'admin : glisser-déposer ou sélection de fichier,
 * compression côté client (WebP, 2000 px max), envoi dans Supabase Storage,
 * et possibilité de coller une URL à la main.
 */
export default function TeleverseurImage({
  valeur,
  surChangement,
  bucket = 'images',
  prefixe = '',
  label = 'Image',
  ratio = 'aspect-[16/9]',
}: {
  valeur: string | null;
  surChangement: (url: string | null) => void;
  bucket?: 'images' | 'moments';
  prefixe?: string;
  label?: string;
  ratio?: string;
}) {
  const entree = useRef<HTMLInputElement>(null);
  const [occupe, setOccupe] = useState(false);
  const [erreur, setErreur] = useState('');
  const [survol, setSurvol] = useState(false);

  const traiter = async (fichiers: FileList | null) => {
    const fichier = fichiers?.[0];
    if (!fichier) return;

    if (!fichier.type.startsWith('image/')) {
      setErreur('Ce fichier n’est pas une image.');
      return;
    }

    const supabase = creerClientNavigateur();
    if (!supabase) {
      setErreur('Supabase n’est pas configuré.');
      return;
    }

    setOccupe(true);
    setErreur('');

    try {
      const compresse = await compresserImage(fichier);
      const { url } = await televerser(supabase, bucket, compresse, prefixe);
      surChangement(url);
    } catch (e) {
      setErreur(
        `Envoi impossible : ${e instanceof Error ? e.message : 'erreur inconnue'}`,
      );
    } finally {
      setOccupe(false);
    }
  };

  return (
    <div className="space-y-3">
      <span className="block font-condensed text-xs uppercase tracking-[0.25em] text-f2f-grey">
        {label}
      </span>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setSurvol(true);
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSurvol(false);
          void traiter(e.dataTransfer.files);
        }}
        className={`relative ${ratio} w-full overflow-hidden border-2 border-dashed transition-colors ${
          survol
            ? 'border-f2f-yellow bg-f2f-yellow/10'
            : 'border-f2f-yellow/25 bg-f2f-black'
        }`}
      >
        {valeur ? (
          <Image
            src={valeur}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 480px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-5 text-center">
            <span className="font-condensed text-sm uppercase tracking-[0.2em] text-f2f-grey">
              {occupe ? 'Envoi en cours…' : 'Glissez une image ici'}
            </span>
            <span className="text-xs text-f2f-grey/60">
              Compressée automatiquement en WebP, 2000 px max
            </span>
          </div>
        )}

        {occupe && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
            <span className="font-condensed text-sm uppercase tracking-[0.25em] text-f2f-yellow">
              Envoi…
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          ref={entree}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            void traiter(e.target.files);
            e.target.value = '';
          }}
        />
        <Bouton
          type="button"
          variante="contour"
          onClick={() => entree.current?.click()}
          disabled={occupe}
        >
          Choisir un fichier
        </Bouton>

        {valeur && (
          <Bouton
            type="button"
            variante="discret"
            onClick={() => surChangement(null)}
            disabled={occupe}
          >
            Retirer
          </Bouton>
        )}
      </div>

      <input
        type="url"
        value={valeur ?? ''}
        onChange={(e) => surChangement(e.target.value || null)}
        placeholder="…ou collez une URL (/images/… ou https://…)"
        className={classesChamp}
      />

      {erreur && <Message type="erreur">{erreur}</Message>}
    </div>
  );
}
