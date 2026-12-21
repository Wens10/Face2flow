# Décisions prises pendant la refonte

Ce fichier liste les choix que j'ai faits moi-même pendant la refonte, et les
points qui demandent une réponse ou une action de ta part (Wens).

---

## 1. Points qui demandent une action de ta part

### 1.1 Supabase — à créer, puis me donner les clés
Le brief dit que tu crées toi-même le projet. Tout est prêt de mon côté :

- `supabase/schema.sql` : les tables (`articles`, `talents`, `moments`, `team`),
  les policies RLS, les deux buckets de stockage et **toutes les données de
  départ** (3 co-fondateurs, 2 talents, 4 articles, 11 moments).
- `.env.example` : les variables à remplir.

**Ce que tu dois faire** : créer le projet sur supabase.com, coller le contenu
de `supabase/schema.sql` dans le SQL Editor, désactiver « Allow new users to
sign up » (Authentication → Providers → Email), créer ton unique compte admin,
puis me donner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

> **Important** : ne me donne jamais la clé `service_role`. Le site ne s'en sert
> nulle part et elle donne un accès total à la base.

**En attendant, le site marche quand même** : s'il n'y a pas de clés, il lit le
contenu depuis `content/donnees-site.ts` (les mêmes textes et les mêmes photos).
Tu peux donc valider la preview Vercel tout de suite. Seul `/admin` affiche un
écran d'installation tant que Supabase n'est pas branché.

### 1.2 Un fichier photo est corrompu
`photos/DSC08740 (2)/DSC08740 (2).jpg` n'est pas une photo : c'est une
**archive RAR renommée en `.jpg`**. Sharp ne peut pas la convertir, elle est donc
la seule des 110 images à ne pas être passée en WebP. Je ne l'ai pas supprimée
(le brief me demande de te demander avant toute suppression). Dis-moi si tu veux
que je la retire, ou renvoie-moi la vraie photo.

### 1.3 La politique de confidentialité a été corrigée sur un point
L'ancienne page affirmait : « Le site Face2Flow n'utilise pas des cookies ».
C'est faux depuis que Google AdSense est en place : AdSense, YouTube, TikTok et
Instagram déposent bien des cookies. J'ai reformulé ce paragraphe (Vercel
Analytics, lui, n'en dépose pas). C'est le seul endroit où je me suis écarté du
« reprendre le contenu tel quel » : laisser une affirmation fausse dans une page
légale t'exposait inutilement.

### 1.4 Musique de la vidéo de marque
Dépose ton morceau dans `brand-video/public/music.mp3` et ajuste le `BPM` dans
`brand-video/src/config.ts` (voir le README). Sans fichier, la vidéo s'exporte
sans son, ce qui est normal.

---

## 2. Choix techniques

| Sujet | Choix | Pourquoi |
| --- | --- | --- |
| Framework | Next.js 15 (App Router) + TypeScript + Tailwind 3 | Demandé au brief ; Tailwind 3 plutôt que 4 car l'écosystème (`@tailwindcss/typography`, plugins) est stable et la config est un simple fichier TS. |
| 3D | React Three Fiber 9 + Drei + postprocessing | Demandé au brief. |
| Version de `three` | **pinnée en 0.187.x** | `postprocessing@6.39` exige `three >= 0.168 < 0.188`. Avec 0.188, `npm install` échoue. |
| Vulnérabilités npm | bloc `overrides` sur `postcss` et `postcss-selector-parser` | 4 alertes venaient de dépendances imbriquées dans Next et dans le plugin typography. `npm audit fix --force` aurait imposé Next 16 : trop risqué. Résultat : **0 vulnérabilité**. |
| Base de données | Supabase, avec repli local | Le site ne tombe jamais en panne si Supabase est absent ou en erreur : `lib/donnees.ts` retombe sur le contenu local. |
| Rendu | ISR, `revalidate = 60` | Les pages sont servies en statique et se rafraîchissent toutes les minutes ; publier depuis l'admin déclenche en plus un `revalidatePath` immédiat. |
| Contenu riche | nettoyé côté serveur avec `sanitize-html` | Le HTML de l'éditeur Tiptap est filtré avant affichage (balises, attributs et hôtes d'iframe sur liste blanche) : personne ne peut injecter de script par l'admin. |
| Aperçu admin | les 4 modèles reçoivent le corps en `prop` | Ça permet de réutiliser exactement les mêmes composants côté serveur et dans l'aperçu, sans embarquer `sanitize-html` dans le navigateur. |

## 3. Redirections 301 — deux pièges rencontrés

1. **Next compile les redirections sans tenir compte de la casse.** Une règle
   `/Talents → /talents` se déclenche donc aussi sur `/talents` et boucle à
   l'infini (`ERR_TOO_MANY_REDIRECTS`). Les anciennes URLs qui ne diffèrent que
   par la casse (`/Talents`, `/Articles`, `/A_propos`, `/Collabs`) sont traitées
   dans `middleware.ts`, où la comparaison est exacte. Un commentaire dans
   `next.config.ts` prévient de ne pas les y réintroduire.
2. **`permanent: true` émet un 308, pas un 301.** Le brief demande des 301 :
   j'utilise `statusCode: 301`.

Toutes les anciennes adresses ont été testées une par une (y compris les formes
accentuées encodées, `/nos_vid%C3%A9o`, `/l%C3%A9gales`).

## 4. Images

- Les 490 Mo de `photos/` sont convertis en WebP + AVIF (max 2000 px) et en
  miniatures 800 px dans `public/images/` : **479 Mo → 48 Mo**, soit 109 images.
- Le script est `scripts/optimiser-images.mjs` (`npm run images`). Il est
  incrémental : il ne reconvertit que ce qui a changé.
- `photos/` et `_ancien-site/` sont exclus du déploiement par `.vercelignore` :
  ils restent dans le dépôt comme source, mais ne partent pas sur Vercel.
- Toutes les images converties ne sont pas utilisées par le site : tu peux en
  élaguer plus tard sans rien casser.

## 5. Corrections trouvées à la vérification navigateur

- Le bloc AdSense laissait un **rectangle blanc** sur fond noir quand la régie
  ne renvoyait pas de publicité. Corrigé (`.emplacement-pub`, fond transparent,
  masquage quand `data-ad-status="unfilled"`).
- La **lightbox des Moments** passait sous l'en-tête et n'avait pas de fond :
  la classe `bg-black/96` n'existe pas dans l'échelle Tailwind (qui va de 5 en
  5). Elle est maintenant rendue dans un portail, avec `bg-black/95`.
- Le site **remontait en haut après l'hydratation**, ce qui cassait l'arrivée
  sur une ancre (`/#videos`) et le rechargement au milieu d'une page.
- Le **carrousel Moments** utilisait WebGL même sur téléphone ; il passe en
  version 2D sous 1024 px, comme prévu au brief.

## 6. Ce que je n'ai pas pu vérifier

- Pas de test sur un **vrai téléphone** ni sur **Safari / iOS** : les
  vérifications ont été faites en Chromium headless sur GPU réel (AMD Radeon
  780M), à 1440, 768 et 390 px. L'installation de WebKit par Playwright signale
  des DLL manquantes sur cette machine Windows.
- Pas de mesure Lighthouse en conditions réelles (réseau mobile bridé) : les
  mesures locales donnent 16–18 ms par image, soit 60 images/seconde.
- `@vercel/analytics` renvoie un 404 en local (`/_vercel/insights/script.js`) :
  c'est normal, le script n'existe qu'une fois déployé sur Vercel.
