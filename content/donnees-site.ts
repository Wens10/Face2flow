/**
 * Contenu de départ de Face2Flow, repris tel quel de l'ancien site.
 *
 * Ces données servent de repli : tant que les clés Supabase ne sont pas
 * renseignées, le site s'affiche complètement avec ce contenu. Dès que
 * Supabase répond, c'est la base qui fait foi (voir lib/donnees.ts).
 *
 * Les mêmes données sont insérées en base par supabase/schema.sql.
 */

import type {
  Article,
  Fondateur,
  Moment,
  QuestionFaq,
  Talent,
  Valeur,
  VideoVedette,
} from '@/lib/types';

// ───────────────────────────── Identité ────────────────────────────────────

export const SITE = {
  nom: 'Face2Flow',
  sigle: 'F2F',
  accrocheCourte: 'La culture plus proche de toi',
  accrocheForte: 'EXPRIME-TOI SANS FILTRE',
  baseline: 'Média culturel nouvelle génération dédié aux créateurs urbains.',
  description:
    'Face2Flow est le média qui met en lumière les talents créatifs urbains : artistes, musiciens, designers et visionnaires de demain.',
  email: 'face2flowpro@gmail.com',
  emailLegal: 'judebouity19@gmail.com',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://face2flow.vercel.app',
  adsenseClient:
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT || 'ca-pub-9662797327175556',
  bingVerification: '648C6364995F9FEEAAA4883859726606',
  reseaux: {
    instagram: 'https://www.instagram.com/face2flow/',
    tiktok: 'https://www.tiktok.com/@face2flow',
    youtube: 'https://www.youtube.com/@FACE2FLOW',
  },
  pseudos: {
    instagram: '@face2flow',
    tiktok: '@face2flow',
    youtube: '@FACE2FLOW',
  },
} as const;

/** Texte défilant de la bande marquee. */
export const MARQUEE = [
  'FACE2FLOW',
  'EXPRIME-TOI SANS FILTRE',
  'LA CULTURE PLUS PROCHE DE TOI',
  'CULTURE URBAINE',
  'DIASPORA',
] as const;

// ───────────────────────── Mission & valeurs ───────────────────────────────

export const MISSION = {
  titre: 'Notre mission',
  intro:
    'Face2Flow est né de la volonté de donner une voix aux créateurs urbains de nouvelle génération.',
  paragraphes: [
    "Face2Flow est plus qu'un média culturel : c'est une plateforme dédiée à la découverte et à la promotion des talents qui façonnent la culture urbaine contemporaine.",
    'Nous croyons en la puissance de la créativité pour transformer les villes et inspirer les communautés. Notre mission est de mettre en lumière les artistes, musiciens, designers et innovateurs qui redéfinissent les codes de la culture urbaine.',
    "À travers nos interviews, reportages et contenus exclusifs, nous créons un pont entre les créateurs et leur public, favorisant l'émergence de nouveaux talents et la diffusion de leurs œuvres.",
  ],
} as const;

export const VALEURS: Valeur[] = [
  {
    titre: 'Créativité',
    texte:
      "Nous célébrons l'innovation artistique et soutenons les approches originales qui repoussent les limites de l'expression créative.",
    icone: '/svg/paint-mark-1-svgrepo-com.svg',
  },
  {
    titre: 'Communauté',
    texte:
      'Nous construisons des ponts entre les créateurs et leur public, créant un écosystème culturel vivant et inclusif.',
    icone: '/svg/teamwork-svgrepo-com.svg',
  },
  {
    titre: 'Authenticité',
    texte:
      "Nous valorisons la sincérité et l'originalité dans chaque contenu que nous produisons, reflétant fidèlement la diversité de la culture urbaine.",
    icone: '/svg/stars-line-svgrepo-com.svg',
  },
];

// ─────────────────────────── Les fondateurs ────────────────────────────────

/**
 * Les trois ont fondé le média ensemble, à égalité : chacun porte le badge
 * CO-FONDATEUR et les trois cartes ont exactement le même poids visuel.
 * Ordre d'affichage : Mike, Wens au centre, Walace.
 */
export const INTRO_FONDATEURS =
  'Trois amis, une même vision : donner la parole à la culture.';

/** Photo de groupe sur le canapé Chesterfield, point de départ de la scène. */
export const PHOTO_FONDATEURS = '/images/les-fondateurs.webp';

export const FONDATEURS: Fondateur[] = [
  {
    id: 'mike',
    nom: 'Mike',
    titre: 'Directeur de production & réalisation',
    sous_titre: 'Tournages, déroulé & idées',
    description:
      "Imagine le déroulé de chaque tournage, apporte les idées et passe derrière la caméra quand il le faut.",
    photo: '/images/mike-responsable-technique-et-visuel-co-fondateurs.webp',
    badge: 'CO-FONDATEUR',
    instagram: null,
    tiktok: null,
    youtube: null,
    ordre: 1,
    visible: true,
  },
  {
    id: 'wens',
    nom: 'Wens',
    titre: 'Co-fondateur & Président',
    sous_titre: 'Direction, partenariats & développement web',
    description:
      'Voix du média : il représente Face2Flow, gère les partenaires et les invités, construit le calendrier et développe nos outils digitaux.',
    photo:
      '/images/wens-president-et-responsable-developpement-web-et-app-co-fondateurs.webp',
    badge: 'CO-FONDATEUR',
    instagram: 'https://www.instagram.com/mr_wenss/',
    tiktok: null,
    youtube: null,
    ordre: 2,
    visible: true,
  },
  {
    id: 'walace',
    nom: 'Walace',
    titre: 'Responsable social media & post-production',
    sous_titre: 'Montage, visuels & publication',
    description:
      'Monte nos vidéos, crée les visuels et fait vivre Face2Flow sur les réseaux.',
    photo:
      '/images/walace-responsable-reseau-socio-et-montage-video-co-fondateurs.webp',
    badge: 'CO-FONDATEUR',
    instagram: null,
    tiktok: null,
    youtube: null,
    ordre: 3,
    visible: true,
  },
];

// ───────────────────────────── Nos vidéos ──────────────────────────────────

export const VIDEOS: VideoVedette[] = [
  {
    id: 'miss-rdc-doc',
    titre:
      "Miss RDC Diaspora France 2026 : l'interview exclusive de sa Présidente | F2F Le Doc",
    youtubeId: 'dB4YB4Zp4WI',
  },
  {
    id: 'pauline-monka-bile',
    titre:
      'Pauline Monka Bilé — première interview après son sacre Miss RDC Diaspora France 2026',
    youtubeId: '26DaieURP9k',
  },
  {
    id: 'alison-b-podcast',
    titre: 'Influenceur : un impact culturel ? | Face2Flow x Alison B',
    youtubeId: '5XeCQMGvFJA',
  },
];

// ─────────────────────────────── Talents ───────────────────────────────────

export const TALENTS: Talent[] = [
  {
    id: 'alison-b',
    slug: 'alison-b',
    nom: 'Alison B',
    role: 'Personnalité publique',
    categorie: 'Personnalité publique',
    bio: 'Influenceuse franco-congolaise.',
    photo: '/images/alison.webp',
    photo_blur: null,
    instagram: 'https://www.instagram.com/b_y_alis/',
    tiktok: null,
    youtube: null,
    site: null,
    ordre: 1,
    visible: true,
  },
  {
    id: 'yooma',
    slug: 'yooma',
    nom: 'Yooma',
    role: 'Artiste chanteur',
    categorie: 'Musique',
    bio: "Artiste chanteur d'origine congolaise évoluant en France.",
    photo: '/images/yooma.webp',
    photo_blur: null,
    instagram: 'https://www.instagram.com/yooma_officiel',
    tiktok: null,
    youtube: null,
    site: null,
    ordre: 2,
    visible: true,
  },
];

// ────────────────────────────── Articles ───────────────────────────────────

export const CATEGORIES_ARTICLES = [
  'Musique',
  'Mode',
  'Photographie',
  'Personnalité publique',
  'Business',
  'Street Art',
  'Culture',
] as const;

export const ARTICLES: Article[] = [
  {
    id: 'alison-b-chez-face2flow',
    slug: 'alison-b-chez-face2flow',
    titre:
      'Alison B : une influence majeure dans la scène urbaine franco-congolaise',
    categorie: 'Personnalité publique',
    extrait:
      "Dans ce podcast Face2Flow, Alison B revient sur son parcours, ses inspirations et sa vision de l'impact culturel des réseaux sociaux.",
    contenu:
      "<h2>Le podcast</h2><p>Dans cet épisode de Face2Flow, Alison B revient sur son parcours, ses inspirations et sa vision de l'impact culturel des réseaux sociaux.</p><p>Elle partage également des anecdotes sur sa relation avec sa mère et explique comment elles collaborent pour créer un contenu authentique.</p><h2>Qui est Alison B ?</h2><p>Alison B est une influenceuse et créatrice de contenu qui montre, dans ses vidéos, la belle relation qu'elle entretient avec sa mère.</p><p>Dans des vidéos drôles et touchantes, elles partagent des moments de vie, ce qui a permis à Alison de se construire une communauté fidèle et engagée.</p><p>Son authenticité et sa créativité font d'elle une figure montante de la culture urbaine sur les réseaux sociaux.</p>",
    modele: 'interview',
    statut: 'publie',
    couverture: '/images/alison.webp',
    couverture_blur: null,
    couverture_alt: 'Alison B lors du podcast Face2Flow',
    talent_id: 'alison-b',
    meta_titre: 'Alison B chez Face2Flow — influenceuse et impact culturel',
    meta_description:
      "Interview d'Alison B, influenceuse franco-congolaise, sur son parcours et l'impact culturel des réseaux sociaux.",
    tags: ['podcast', 'influence', 'culture urbaine'],
    video_url: 'https://www.youtube.com/embed/5XeCQMGvFJA',
    publie_le: '2026-01-12T10:00:00Z',
  },
  {
    id: 'miss-rdc-diaspora',
    slug: 'miss-rdc-diaspora',
    titre: 'Miss RDC Diaspora : la femme congolaise représentée',
    categorie: 'Mode',
    extrait:
      "Une association qui valorise la femme congolaise à travers le monde. Bien plus qu'un concours de beauté : un espace d'expression, de représentation et d'impact.",
    contenu:
      "<h2>Une vision moderne du concours de beauté</h2><p>Miss RDC Diaspora redéfinit les codes traditionnels des concours en mettant en avant des critères bien plus larges que l'apparence. Charisme, intelligence, éloquence et engagement social sont au cœur du processus de sélection.</p><p>Chaque candidate incarne une vision contemporaine de la femme africaine : ambitieuse, connectée à ses racines et tournée vers l'avenir.</p><h2>Un événement au cœur de la diaspora</h2><p>Le concours rassemble des candidates venant de plusieurs villes de France, illustrant la richesse et la diversité culturelle de la diaspora congolaise.</p><p>C'est aussi un moment de célébration où la culture congolaise est mise à l'honneur à travers la mode, la musique et les traditions.</p><h2>Un tremplin pour des projets ambitieux</h2><p>Participer à Miss RDC Diaspora ouvre des portes dans plusieurs domaines : médias, influence, entrepreneuriat et engagement associatif.</p><p>Les candidates deviennent des figures inspirantes capables de porter des projets sociaux et de représenter leur communauté à l'international.</p><h2>Une communauté engagée</h2><p>Le public joue un rôle essentiel dans le succès du concours. Grâce aux réseaux sociaux, les candidates construisent une véritable communauté autour de leur parcours.</p><p>L'interaction avec le public renforce l'impact du concours et crée un lien direct entre les participantes et leur audience.</p><p>Soutenez votre candidate favorite en votant <a href=\"https://missrdcdiasporafrance.com/vote\">ici</a>.</p>",
    modele: 'reportage',
    statut: 'publie',
    couverture: '/images/miss-groupe.webp',
    couverture_blur: null,
    couverture_alt: 'Les candidates Miss RDC Diaspora',
    talent_id: null,
    meta_titre: 'Miss RDC Diaspora — élégance, identité et influence',
    meta_description:
      "Reportage Face2Flow sur Miss RDC Diaspora, l'association qui valorise la femme congolaise à travers le monde.",
    tags: ['mode', 'diaspora', 'rdc'],
    video_url: 'https://www.youtube.com/embed/dB4YB4Zp4WI',
    publie_le: '2026-04-13T10:00:00Z',
  },
  {
    id: 'innovation-photographique',
    slug: 'innovation-photographique',
    titre: 'Innovation photographique : la nouvelle génération du regard',
    categorie: 'Photographie',
    extrait:
      'À travers une nouvelle vague de créateurs visuels, la photographie urbaine se réinvente. Entre narration, direction artistique et identité forte.',
    contenu:
      "<p>À travers une nouvelle vague de créateurs visuels, la photographie urbaine se réinvente. Entre narration, direction artistique et identité forte, ces talents incarnent le renouveau de l'image contemporaine.</p><h2>Yanis NWT — photographe et vidéaste</h2><p>Yanis incarne une photographie brute, ancrée dans la scène urbaine et musicale. Concerts, artistes, performances live : son travail capte l'énergie du moment avec une direction artistique forte, moderne et assumée.</p><p><a href=\"https://www.instagram.com/yanis_nwt/\">Voir son Instagram</a></p><h2>Conclusion</h2><p>Cette vision incarne une photographie nouvelle génération : libre, connectée et profondément humaine. Face2Flow continue de mettre en lumière ces créateurs qui redéfinissent l'image d'aujourd'hui et de demain.</p>",
    modele: 'reportage',
    statut: 'publie',
    couverture: '/images/innov-photo.webp',
    couverture_blur: null,
    couverture_alt: 'Innovation photographique nouvelle génération',
    talent_id: null,
    meta_titre: 'Innovation photographique — la New Gen en actions',
    meta_description:
      'Des jeunes talents expriment chacun leur art à travers des regards uniques et créatifs. Reportage Face2Flow.',
    tags: ['photographie', 'new gen', 'direction artistique'],
    video_url: null,
    publie_le: '2026-03-12T10:00:00Z',
  },
  {
    // Conservé en brouillon, comme dans le code de l'ancien site.
    id: 'yooma-scene-urbaine-franco-congolaise',
    slug: 'yooma-scene-urbaine-franco-congolaise',
    titre:
      "Yooma : l'ascension fulgurante sur la scène urbaine franco-congolaise",
    categorie: 'Musique',
    extrait:
      "Portrait de Yooma, artiste chanteur d'origine congolaise évoluant en France.",
    contenu:
      "<p>Brouillon — article à compléter depuis l'espace administrateur.</p>",
    modele: 'portrait',
    statut: 'brouillon',
    couverture: '/images/yooma.webp',
    couverture_blur: null,
    couverture_alt: 'Yooma, artiste chanteur',
    talent_id: 'yooma',
    meta_titre:
      "Yooma — portrait d'un artiste de la scène urbaine franco-congolaise",
    meta_description:
      "Portrait Face2Flow de Yooma, artiste chanteur d'origine congolaise évoluant en France.",
    tags: ['musique', 'rap', 'diaspora'],
    video_url: null,
    publie_le: null,
  },
];

// ──────────────────────── Moments F2F / backstage ──────────────────────────

const SLUGS_MOMENTS = [
  'moment-dsc08725',
  'moment-dsc08732',
  'moment-dsc08749',
  'moment-dsc08754',
  'moment-dsc08780',
  'moment-dsc08792',
  'moment-dsc08799',
  'moment-dsc08812',
  'moment-dsc08821',
  'moment-image-11',
  'moment-w',
];

export const MOMENTS: Moment[] = SLUGS_MOMENTS.map((slug, index) => ({
  id: slug,
  type: 'photo' as const,
  url: `/images/${slug}.webp`,
  poster: null,
  thumb: `/images/thumbs/${slug}.webp`,
  blur: null,
  legende: index >= 9 ? 'Backstage' : 'Sur le plateau F2F',
  tournage: 'Tournage F2F',
  invite: null,
  prise_le: null,
  largeur: null,
  hauteur: null,
  ordre: index + 1,
  visible: true,
}));

// ─────────────────────────── Page Collaborer ───────────────────────────────

export const RAISONS_COLLABORER = [
  {
    emoji: '📣',
    titre: 'Visibilité',
    texte:
      "Faites connaître votre travail auprès d'une audience engagée passionnée de culture urbaine.",
  },
  {
    emoji: '🤝',
    titre: 'Réseau',
    texte:
      'Intégrez une communauté de créateurs et développez votre réseau professionnel.',
  },
  {
    emoji: '⭐',
    titre: 'Reconnaissance',
    texte:
      "Bénéficiez d'interviews, de reportages et de contenus dédiés à votre travail.",
  },
] as const;

export const ETAPES_COLLABORER = [
  {
    titre: 'Proposer un article',
    texte: 'Proposez un article invité sur un sujet lié à la culture urbaine.',
  },
  {
    titre: 'Être interviewé',
    texte:
      'Partagez votre parcours et vos projets dans une interview Face2Flow.',
  },
  {
    titre: 'Partenariat média',
    texte:
      'Collaborons ensemble pour promouvoir un événement ou un projet culturel.',
  },
  {
    titre: 'Contribution créative',
    texte:
      'Photographe, vidéaste, illustrateur ? Participez à nos projets éditoriaux.',
  },
] as const;

export const FAQ: QuestionFaq[] = [
  {
    question: 'Comment proposer un article ?',
    reponse:
      'Utilisez le formulaire de collaboration ci-contre ou envoyez-nous un email avec votre proposition d\'article.',
  },
  {
    question: 'Délai de réponse ?',
    reponse:
      'Nous nous efforçons de répondre à tous les messages dans un délai de 48 heures ouvrées.',
  },
  {
    question: 'Vous couvrez quels types d’événements ?',
    reponse:
      'Nous couvrons tous les événements liés à la culture urbaine : concerts, expositions, défilés, festivals, etc.',
  },
];

export const TEMOIGNAGES = [
  {
    nom: 'Alison B',
    role: 'Influenceuse',
    photo: '/images/alison2.webp',
    texte:
      "Grâce à Face2Flow, j'ai pu partager lors d'un podcast des histoires que ma communauté ne connaissait pas et ainsi plus me rapprocher d'eux.",
  },
] as const;

// ───────────────────────── Pub partenaire (ANNONCE) ────────────────────────

/**
 * Bloc « ANNONCE » du hero, repris de l'ancien site. Il y était commenté :
 * on le garde désactivé par défaut, prêt à être réactivé en passant
 * `actif` à true.
 */
export const ANNONCE = {
  actif: false,
  label: 'ANNONCE',
  image: '/images/prochain-invite-chez-f2f.webp',
  texte: 'Découvrir Yooma',
  lien: 'https://www.instagram.com/yooma_officiel/',
} as const;
