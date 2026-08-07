-- =====================================================================
-- PHASE 1 — Héritage numérique : Actualités, Succession, Biographies
-- À exécuter dans Supabase > SQL Editor après complete_migrations.sql.
-- Idempotent.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Biographies épouses / alliances (étend le modèle existant)
-- ---------------------------------------------------------------------
alter table people add column if not exists biographie text;
alter table people add column if not exists origine_famille text;

alter table branches add column if not exists photo_url text;
alter table branches add column if not exists biographie text;
alter table branches add column if not exists couleur text;
alter table branches add column if not exists epouse_person_id uuid references people(id) on delete set null;
alter table branches add column if not exists successseur_person_id uuid references people(id) on delete set null;

alter table unions add column if not exists biographie_epouse text;
alter table unions add column if not exists periode_mariage text;

-- ---------------------------------------------------------------------
-- ACTUALITÉS FAMILIALES (Family News Center)
-- ---------------------------------------------------------------------
create table if not exists news_articles (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz default now(),
  updated_at    timestamptz default now(),
  title         text not null,
  slug          text not null unique,
  excerpt       text,
  body          text not null default '',
  cover_url     text,
  gallery       jsonb default '[]'::jsonb,
  category      text not null default 'actualites'
                check (category in (
                  'actualites','reunions','naissances','mariages',
                  'deces','distinctions','projets','histoire'
                )),
  author_name   text,
  published_at  timestamptz,
  lieu          text,
  statut        text not null default 'brouillon'
                check (statut in ('brouillon','publie','archive'))
);

create index if not exists news_statut_pub_idx
  on news_articles (statut, published_at desc);
create index if not exists news_category_idx on news_articles (category);

alter table news_articles enable row level security;

-- ---------------------------------------------------------------------
-- SUCCESSION (gouvernance traditionnelle documentée)
-- ---------------------------------------------------------------------
create table if not exists succession_entries (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz default now(),
  person_id       uuid references people(id) on delete set null,
  branch_id       uuid references branches(id) on delete set null,
  union_id        uuid references unions(id) on delete set null,
  titre           text not null,
  nom_affiche     text,
  photo_url       text,
  biographie      text,
  resume          text,
  date_nomination date,
  ordre           int not null default 0,
  statut          text not null default 'historique'
                  check (statut in ('actuel','historique','designe')),
  actif           boolean default true
);

create index if not exists succession_ordre_idx on succession_entries (ordre);
create index if not exists succession_branch_idx on succession_entries (branch_id);

alter table succession_entries enable row level security;

-- ---------------------------------------------------------------------
-- STOCKAGE : bucket partagé photos (déjà public en lecture)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('photos','photos', true)
on conflict (id) do nothing;
