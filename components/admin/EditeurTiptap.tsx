'use client';

import { useCallback, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Youtube from '@tiptap/extension-youtube';
import { creerClientNavigateur } from '@/lib/supabase/client';
import { compresserImage, televerser } from '@/lib/televersement';
import { embedTiktok, idYoutube } from '@/lib/utils';
import { cn } from '@/lib/utils';

/**
 * Éditeur riche des articles (Tiptap) : titres, gras, italique, citations,
 * listes, liens, images (envoyées dans Supabase Storage) et embeds
 * YouTube / TikTok / Instagram.
 *
 * Sortie : du HTML, stocké dans `articles.contenu` et rendu par
 * components/articles/ContenuRiche.tsx (qui le nettoie côté serveur).
 */
export default function EditeurTiptap({
  contenu,
  surChangement,
}: {
  contenu: string;
  surChangement: (html: string) => void;
}) {
  const entreeImage = useRef<HTMLInputElement>(null);
  const [occupe, setOccupe] = useState(false);

  const editeur = useEditor({
    // Évite l'avertissement d'hydratation de Next : on ne rend l'éditeur
    // qu'une fois monté côté client.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: false,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
      Youtube.configure({
        controls: true,
        nocookie: true,
        width: 960,
        height: 540,
      }),
      Placeholder.configure({
        placeholder:
          'Écrivez l’article… Astuce : un titre de niveau 3 devient une question en jaune dans le modèle Interview.',
      }),
    ],
    content: contenu || '',
    editorProps: {
      attributes: {
        class:
          'contenu-article min-h-[420px] max-w-none px-5 py-4 focus:outline-none',
      },
    },
    onUpdate: ({ editor }) => surChangement(editor.getHTML()),
  });

  const ajouterImage = useCallback(
    async (fichiers: FileList | null) => {
      const fichier = fichiers?.[0];
      if (!fichier || !editeur) return;

      const supabase = creerClientNavigateur();
      if (!supabase) return;

      setOccupe(true);
      try {
        const compresse = await compresserImage(fichier);
        const { url } = await televerser(
          supabase,
          'images',
          compresse,
          'article-',
        );
        editeur.chain().focus().setImage({ src: url, alt: '' }).run();
      } catch (e) {
        window.alert(
          `Envoi de l’image impossible : ${
            e instanceof Error ? e.message : 'erreur inconnue'
          }`,
        );
      } finally {
        setOccupe(false);
      }
    },
    [editeur],
  );

  const ajouterLien = useCallback(() => {
    if (!editeur) return;
    const actuel = editeur.getAttributes('link').href as string | undefined;
    const url = window.prompt('Adresse du lien', actuel ?? 'https://');

    if (url === null) return;
    if (url === '') {
      editeur.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editeur.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }, [editeur]);

  const ajouterEmbed = useCallback(() => {
    if (!editeur) return;
    const url = window.prompt(
      'Collez un lien YouTube, TikTok ou Instagram',
      'https://',
    );
    if (!url) return;

    const youtube = idYoutube(url);
    if (youtube) {
      editeur.commands.setYoutubeVideo({ src: url });
      return;
    }

    const tiktok = embedTiktok(url);
    if (tiktok) {
      editeur
        .chain()
        .focus()
        .insertContent(
          `<iframe src="${tiktok}" title="Vidéo TikTok" allowfullscreen width="420" height="740"></iframe>`,
        )
        .run();
      return;
    }

    const instagram = url.match(
      /instagram\.com\/(p|reel|tv)\/([\w-]+)/,
    );
    if (instagram) {
      editeur
        .chain()
        .focus()
        .insertContent(
          `<iframe src="https://www.instagram.com/${instagram[1]}/${instagram[2]}/embed" title="Publication Instagram" allowfullscreen width="420" height="620"></iframe>`,
        )
        .run();
      return;
    }

    window.alert(
      'Lien non reconnu. Formats acceptés : YouTube, TikTok (lien d’une vidéo) et Instagram (publication ou reel).',
    );
  }, [editeur]);

  if (!editeur) {
    return (
      <div className="min-h-[420px] border border-f2f-yellow/25 bg-f2f-black p-5 text-sm text-f2f-grey">
        Chargement de l’éditeur…
      </div>
    );
  }

  const boutons: Array<{
    libelle: string;
    titre: string;
    actif?: boolean;
    action: () => void;
  }> = [
    {
      libelle: 'T2',
      titre: 'Titre de niveau 2',
      actif: editeur.isActive('heading', { level: 2 }),
      action: () => editeur.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      libelle: 'T3',
      titre: 'Titre de niveau 3 (question en jaune dans le modèle Interview)',
      actif: editeur.isActive('heading', { level: 3 }),
      action: () => editeur.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      libelle: 'G',
      titre: 'Gras',
      actif: editeur.isActive('bold'),
      action: () => editeur.chain().focus().toggleBold().run(),
    },
    {
      libelle: 'I',
      titre: 'Italique',
      actif: editeur.isActive('italic'),
      action: () => editeur.chain().focus().toggleItalic().run(),
    },
    {
      libelle: '❝',
      titre: 'Citation',
      actif: editeur.isActive('blockquote'),
      action: () => editeur.chain().focus().toggleBlockquote().run(),
    },
    {
      libelle: '• Liste',
      titre: 'Liste à puces',
      actif: editeur.isActive('bulletList'),
      action: () => editeur.chain().focus().toggleBulletList().run(),
    },
    {
      libelle: '1. Liste',
      titre: 'Liste numérotée',
      actif: editeur.isActive('orderedList'),
      action: () => editeur.chain().focus().toggleOrderedList().run(),
    },
    {
      libelle: '🔗',
      titre: 'Lien',
      actif: editeur.isActive('link'),
      action: ajouterLien,
    },
    {
      libelle: '🖼',
      titre: 'Insérer une image',
      action: () => entreeImage.current?.click(),
    },
    {
      libelle: '▶ Embed',
      titre: 'Insérer une vidéo YouTube, TikTok ou Instagram',
      action: ajouterEmbed,
    },
    {
      libelle: '―',
      titre: 'Séparateur',
      action: () => editeur.chain().focus().setHorizontalRule().run(),
    },
  ];

  return (
    <div className="border border-f2f-yellow/25 bg-f2f-black">
      {/* Barre d'outils */}
      <div className="flex flex-wrap items-center gap-1 border-b border-f2f-yellow/20 bg-f2f-coal p-2">
        {boutons.map((bouton) => (
          <button
            key={bouton.libelle}
            type="button"
            title={bouton.titre}
            aria-label={bouton.titre}
            aria-pressed={bouton.actif}
            onClick={bouton.action}
            disabled={occupe}
            className={cn(
              'min-w-[38px] border px-2.5 py-1.5 font-condensed text-sm uppercase tracking-[0.1em] transition-colors disabled:opacity-40',
              bouton.actif
                ? 'border-f2f-yellow bg-f2f-yellow text-f2f-black'
                : 'border-f2f-white/15 text-f2f-mist hover:border-f2f-yellow/60 hover:text-f2f-yellow',
            )}
          >
            {bouton.libelle}
          </button>
        ))}

        <span className="ml-auto flex gap-1">
          <button
            type="button"
            title="Annuler"
            aria-label="Annuler"
            onClick={() => editeur.chain().focus().undo().run()}
            className="border border-f2f-white/15 px-2.5 py-1.5 text-sm text-f2f-mist hover:border-f2f-yellow/60"
          >
            ↶
          </button>
          <button
            type="button"
            title="Rétablir"
            aria-label="Rétablir"
            onClick={() => editeur.chain().focus().redo().run()}
            className="border border-f2f-white/15 px-2.5 py-1.5 text-sm text-f2f-mist hover:border-f2f-yellow/60"
          >
            ↷
          </button>
        </span>
      </div>

      <input
        ref={entreeImage}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          void ajouterImage(e.target.files);
          e.target.value = '';
        }}
      />

      <EditorContent editor={editeur} />

      {occupe && (
        <p className="border-t border-f2f-yellow/20 bg-f2f-coal px-5 py-2 text-xs text-f2f-yellow">
          Envoi de l’image en cours…
        </p>
      )}
    </div>
  );
}
