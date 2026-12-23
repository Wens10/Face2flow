import sanitizeHtml from 'sanitize-html';

/**
 * Rend le contenu riche d'un article (HTML produit par l'éditeur Tiptap).
 *
 * Le HTML est nettoyé côté serveur avant d'être injecté : seules les balises
 * et les attributs de mise en forme sont conservés, et les iframes sont
 * limitées aux plateformes vidéo attendues. Même si le seul compte autorisé à
 * écrire est celui de Wens, on ne fait pas confiance aveuglément au contenu
 * stocké en base — c'est la ceinture en plus des bretelles RLS.
 *
 * `sanitize-html` ne tourne que sur le serveur : il n'alourdit pas le bundle.
 */

const PLATEFORMES_AUTORISEES = [
  'www.youtube.com',
  'www.youtube-nocookie.com',
  'youtube.com',
  'player.vimeo.com',
  'www.tiktok.com',
  'www.instagram.com',
];

function nettoyer(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      'h2',
      'h3',
      'h4',
      'p',
      'strong',
      'em',
      'u',
      's',
      'blockquote',
      'ul',
      'ol',
      'li',
      'a',
      'img',
      'figure',
      'figcaption',
      'br',
      'hr',
      'code',
      'pre',
      'iframe',
      'div',
      'span',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      iframe: [
        'src',
        'title',
        'allow',
        'allowfullscreen',
        'frameborder',
        'width',
        'height',
      ],
      div: ['class'],
      span: ['class'],
      figure: ['class'],
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    allowedIframeHostnames: PLATEFORMES_AUTORISEES,
    transformTags: {
      // Tout lien externe s'ouvre dans un nouvel onglet, sans fuite de referrer
      a: (nomBalise, attributs) => {
        const href = attributs.href ?? '';
        const externe = /^https?:\/\//i.test(href);
        return {
          tagName: nomBalise,
          attribs: externe
            ? { ...attributs, target: '_blank', rel: 'noopener noreferrer' }
            : attributs,
        };
      },
      // Les images du corps d'article restent en chargement différé
      img: (nomBalise, attributs) => ({
        tagName: nomBalise,
        attribs: { ...attributs, loading: 'lazy' },
      }),
    },
  });
}

export default function ContenuRiche({
  html,
  className = 'contenu-article',
}: {
  html: string | null | undefined;
  className?: string;
}) {
  if (!html) return null;

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: nettoyer(html) }}
    />
  );
}
