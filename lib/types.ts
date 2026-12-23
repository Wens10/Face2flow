import type { NomIcone } from '@/components/ui/Icone';

/** Types partagés entre le site public, l'espace admin et Supabase. */

export type StatutArticle = 'brouillon' | 'publie' | 'programme';

/** Les 4 modèles de mise en page proposés pour chaque article. */
export type ModeleArticle = 'interview' | 'reportage' | 'portrait' | 'actu';

export type TypeMoment = 'photo' | 'video' | 'embed';

export interface Fondateur {
  id: string;
  nom: string;
  titre: string;
  sous_titre: string | null;
  description: string | null;
  photo: string | null;
  badge: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  ordre: number;
  visible: boolean;
}

export interface Talent {
  id: string;
  slug: string;
  nom: string;
  role: string | null;
  categorie: string | null;
  bio: string | null;
  photo: string | null;
  photo_blur: string | null;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  site: string | null;
  ordre: number;
  visible: boolean;
}

export interface Article {
  id: string;
  slug: string;
  titre: string;
  categorie: string;
  extrait: string | null;
  contenu: string | null;
  modele: ModeleArticle;
  statut: StatutArticle;
  couverture: string | null;
  couverture_blur: string | null;
  couverture_alt: string | null;
  talent_id: string | null;
  meta_titre: string | null;
  meta_description: string | null;
  tags: string[];
  video_url: string | null;
  publie_le: string | null;
}

export interface Moment {
  id: string;
  type: TypeMoment;
  url: string;
  poster: string | null;
  thumb: string | null;
  blur: string | null;
  legende: string | null;
  tournage: string | null;
  invite: string | null;
  prise_le: string | null;
  largeur: number | null;
  hauteur: number | null;
  ordre: number;
  visible: boolean;
}

/** Vidéo YouTube mise en avant sur la page d'accueil. */
export interface VideoVedette {
  id: string;
  titre: string;
  youtubeId: string;
}

/** Une valeur de la section Mission. */
export interface Valeur {
  titre: string;
  texte: string;
  /** Nom d'une icône du jeu maison (components/ui/Icone.tsx). */
  icone: NomIcone;
}

/** Une question de la FAQ de la page Collaborer. */
export interface QuestionFaq {
  question: string;
  reponse: string;
}
