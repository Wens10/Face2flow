-- ============================================================================
--  FACE2FLOW — Schéma Supabase
-- ============================================================================
--  À exécuter une seule fois dans : Supabase → SQL Editor → New query → Run.
--  Le script est idempotent : on peut le relancer sans casser l'existant.
--
--  Contenu :
--    1. Types énumérés
--    2. Tables : team, talents, articles, moments
--    3. Déclencheur updated_at
--    4. Buckets de stockage : images, moments
--    5. Policies RLS (lecture publique du contenu publié, écriture admin)
--    6. Données de départ (3 fondateurs, 2 talents, 4 articles, 11 moments)
-- ============================================================================

-- ─────────────────────────────── 1. TYPES ───────────────────────────────────

do $$
begin
  if not exists (select 1 from pg_type where typname = 'statut_article') then
    create type statut_article as enum ('brouillon', 'publie', 'programme');
  end if;

  if not exists (select 1 from pg_type where typname = 'modele_article') then
    create type modele_article as enum ('interview', 'reportage', 'portrait', 'actu');
  end if;

  if not exists (select 1 from pg_type where typname = 'type_moment') then
    create type type_moment as enum ('photo', 'video', 'embed');
  end if;
end
$$;

-- ─────────────────────────────── 2. TABLES ──────────────────────────────────

-- Les trois co-fondateurs. Modifiable depuis /admin/equipe.
create table if not exists public.team (
  id          uuid primary key default gen_random_uuid(),
  nom         text not null,
  titre       text not null,          -- ex. « Co-fondateur & Président »
  sous_titre  text,                   -- ex. « Direction, partenariats & développement web »
  description text,
  photo       text,                   -- URL (Storage ou /images/…)
  badge       text default 'CO-FONDATEUR',
  instagram   text,
  tiktok      text,
  youtube     text,
  ordre       integer not null default 0,
  visible     boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.team is
  'Les trois co-fondateurs de Face2Flow, à égalité. Ne jamais afficher « fondateur » au singulier.';

-- Les talents mis en lumière par le média.
create table if not exists public.talents (
  id         uuid primary key default gen_random_uuid(),
  slug       text unique not null,
  nom        text not null,
  role       text,                    -- ex. « Artiste chanteur »
  categorie  text,                    -- ex. « Musique », « Personnalité publique »
  bio        text,
  photo      text,
  photo_blur text,
  instagram  text,
  tiktok     text,
  youtube    text,
  site       text,
  ordre      integer not null default 0,
  visible    boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Les articles du média, avec leur modèle de mise en page.
create table if not exists public.articles (
  id               uuid primary key default gen_random_uuid(),
  slug             text unique not null,
  titre            text not null,
  categorie        text not null default 'Culture',
  extrait          text,
  contenu          text,              -- HTML produit par l'éditeur Tiptap
  modele           modele_article not null default 'actu',
  statut           statut_article not null default 'brouillon',
  couverture       text,
  couverture_blur  text,
  couverture_alt   text,
  talent_id        uuid references public.talents (id) on delete set null,
  meta_titre       text,
  meta_description text,
  tags             text[] not null default '{}',
  video_url        text,              -- embed YouTube/TikTok principal
  publie_le        timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists articles_statut_publie_le_idx
  on public.articles (statut, publie_le desc);
create index if not exists articles_categorie_idx
  on public.articles (categorie);

-- Backstage des tournages : photos, vidéos ou embeds.
create table if not exists public.moments (
  id         uuid primary key default gen_random_uuid(),
  type       type_moment not null default 'photo',
  url        text not null,           -- fichier Storage, /images/… ou lien YouTube/TikTok
  poster     text,                    -- vignette (1re frame pour les vidéos)
  thumb      text,                    -- miniature ~800 px pour le carrousel 3D
  blur       text,
  legende    text,
  tournage   text,                    -- nom du tournage
  invite     text,                    -- invité présent ce jour-là
  prise_le   date,
  largeur    integer,
  hauteur    integer,
  ordre      integer not null default 0,
  visible    boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists moments_ordre_idx on public.moments (visible, ordre);

-- ───────────────────────── 3. DÉCLENCHEUR updated_at ────────────────────────

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['team', 'talents', 'articles', 'moments'] loop
    execute format(
      'drop trigger if exists trg_%1$s_updated_at on public.%1$s', t
    );
    execute format(
      'create trigger trg_%1$s_updated_at before update on public.%1$s
       for each row execute function public.touch_updated_at()', t
    );
  end loop;
end
$$;

-- ─────────────────────────── 4. BUCKETS STORAGE ─────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('images', 'images', true, 10485760,
   array['image/jpeg','image/png','image/webp','image/avif','image/gif']),
  ('moments', 'moments', true, 52428800,
   array['image/jpeg','image/png','image/webp','image/avif',
         'video/mp4','video/webm','video/quicktime'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ───────────────────────────── 5. POLICIES RLS ──────────────────────────────

alter table public.team     enable row level security;
alter table public.talents  enable row level security;
alter table public.articles enable row level security;
alter table public.moments  enable row level security;

-- Lecture publique : uniquement le contenu visible / publié.
drop policy if exists "team lisible publiquement" on public.team;
create policy "team lisible publiquement"
  on public.team for select
  using (visible = true);

drop policy if exists "talents lisibles publiquement" on public.talents;
create policy "talents lisibles publiquement"
  on public.talents for select
  using (visible = true);

drop policy if exists "articles publies lisibles publiquement" on public.articles;
create policy "articles publies lisibles publiquement"
  on public.articles for select
  using (statut = 'publie' and (publie_le is null or publie_le <= now()));

drop policy if exists "moments visibles lisibles publiquement" on public.moments;
create policy "moments visibles lisibles publiquement"
  on public.moments for select
  using (visible = true);

-- Écriture (et lecture complète, brouillons compris) : utilisateur connecté.
-- L'inscription publique étant désactivée dans Supabase Auth, le seul compte
-- existant est celui de Wens : « connecté » vaut donc « administrateur ».
do $$
declare
  t text;
begin
  foreach t in array array['team', 'talents', 'articles', 'moments'] loop
    execute format(
      'drop policy if exists "%1$s admin total" on public.%1$s', t
    );
    execute format(
      'create policy "%1$s admin total" on public.%1$s
       for all to authenticated using (true) with check (true)', t
    );
  end loop;
end
$$;

-- Storage : lecture publique, écriture réservée aux comptes connectés.
drop policy if exists "Lecture publique des visuels" on storage.objects;
create policy "Lecture publique des visuels"
  on storage.objects for select
  using (bucket_id in ('images', 'moments'));

drop policy if exists "Upload admin des visuels" on storage.objects;
create policy "Upload admin des visuels"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('images', 'moments'));

drop policy if exists "Mise a jour admin des visuels" on storage.objects;
create policy "Mise a jour admin des visuels"
  on storage.objects for update to authenticated
  using (bucket_id in ('images', 'moments'))
  with check (bucket_id in ('images', 'moments'));

drop policy if exists "Suppression admin des visuels" on storage.objects;
create policy "Suppression admin des visuels"
  on storage.objects for delete to authenticated
  using (bucket_id in ('images', 'moments'));

-- ────────────────────────── 6. DONNÉES DE DÉPART ────────────────────────────
-- Reprend exactement le contenu de l'ancien site. Les visuels pointent vers
-- /images/… (produits par `npm run images`) : aucun upload requis au départ.

-- 6.1 — Les trois co-fondateurs (ordre d'affichage : Mike, Wens, Walace)
insert into public.team (nom, titre, sous_titre, description, photo, badge, ordre)
values
  ('Mike',
   'Directeur de production & réalisation',
   'Tournages, déroulé & idées',
   'Imagine le déroulé de chaque tournage, apporte les idées et passe derrière la caméra quand il le faut.',
   '/images/mike-responsable-technique-et-visuel-co-fondateurs.webp',
   'CO-FONDATEUR', 1),
  ('Wens',
   'Co-fondateur & Président',
   'Direction, partenariats & développement web',
   'Voix du média : il représente Face2Flow, gère les partenaires et les invités, construit le calendrier et développe nos outils digitaux.',
   '/images/wens-president-et-responsable-developpement-web-et-app-co-fondateurs.webp',
   'CO-FONDATEUR', 2),
  ('Walace',
   'Responsable social media & post-production',
   'Montage, visuels & publication',
   'Monte nos vidéos, crée les visuels et fait vivre Face2Flow sur les réseaux.',
   '/images/walace-responsable-reseau-socio-et-montage-video-co-fondateurs.webp',
   'CO-FONDATEUR', 3)
on conflict do nothing;

-- 6.2 — Talents
insert into public.talents (slug, nom, role, categorie, bio, photo, instagram, ordre)
values
  ('alison-b', 'Alison B', 'Personnalité publique', 'Personnalité publique',
   'Influenceuse franco-congolaise.',
   '/images/alison.webp', 'https://www.instagram.com/b_y_alis/', 1),
  ('yooma', 'Yooma', 'Artiste chanteur', 'Musique',
   'Artiste chanteur d''origine congolaise évoluant en France.',
   '/images/yooma.webp', 'https://www.instagram.com/yooma_officiel', 2)
on conflict (slug) do nothing;

-- 6.3 — Articles (3 publiés + Yooma en brouillon, comme sur l'ancien site)
insert into public.articles
  (slug, titre, categorie, extrait, modele, statut, couverture, video_url,
   meta_titre, meta_description, tags, publie_le, contenu)
values
  (
    'alison-b-chez-face2flow',
    'Alison B : une influence majeure dans la scène urbaine franco-congolaise',
    'Personnalité publique',
    'Dans ce podcast Face2Flow, Alison B revient sur son parcours, ses inspirations et sa vision de l''impact culturel des réseaux sociaux.',
    'interview', 'publie',
    '/images/alison.webp',
    'https://www.youtube.com/embed/5XeCQMGvFJA',
    'Alison B chez Face2Flow — influenceuse et impact culturel',
    'Interview d''Alison B, influenceuse franco-congolaise, sur son parcours et l''impact culturel des réseaux sociaux.',
    array['podcast', 'influence', 'culture urbaine'],
    '2026-01-12T10:00:00Z',
    '<h2>Le podcast</h2><p>Dans cet épisode de Face2Flow, Alison B revient sur son parcours, ses inspirations et sa vision de l''impact culturel des réseaux sociaux.</p><p>Elle partage également des anecdotes sur sa relation avec sa mère et explique comment elles collaborent pour créer un contenu authentique.</p><h2>Qui est Alison B ?</h2><p>Alison B est une influenceuse et créatrice de contenu qui montre, dans ses vidéos, la belle relation qu''elle entretient avec sa mère.</p><p>Dans des vidéos drôles et touchantes, elles partagent des moments de vie, ce qui a permis à Alison de se construire une communauté fidèle et engagée.</p><p>Son authenticité et sa créativité font d''elle une figure montante de la culture urbaine sur les réseaux sociaux.</p>'
  ),
  (
    'miss-rdc-diaspora',
    'Miss RDC Diaspora : la femme congolaise représentée',
    'Mode',
    'Une association qui valorise la femme congolaise à travers le monde. Bien plus qu''un concours de beauté : un espace d''expression, de représentation et d''impact.',
    'reportage', 'publie',
    '/images/miss-groupe.webp',
    'https://www.youtube.com/embed/dB4YB4Zp4WI',
    'Miss RDC Diaspora — élégance, identité et influence',
    'Reportage Face2Flow sur Miss RDC Diaspora, l''association qui valorise la femme congolaise à travers le monde.',
    array['mode', 'diaspora', 'rdc'],
    '2026-04-13T10:00:00Z',
    '<h2>Une vision moderne du concours de beauté</h2><p>Miss RDC Diaspora redéfinit les codes traditionnels des concours en mettant en avant des critères bien plus larges que l''apparence. Charisme, intelligence, éloquence et engagement social sont au cœur du processus de sélection.</p><p>Chaque candidate incarne une vision contemporaine de la femme africaine : ambitieuse, connectée à ses racines et tournée vers l''avenir.</p><h2>Un événement au cœur de la diaspora</h2><p>Le concours rassemble des candidates venant de plusieurs villes de France, illustrant la richesse et la diversité culturelle de la diaspora congolaise.</p><p>C''est aussi un moment de célébration où la culture congolaise est mise à l''honneur à travers la mode, la musique et les traditions.</p><h2>Un tremplin pour des projets ambitieux</h2><p>Participer à Miss RDC Diaspora ouvre des portes dans plusieurs domaines : médias, influence, entrepreneuriat et engagement associatif.</p><p>Les candidates deviennent des figures inspirantes capables de porter des projets sociaux et de représenter leur communauté à l''international.</p><h2>Une communauté engagée</h2><p>Le public joue un rôle essentiel dans le succès du concours. Grâce aux réseaux sociaux, les candidates construisent une véritable communauté autour de leur parcours.</p><p>L''interaction avec le public renforce l''impact du concours et crée un lien direct entre les participantes et leur audience.</p><p>Soutenez votre candidate favorite en votant <a href="https://missrdcdiasporafrance.com/vote">ici</a>.</p>'
  ),
  (
    'innovation-photographique',
    'Innovation photographique : la nouvelle génération du regard',
    'Photographie',
    'À travers une nouvelle vague de créateurs visuels, la photographie urbaine se réinvente. Entre narration, direction artistique et identité forte.',
    'reportage', 'publie',
    '/images/innov-photo.webp',
    null,
    'Innovation photographique — la New Gen en actions',
    'Des jeunes talents expriment chacun leur art à travers des regards uniques et créatifs. Reportage Face2Flow.',
    array['photographie', 'new gen', 'direction artistique'],
    '2026-03-12T10:00:00Z',
    '<p>À travers une nouvelle vague de créateurs visuels, la photographie urbaine se réinvente. Entre narration, direction artistique et identité forte, ces talents incarnent le renouveau de l''image contemporaine.</p><h2>Yanis NWT — photographe et vidéaste</h2><p>Yanis incarne une photographie brute, ancrée dans la scène urbaine et musicale. Concerts, artistes, performances live : son travail capte l''énergie du moment avec une direction artistique forte, moderne et assumée.</p><p><a href="https://www.instagram.com/yanis_nwt/">Voir son Instagram</a></p><h2>Conclusion</h2><p>Cette vision incarne une photographie nouvelle génération : libre, connectée et profondément humaine. Face2Flow continue de mettre en lumière ces créateurs qui redéfinissent l''image d''aujourd''hui et de demain.</p>'
  ),
  (
    'yooma-scene-urbaine-franco-congolaise',
    'Yooma : l''ascension fulgurante sur la scène urbaine franco-congolaise',
    'Musique',
    'Portrait de Yooma, artiste chanteur d''origine congolaise évoluant en France.',
    'portrait', 'brouillon',
    '/images/yooma.webp',
    null,
    'Yooma — portrait d''un artiste de la scène urbaine franco-congolaise',
    'Portrait Face2Flow de Yooma, artiste chanteur d''origine congolaise évoluant en France.',
    array['musique', 'rap', 'diaspora'],
    null,
    '<p>Brouillon — article à compléter depuis l''espace administrateur.</p>'
  )
on conflict (slug) do nothing;

-- Rattache le portrait de Yooma à sa fiche talent
update public.articles a
set talent_id = t.id
from public.talents t
where a.slug = 'yooma-scene-urbaine-franco-congolaise'
  and t.slug = 'yooma'
  and a.talent_id is null;

-- 6.4 — Moments F2F : les 11 photos du dossier de tournage
insert into public.moments (type, url, thumb, legende, tournage, ordre)
values
  ('photo', '/images/moment-dsc08725.webp', '/images/thumbs/moment-dsc08725.webp', 'Sur le plateau F2F', 'Tournage F2F', 1),
  ('photo', '/images/moment-dsc08732.webp', '/images/thumbs/moment-dsc08732.webp', 'Sur le plateau F2F', 'Tournage F2F', 2),
  ('photo', '/images/moment-dsc08749.webp', '/images/thumbs/moment-dsc08749.webp', 'Sur le plateau F2F', 'Tournage F2F', 3),
  ('photo', '/images/moment-dsc08754.webp', '/images/thumbs/moment-dsc08754.webp', 'Sur le plateau F2F', 'Tournage F2F', 4),
  ('photo', '/images/moment-dsc08780.webp', '/images/thumbs/moment-dsc08780.webp', 'Sur le plateau F2F', 'Tournage F2F', 5),
  ('photo', '/images/moment-dsc08792.webp', '/images/thumbs/moment-dsc08792.webp', 'Sur le plateau F2F', 'Tournage F2F', 6),
  ('photo', '/images/moment-dsc08799.webp', '/images/thumbs/moment-dsc08799.webp', 'Sur le plateau F2F', 'Tournage F2F', 7),
  ('photo', '/images/moment-dsc08812.webp', '/images/thumbs/moment-dsc08812.webp', 'Sur le plateau F2F', 'Tournage F2F', 8),
  ('photo', '/images/moment-dsc08821.webp', '/images/thumbs/moment-dsc08821.webp', 'Sur le plateau F2F', 'Tournage F2F', 9),
  ('photo', '/images/moment-image-11.webp', '/images/thumbs/moment-image-11.webp', 'Backstage', 'Tournage F2F', 10),
  ('photo', '/images/moment-w.webp', '/images/thumbs/moment-w.webp', 'Backstage', 'Tournage F2F', 11)
on conflict do nothing;

-- ============================================================================
--  FIN. Dernière étape à faire à la main dans le tableau de bord Supabase :
--    Authentication → Sign In / Providers → désactiver « Allow new users to
--    sign up », puis Authentication → Users → « Add user » pour créer l'unique
--    compte admin (e-mail + mot de passe de Wens).
-- ============================================================================
