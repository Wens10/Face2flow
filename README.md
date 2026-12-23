# Face2Flow — site et vidéo de marque

Média culturel nouvelle génération dédié aux créateurs urbains.
*La culture plus proche de toi — Exprime-toi sans filtre.*

Ce dépôt contient **deux projets indépendants** :

| Dossier | Quoi | Déployé |
| --- | --- | --- |
| racine | le site Next.js | oui, sur Vercel |
| `brand-video/` | la vidéo de marque (Remotion) | non (exclu du build) |
| `_ancien-site/` | l'ancien site HTML, gardé en archive | non |
| `photos/` | les photos d'origine (≈ 490 Mo) | non |

---

## 1. Lancer le site en local

Il faut **Node 20 ou plus**.

```bash
npm install
cp .env.example .env.local   # puis remplir si besoin (voir §3)
npm run dev
```

Le site est sur http://localhost:3000.

Les autres commandes :

```bash
npm run build     # compile pour la production (doit toujours passer)
npm start         # sert la version compilée
npm run lint      # ESLint
npm run images    # reconvertit photos/ → public/images/ (WebP, AVIF, miniatures)
```

### Le site marche sans base de données

S'il n'y a pas de clés Supabase, le site lit son contenu dans
`content/donnees-site.ts` : les mêmes textes, les mêmes photos, les mêmes
articles. C'est pratique pour travailler, et ça veut dire que la preview Vercel
est consultable avant même que Supabase existe.

Dès que les clés sont là, Supabase prend la main automatiquement.

---

## 2. Les pages

| Adresse | Contenu |
| --- | --- |
| `/` | accueil immersive : hero 3D, mission, **Les fondateurs**, vidéos, **Moments F2F**, talents, derniers articles |
| `/articles` | la liste, filtrable par catégorie, avec recherche |
| `/articles/<slug>` | un article, dans l'un des 4 modèles |
| `/talents` | la grille complète des talents |
| `/collaborer` | l'offre aux marques, le formulaire et la FAQ |
| `/mentions-legales`, `/politique-de-confidentialite` | pages légales (liens dans le pied de page) |
| `/admin` | l'espace d'administration (protégé) |

Toutes les anciennes adresses (`/a_propos`, `/Talents`, `/collabs`,
`/ARTICLES/article_alison`…) redirigent en **301** vers les nouvelles : le
référencement est conservé.

---

## 3. Supabase (articles, moments, équipe, admin)

> ✅ **Déjà fait.** Le projet existe, le schéma est exécuté, les données de
> départ sont en base et `.env.local` contient les clés. Cette section reste
> ici pour mémoire, et pour le jour où il faudrait refaire le projet.
> **Il reste à recopier les deux clés dans Vercel** (voir « Brancher les clés »).

### Créer le projet — à faire une fois

1. Créer un projet sur [supabase.com](https://supabase.com) (offre gratuite).
2. Ouvrir **SQL Editor**, coller tout le contenu de `supabase/schema.sql`,
   exécuter. Ça crée les tables, les règles de sécurité (RLS), les deux buckets
   de stockage et **tout le contenu de départ** (les 3 co-fondateurs, les
   talents, les 4 articles, les 11 moments).
3. **Authentication → Providers → Email** : décocher
   *« Allow new users to sign up »*. Il ne doit y avoir qu'un seul compte admin.
4. **Authentication → Users → Add user** : créer ton compte (e-mail + mot de
   passe). C'est celui-là qui ouvrira `/admin`.
5. **Project Settings → API** : copier *Project URL* et la clé *anon / public*.

### Brancher les clés

Dans `.env.local` en local, et dans **Vercel → Settings → Environment
Variables** pour les environnements *Production* et *Preview* :

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

> La clé **`service_role` ne doit jamais être mise nulle part** : le site ne
> s'en sert pas, et elle donne un accès total à la base.

---

## 4. L'espace admin

Adresse : `/admin` — connexion par e-mail et mot de passe (le compte créé à
l'étape précédente). Les routes sont protégées deux fois : par un middleware
Next et par les règles RLS de Supabase.

| Écran | Ce qu'on y fait |
| --- | --- |
| **Tableau de bord** | la liste des articles (brouillon / publié / programmé), la recherche, la suppression (avec confirmation) |
| **Éditeur d'article** | titre, slug automatique, catégorie, date, couverture, extrait, contenu riche, SEO, tags, choix du modèle, **aperçu en direct** |
| **Moments** | glisser-déposer de photos et de vidéos, ou lien YouTube/TikTok ; légende, date, tournage, invité ; réordonnancement, visible/masqué |
| **Équipe** | les trois fiches de co-fondateurs |

### Les 4 modèles d'article

1. **Interview** — grande photo de l'invité, questions en jaune, réponses en
   blanc, citations géantes.
2. **Reportage photo** — galerie plein écran, légendes, mise en page magazine.
3. **Portrait talent** — la fiche du talent, puis le récit.
4. **Actu / Brève** — format court, lecture rapide.

### Ajouter des moments après un tournage

Dans **Admin → Moments**, dépose tes fichiers. Les photos sont compressées dans
le navigateur avant l'envoi ; pour une vidéo, la première image sert de poster
(modifiable).

> **Limite de l'offre gratuite Supabase** : 1 Go de stockage, et le site
> prévient au-delà de 50 Mo par vidéo. Pour une vidéo longue, mets-la sur
> YouTube et colle le lien : l'admin l'accepte aussi, et ça ne consomme rien.

Publier un article déclenche la mise à jour des pages (ISR) immédiatement.

---

## 5. La vidéo de marque

Le projet est dans `brand-video/`, avec son propre `package.json`. Il n'est pas
déployé avec le site.

```bash
cd brand-video
npm install
npm run dev        # ouvre l'aperçu dans le navigateur
npm run rendu      # exporte les 4 fichiers dans out/
```

Quatre fichiers, 30 images/seconde :

| Fichier | Format | Durée | Pour quoi |
| --- | --- | --- | --- |
| `out/f2f-vertical.mp4` | 1080 × 1920 | 30 s | TikTok, Reels, Shorts |
| `out/f2f-horizontal.mp4` | 1920 × 1080 | 30 s | YouTube, le site |
| `out/f2f-vertical-sans-fin.mp4` | 1080 × 1920 | 26 s | Intro réutilisable |
| `out/f2f-horizontal-sans-fin.mp4` | 1920 × 1080 | 26 s | Intro réutilisable |

Le montage ne montre **que les trois co-fondateurs**. Le logo de l'ouverture
et de la fin est le vrai logo F2F, échantillonné en 8 000 particules.

### Ajouter la musique

Dépose ton morceau ici : `brand-video/public/music.mp3`.
S'il est là, il est mixé automatiquement ; sinon la vidéo s'exporte sans son —
c'est le cas des fichiers livrés aujourd'hui.

### Changer le BPM

Tout le montage tombe sur le rythme : chaque coupe, chaque mot, chaque flash.
Un seul réglage à changer, dans `brand-video/src/config.ts` :

```ts
export const BPM = 120;   // ← mets ici le tempo de ton morceau
```

Tout se recale seul, puis relance `npm run rendu`. Si tu ne connais pas le
tempo de ton morceau, tape le rythme sur
[all8.com/tools/bpm](https://www.all8.com/tools/bpm.htm) en l'écoutant.

⚠️ Changer le BPM change la durée : 30 s à 120 BPM, 40 s à 90 BPM, 25,7 s à
140 BPM. C'est voulu — le montage suit la musique.

Le détail complet est dans [`brand-video/README.md`](brand-video/README.md).

---

## 6. Déployer

Le site se déploie sur Vercel depuis la branche poussée sur GitHub.

1. Pousser la branche : chaque branche reçoit une **URL de preview** à valider.
2. Une fois la preview validée, fusionner dans `main` : c'est ce qui met en
   ligne sur l'adresse publique.

Ne rien mettre en production sans avoir regardé la preview.

### Avant de fusionner, vérifier

- [ ] `npm run build` passe sans erreur
- [ ] les 4 pages et les pages légales s'affichent
- [ ] `/admin` se connecte et publie un article de test
- [ ] une ancienne adresse redirige bien (`/a_propos`, `/Talents`)
- [ ] la section Fondateurs et le carrousel Moments tournent sur téléphone
- [ ] les deux variables Supabase sont bien dans Vercel, en Production ET en Preview

---

## 7. Comment c'est fait

```
app/                 les pages (App Router)
  (site)/            le site public
  admin/             l'espace d'administration
components/
  accueil/           les sections de la page d'accueil
  articles/          la liste, le rendu et les 4 modèles
  trois-d/           les scènes React Three Fiber
  shell/             en-tête, pied de page, transitions, loader
  ui/                les petits composants réutilisables
content/             le contenu de départ (sert de repli sans Supabase)
lib/                 types, utilitaires, hooks, accès aux données, Supabase
scripts/             conversion des images, génération du seed SQL
supabase/schema.sql  le schéma complet de la base
public/images/       les photos optimisées (WebP, AVIF, miniatures)
```

**Les outils** : Next.js 15, TypeScript, Tailwind CSS, React Three Fiber et
Drei pour la 3D, GSAP + ScrollTrigger et Lenis pour le scroll, Framer Motion
pour les transitions, Supabase pour les données, Tiptap pour l'éditeur,
Remotion pour la vidéo.

**La performance** : la 3D n'est téléchargée que si l'appareil peut l'afficher,
les vidéos YouTube ne chargent qu'au clic, les images passent par `next/image`,
et tout le mouvement se coupe si le visiteur a activé *réduire les animations*.

---

## 8. Les couleurs

| Nom | Valeur | Où |
| --- | --- | --- |
| Noir profond | `#000000` | fond général |
| Noir encre | `#0a0a0a` | sections |
| Noir charbon | `#111111` | cartes |
| **Jaune F2F** | **`#e4b531`** | accents, titres, néons |
| Or | `#efc656` | dégradés |
| Ambre | `#c99c22` | survols |
| Blanc | `#ffffff` | texte principal |
| Gris | `#aaaaaa` / `#cccccc` | texte secondaire |

Elles sont définies une seule fois, dans `app/globals.css` (variables
`--f2f-*`) et dans `tailwind.config.ts`.

> Le jaune d'origine était `#FFC501`. Il a été adouci en `#e4b531` sur le site
> à ta demande (« un jaune moins fort, ça fait trop jaune »). Le `#FFC501`
> d'origine reste utilisé dans la vidéo de marque et dans le logo, où il est à
> sa place sur fond noir plein écran.

---

## 9. Et si…

**…l'admin affiche un écran d'installation ?**
Les clés Supabase manquent. Voir §3.

**…une vidéo refuse de se téléverser ?**
Elle dépasse la limite. Mets-la sur YouTube et colle le lien.

**…le hero 3D ne s'affiche pas ?**
C'est voulu sur les appareils sans WebGL ou quand *réduire les animations* est
activé : le logo s'affiche à la place.

**…`npm install` échoue sur `three` ?**
La version est volontairement bloquée en `0.187.x` : `postprocessing` refuse la
0.188. Ne pas la monter sans vérifier.

**…il faut reconvertir les photos ?**
`npm run images` (ajouter `--force` pour tout refaire).

---

Des questions, un bug : tout ce qui a été décidé pendant la refonte est écrit
dans `DECISIONS.md`.
