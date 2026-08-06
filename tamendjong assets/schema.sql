-- =====================================================================
-- FAMILLE TAMENDJONG — schéma Supabase
-- Coller dans Supabase > SQL Editor > Run. Idempotent : relançable.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- BRANCHES (les 4 lignées issues de Tamendjong)
-- ---------------------------------------------------------------------
create table if not exists branches (
  id      uuid primary key default gen_random_uuid(),
  label   text not null,
  ordre   int  default 0,
  note    text
);

-- ---------------------------------------------------------------------
-- PERSONNES
-- ---------------------------------------------------------------------
create table if not exists people (
  id                uuid primary key default gen_random_uuid(),
  created_at        timestamptz default now(),

  -- identité
  nom               text not null,
  prenoms           text,
  surnom            text,
  sexe              text check (sexe in ('M','F')),
  photo_url         text,

  -- vie
  annee_naissance   int,
  lieu_naissance    text,
  vivant            boolean default true,
  annee_deces       int,

  -- LE LIEN GÉNÉALOGIQUE (le coeur du modèle)
  pere_id           uuid references people(id) on delete set null,
  mere_id           uuid references people(id) on delete set null,
  pere_nom          text,   -- fallback texte si le parent n'est pas encore enregistré
  mere_nom          text,
  branch_id         uuid references branches(id) on delete set null,
  generation        int,    -- 0 = Papa Tamendjong. Dérivé, jamais demandé à l'utilisateur.

  -- contexte familial
  rang_fratrie      int,
  conjoints         text,
  enfants           text,   -- noms en texte libre : sert au recoupement plus tard

  -- contact
  telephone         text,
  ville             text,
  pays              text default 'Cameroun',
  profession        text,

  -- mémoire familiale (matière première du résumé IA)
  anecdote          text,

  -- traçabilité de la saisie
  est_soi_meme      boolean default true,
  rempli_par        text,
  rempli_par_tel    text,

  -- administration
  is_root           boolean default false,
  is_seed           boolean default false,
  statut            text default 'a_verifier'
                    check (statut in ('a_verifier','valide','doublon','rejete'))
);

create index if not exists people_pere_idx   on people(pere_id);
create index if not exists people_mere_idx   on people(mere_id);
create index if not exists people_branch_idx on people(branch_id);
create index if not exists people_gen_idx    on people(generation);

-- ---------------------------------------------------------------------
-- VUE RÉCURSIVE : recalcule la génération depuis la racine.
-- Sert d'audit / de réparation quand des parents sont rattachés après coup.
--   update people p set generation = t.generation
--   from people_tree t where t.id = p.id and p.generation is distinct from t.generation;
-- ---------------------------------------------------------------------
create or replace view people_tree as
with recursive tree as (
  select id, 0 as generation
  from people
  where is_root = true
  union all
  select p.id, t.generation + 1
  from people p
  join tree t on (p.pere_id = t.id or p.mere_id = t.id)
  where t.generation < 12          -- garde-fou anti-boucle
)
select id, min(generation) as generation
from tree
group by id;

-- ---------------------------------------------------------------------
-- SÉCURITÉ
-- Personne ne lit la table depuis le navigateur. Toutes les lectures
-- passent par les routes API avec la clé service_role.
-- ---------------------------------------------------------------------
alter table people   enable row level security;
alter table branches enable row level security;
-- Aucune policy = aucun accès pour anon. C'est voulu.

-- ---------------------------------------------------------------------
-- STOCKAGE DES PHOTOS
-- Le navigateur téléverse directement ici avec la clé anon.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos','photos', true)
on conflict (id) do nothing;

drop policy if exists "photos_public_read" on storage.objects;
create policy "photos_public_read" on storage.objects
  for select using (bucket_id = 'photos');

drop policy if exists "photos_anon_upload" on storage.objects;
create policy "photos_anon_upload" on storage.objects
  for insert with check (bucket_id = 'photos');
