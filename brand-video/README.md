# Vidéo de marque Face2Flow

Une vidéo de 30 secondes, en deux formats, montée au rythme d'une musique que
tu choisis toi-même.

Ce dossier est **indépendant du site** : il a ses propres dépendances et n'est
pas déployé sur Vercel (voir `.vercelignore` à la racine du projet).

---

## Ce qui est livré

| Fichier | Format | Durée | Pour quoi |
| --- | --- | --- | --- |
| `out/f2f-vertical.mp4` | 1080 × 1920 | 30 s | TikTok, Reels, Shorts |
| `out/f2f-horizontal.mp4` | 1920 × 1080 | 30 s | YouTube, le site, un écran |
| `out/f2f-vertical-sans-fin.mp4` | 1080 × 1920 | 26 s | Intro réutilisable |
| `out/f2f-horizontal-sans-fin.mp4` | 1920 × 1080 | 26 s | Intro réutilisable |

Les deux versions « sans fin » s'arrêtent sur **EXPRIME-TOI SANS FILTRE**,
sans la carte des réseaux : tu peux les coller en tête d'une autre vidéo, ou
enchaîner dessus avec ton propre montage. Elles sont exportées sans audio.

---

## Le déroulé, seconde par seconde

| Temps | Ce qu'on voit |
| --- | --- |
| 0 – 4 s | Noir, lignes de scan. Le logo F2F se forme en **particules 3D jaunes**, puis explose vers la caméra |
| 4 – 12 s | **Le montage** : vos photos, une coupe par temps, glitch RGB, cadres néon jaunes |
| 12 – 20 s | **Les mots-clés** plein écran : CULTURE • MUSIQUE • MODE • BUSINESS • DIASPORA |
| 20 – 26 s | **LA CULTURE PLUS PROCHE DE TOI**, puis **EXPRIME-TOI SANS FILTRE** qui se remplit de jaune |
| 26 – 30 s | Le logo se reforme, les réseaux montent, l'adresse du site |

Le logo en particules n'est pas une image animée : c'est le vrai logo
Face2Flow, échantillonné pixel par pixel en **8 000 points** qui convergent
chacun à son rythme.

---

## Les photos : uniquement les trois co-fondateurs

Le montage ne montre **que Mike, Wens et Walace** — seuls, à deux, ou tous les
trois. Aucun invité, aucun talent, aucune photo d'événement. Chacun revient le
même nombre de fois, et la photo de groupe ouvre le montage.

Les fichiers sont dans `public/photos/`. Pour en changer :

1. Dépose tes nouvelles photos dans `public/photos/`.
2. Modifie la liste `PHOTOS` dans [`src/config.ts`](src/config.ts).
3. Lance `npm run proportions` et recopie le résultat dans la table
   `PROPORTIONS` du même fichier.

⚠️ **L'étape 3 n'est pas optionnelle.** C'est elle qui dit au montage où
recadrer : sans elle, une photo verticale posée dans un cadre 16/9 se fait
rogner au centre, et les visages sortent du cadre.

---

## 🎵 Ajouter ta musique

C'est **la seule chose qui manque**. Deux étapes.

### 1. Dépose le morceau

Mets ton fichier ici, sous ce nom exact :

```
brand-video/public/music.mp3
```

C'est tout : il est détecté automatiquement. S'il n'y est pas, la vidéo
s'exporte simplement sans audio — c'est le cas des fichiers livrés
aujourd'hui.

> Le fichier n'est pas versionné sur GitHub : il reste sur ton ordinateur.

### 2. Cale le montage sur le tempo

Toute la vidéo est construite sur un tempo. **Chaque coupe, chaque mot, chaque
flash tombe sur un temps.** Par défaut le montage est réglé sur **120 BPM**.

Si ton morceau n'est pas à 120 BPM, ouvre [`src/config.ts`](src/config.ts) et
change **un seul chiffre** :

```ts
export const BPM = 120;   // ← mets ici le tempo de ton morceau
```

Tout se recale tout seul. Puis relance `npm run rendu`.

**Comment trouver le BPM de ton morceau :**
- ton logiciel de montage l'affiche (CapCut, Premiere, DaVinci) ;
- ou tape le rythme en écoutant sur https://www.all8.com/tools/bpm.htm ;
- ou demande-le au producteur du son.

Ordres de grandeur : drill ≈ 140, afrobeat ≈ 100-110, rap FR ≈ 90-95,
amapiano ≈ 112.

⚠️ Changer le BPM change **la durée totale**. À 120 BPM la vidéo fait 30 s ; à
90 BPM elle ferait 40 s, à 140 BPM elle ferait 25,7 s. C'est voulu : le
montage suit la musique, pas l'inverse. Si tu veux absolument 30 secondes avec
un autre tempo, dis-le-moi et j'ajuste le nombre de temps par scène.

---

## Lancer et exporter

Depuis le dossier `brand-video/` :

```bash
npm install          # la première fois seulement
npm run dev          # ouvre l'aperçu dans le navigateur
npm run rendu        # exporte les 4 fichiers dans out/
```

Pour n'en exporter qu'un :

```bash
npm run rendu:vertical     # TikTok / Reels
npm run rendu:horizontal   # YouTube
npm run rendu:intro        # les deux versions sans carte de fin
```

Dans l'aperçu (`npm run dev`), tu peux faire défiler la timeline image par
image et vérifier que les coupes tombent bien sur la musique.

---

## Modifier les textes

Tout est dans [`src/config.ts`](src/config.ts) :

| Variable | Ce que c'est |
| --- | --- |
| `BPM` | le tempo |
| `MOTS_CLES` | les cinq mots plein écran |
| `ACCROCHES` | les deux phrases |
| `RESEAUX` | les comptes affichés à la fin |
| `SITE` | l'adresse affichée en dernier |
| `PHOTOS` | les photos du montage, dans l'ordre |
| `COULEURS` | le noir, le jaune, le blanc |

Si tu changes le logo, remplace `public/logo.png` puis lance :

```bash
npm run points
```

Cela recalcule le nuage de particules à partir de la nouvelle image.

---

## Structure

```
brand-video/
├─ public/
│  ├─ logo.png          le logo, source des particules
│  ├─ photos/           les 19 photos du montage
│  └─ music.mp3         ← à déposer par toi (absent du dépôt)
├─ scripts/
│  ├─ points-logo.mjs   transforme le logo en nuage de points
│  └─ proportions.mjs   relève les proportions des photos
├─ src/
│  ├─ config.ts         ⭐ tempo, textes, photos, couleurs
│  ├─ cadrage.ts        taille du logo selon le format
│  ├─ polices.ts        Anton et Inter
│  ├─ Root.tsx          les 4 compositions
│  ├─ Video.tsx         l'assemblage et la musique
│  ├─ effets/           grain, lignes de scan, glitch RGB, cadres néon
│  └─ scenes/           ouverture, drop, mots-clés, accroches, fin
└─ out/                 les vidéos exportées
```

---

## Deux détails techniques

**Le 404 sur `music.mp3`.** Tant que tu n'as pas déposé ton morceau, la
console affiche une erreur 404 à chaque rendu. C'est normal et sans
conséquence : c'est le test qui vérifie si le fichier existe.

**Pourquoi PNG et pas JPEG.** Les frames intermédiaires sont exportées en PNG
(`remotion.config.ts`). La vidéo est pleine de dégradés noirs très sombres, où
le JPEG laisse des bandes bien visibles. Le rendu est un peu plus lent, le
résultat nettement plus propre.
