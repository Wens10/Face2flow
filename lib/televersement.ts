'use client';

import imageCompression from 'browser-image-compression';
import type { SupabaseClient } from '@supabase/supabase-js';
import { slugifier } from '@/lib/utils';

/** Taille au-delà de laquelle on conseille plutôt un lien YouTube. */
export const LIMITE_VIDEO_CONSEILLEE = 50 * 1024 * 1024; // 50 Mo
/** Plafond dur du bucket `moments` (défini aussi dans schema.sql). */
export const LIMITE_VIDEO_DURE = 50 * 1024 * 1024; // 50 Mo
/** Plafond dur du bucket `images`. */
export const LIMITE_IMAGE = 10 * 1024 * 1024; // 10 Mo

/**
 * Compresse une image côté navigateur avant l'envoi : largeur max 2000 px,
 * sortie WebP. C'est ce qui évite de remplir le stockage gratuit de Supabase
 * avec des JPEG de 9 Mo sortis de l'appareil photo.
 */
export async function compresserImage(fichier: File): Promise<File> {
  // Les GIF animés perdent leur animation à la compression : on les laisse
  if (fichier.type === 'image/gif') return fichier;

  try {
    const compresse = await imageCompression(fichier, {
      maxWidthOrHeight: 2000,
      maxSizeMB: 1.2,
      useWebWorker: true,
      fileType: 'image/webp',
      initialQuality: 0.82,
    });

    // On renomme en .webp pour que le type stocké soit cohérent
    const base = fichier.name.replace(/\.[^.]+$/, '');
    return new File([compresse], `${base}.webp`, { type: 'image/webp' });
  } catch {
    // Compression impossible (format exotique) : on envoie l'original
    return fichier;
  }
}

/** Nom de fichier unique, propre et sans accent. */
export function nommerFichier(fichier: File, prefixe = '') {
  const extension = (fichier.name.match(/\.[^.]+$/)?.[0] ?? '').toLowerCase();
  const base = slugifier(fichier.name.replace(/\.[^.]+$/, '')) || 'fichier';
  const horodatage = Date.now().toString(36);
  const alea = Math.random().toString(36).slice(2, 7);
  return `${prefixe}${base}-${horodatage}${alea}${extension}`;
}

/**
 * Envoie un fichier dans un bucket Supabase Storage et renvoie son URL
 * publique. Les buckets `images` et `moments` sont publics en lecture
 * (voir les policies de supabase/schema.sql).
 */
export async function televerser(
  supabase: SupabaseClient,
  bucket: 'images' | 'moments',
  fichier: File,
  prefixe = '',
): Promise<{ url: string; chemin: string }> {
  const chemin = nommerFichier(fichier, prefixe);

  const { error } = await supabase.storage.from(bucket).upload(chemin, fichier, {
    cacheControl: '31536000',
    upsert: false,
    contentType: fichier.type || undefined,
  });

  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(chemin);
  return { url: data.publicUrl, chemin };
}

/**
 * Extrait la première frame d'une vidéo, côté navigateur, et la renvoie comme
 * fichier WebP : c'est le poster généré automatiquement pour chaque vidéo
 * ajoutée dans les Moments. Reste modifiable à la main ensuite.
 */
export async function extrairePremiereFrame(
  fichier: File,
): Promise<File | null> {
  return new Promise((resoudre) => {
    const url = URL.createObjectURL(fichier);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = url;

    const nettoyer = () => URL.revokeObjectURL(url);

    const echouer = () => {
      nettoyer();
      resoudre(null);
    };

    video.onerror = echouer;

    video.onloadeddata = () => {
      // On se place très légèrement après le début : la frame 0 est souvent noire
      video.currentTime = Math.min(0.4, (video.duration || 1) / 10);
    };

    video.onseeked = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.min(1280, video.videoWidth || 1280);
        canvas.height = Math.round(
          canvas.width * ((video.videoHeight || 720) / (video.videoWidth || 1280)),
        );

        const contexte = canvas.getContext('2d');
        if (!contexte) return echouer();

        contexte.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            nettoyer();
            if (!blob) return resoudre(null);
            const base = fichier.name.replace(/\.[^.]+$/, '');
            resoudre(
              new File([blob], `${base}-poster.webp`, { type: 'image/webp' }),
            );
          },
          'image/webp',
          0.82,
        );
      } catch {
        echouer();
      }
    };

    // Filet de sécurité : certains formats ne déclenchent jamais onseeked
    window.setTimeout(echouer, 8000);
  });
}
