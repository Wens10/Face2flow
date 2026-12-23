import type { NextConfig } from 'next';

/**
 * Hôte Supabase dérivé de NEXT_PUBLIC_SUPABASE_URL, pour autoriser
 * next/image à optimiser les visuels stockés dans Supabase Storage.
 */
const supabaseHost = (() => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
})();

/**
 * Redirections 301 de toutes les anciennes URLs vers les nouvelles.
 * Objectif : ne perdre aucun référencement lors de la refonte.
 *
 * L'ancien site utilisait un rewrite Vercel qui masquait les `.html`.
 * Les deux formes (avec et sans `.html`) sont donc indexées : on couvre les deux.
 * Les variantes encodées (`l%C3%A9gales`, `nos_vid%C3%A9o`) sont également
 * listées car Next compare le chemin décodé ET le chemin brut selon les cas.
 */
/**
 * Attention : Next compile les `source` des redirections sans tenir compte de
 * la casse. Une règle `/Talents → /talents` boucle donc à l'infini
 * (ERR_TOO_MANY_REDIRECTS), puisque `/talents` correspond aussi à la source.
 * Les anciennes URLs qui ne diffèrent de la nouvelle que par la casse sont
 * pour cette raison traitées dans middleware.ts, où la comparaison est exacte.
 * Ne pas réintroduire ici `/Talents` ni `/Articles`.
 */
const anciennesUrls: Array<[string, string]> = [
  // Accueil
  ['/index', '/'],
  // À propos → section Mission de la page d'accueil
  ['/a_propos', '/#mission'],
  // Nos vidéos → section Vidéos de la page d'accueil
  ['/nos_vidéo', '/#videos'],
  ['/nos_vid%C3%A9o', '/#videos'],
  ['/nos_video', '/#videos'],
  ['/nos_vidéos', '/#videos'],
  // Collaborer + Contact → page Collaborer fusionnée
  ['/collabs', '/collaborer'],
  ['/Contact', '/collaborer'],
  // Pages légales
  ['/légales', '/mentions-legales'],
  ['/l%C3%A9gales', '/mentions-legales'],
  ['/legales', '/mentions-legales'],
  ['/politique', '/politique-de-confidentialite'],
  // Articles existants
  ['/ARTICLES/article_alison', '/articles/alison-b-chez-face2flow'],
  ['/ARTICLES/article_miss-diaspora-rdc', '/articles/miss-rdc-diaspora'],
  ['/ARTICLES/article_innovation', '/articles/innovation-photographique'],
  ['/articles/article_alison', '/articles/alison-b-chez-face2flow'],
  ['/articles/article_miss-diaspora-rdc', '/articles/miss-rdc-diaspora'],
  ['/articles/article_innovation', '/articles/innovation-photographique'],
  // Ancien gabarit d'article, jamais publié mais potentiellement indexé
  ['/article-type', '/articles'],
];

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [360, 480, 640, 828, 1080, 1280, 1600, 1920, 2048],
    imageSizes: [64, 96, 128, 200, 256, 384, 512, 800],
    remotePatterns: [
      ...(supabaseHost
        ? ([
            {
              protocol: 'https' as const,
              hostname: supabaseHost,
              pathname: '/storage/v1/object/public/**',
            },
          ])
        : []),
      // Miniatures YouTube pour les embeds vidéo
      { protocol: 'https' as const, hostname: 'i.ytimg.com' },
      { protocol: 'https' as const, hostname: 'img.youtube.com' },
    ],
  },

  async redirects() {
    // statusCode 301 plutôt que `permanent: true` (qui émet un 308) : le brief
    // demande des 301, et les vieux robots les comprennent tous.
    const redirects = anciennesUrls.flatMap(([source, destination]) => [
      { source, destination, statusCode: 301 },
      { source: `${source}.html`, destination, statusCode: 301 },
    ]);

    // `/articles.html` et `/talents.html` → la page existe toujours au même
    // endroit. Le suffixe `.html` évite toute collision avec la destination.
    redirects.push(
      { source: '/articles.html', destination: '/articles', statusCode: 301 },
      { source: '/talents.html', destination: '/talents', statusCode: 301 },
    );

    return redirects;
  },

  async headers() {
    return [
      {
        // Les visuels optimisés sont immuables (le nom change si l'image change)
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
