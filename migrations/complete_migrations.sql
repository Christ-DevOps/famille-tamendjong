-- =====================================================================
-- FAMILLE TAMENDJONG — MIGRATION COMPLÈTE
-- À exécuter dans Supabase > SQL Editor > Run.
-- Suppose que schema.sql et seed.sql ont déjà été passés.
-- Idempotent : relançable sans risque.
-- =====================================================================


-- =====================================================================
-- 1. CORRECTIFS SUR LA TABLE EXISTANTE
-- =====================================================================

-- Le code TypeScript teste sexe === 'M' / 'F'. La contrainte doit suivre.
-- L'affichage « Homme / Femme » est fait par l'interface et les exports.
update people set sexe = 'M' where sexe in ('Homme', 'homme', 'H');
update people set sexe = 'F' where sexe in ('Femme', 'femme');

alter table people drop constraint if exists people_sexe_check;
alter table people add  constraint people_sexe_check check (sexe in ('M', 'F'));

alter table people add column if not exists quartier text;


-- =====================================================================
-- 2. TABLE DES UNIONS (mariages)
-- =====================================================================
-- La polygamie se répète à chaque génération. « Enfant de la 2e épouse »
-- est une information sociale majeure qu'on ne peut pas déduire de
-- pere_id + mere_id. Un enfant appartient donc à une UNION, et l'union
-- porte le rang de l'épouse.

create table if not exists unions (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz default now(),

  epoux_id      uuid references people(id) on delete cascade,
  epouse_id     uuid references people(id) on delete set null,
  epouse_nom    text,          -- repli si l'épouse n'a pas encore de fiche

  rang          int,           -- 1 = première épouse
  annee_mariage int,
  statut        text default 'mariee'
                check (statut in ('mariee','veuve','separee','decedee')),

  branch_id     uuid references branches(id) on delete set null,
  note          text,

  unique (epoux_id, rang)
);

create index if not exists unions_epoux_idx  on unions(epoux_id);
create index if not exists unions_epouse_idx on unions(epouse_id);

alter table people add column if not exists union_id uuid references unions(id) on delete set null;
alter table people add column if not exists par_alliance boolean default false;
create index if not exists people_union_idx on people(union_id);

alter table unions enable row level security;
-- Aucune policy : lecture réservée aux routes API avec la clé service_role.


-- =====================================================================
-- 3. VUES
-- =====================================================================

-- Génération recalculée depuis la racine. Sert d'audit et de réparation.
create or replace view people_tree as
with recursive tree as (
  select id, 0 as generation
  from people
  where is_root = true
  union all
  select p.id, t.generation + 1
  from people p
  join tree t on (p.pere_id = t.id or p.mere_id = t.id)
  where t.generation < 12                     -- garde-fou anti-boucle
)
select id, min(generation) as generation
from tree
group by id;

-- Unions avec des noms lisibles, pour le panneau admin.
create or replace view unions_lisibles as
select
  u.id,
  u.rang,
  u.statut,
  u.branch_id,
  h.id as epoux_id,
  trim(concat_ws(' ', h.nom, h.prenoms))                          as epoux,
  u.epouse_id,
  coalesce(trim(concat_ws(' ', fm.nom, fm.prenoms)), u.epouse_nom) as epouse,
  (select count(*) from people e where e.union_id = u.id)          as nb_enfants
from unions u
left join people h  on h.id  = u.epoux_id
left join people fm on fm.id = u.epouse_id;

-- Fiches à corriger, affichées en bandeau dans le panneau admin.
create or replace view fiches_a_probleme as
select
  p.id,
  trim(concat_ws(' ', p.nom, p.prenoms)) as nom_complet,
  case
    when p.pere_id is null and p.mere_id is null
         and p.pere_nom is null and p.mere_nom is null then 'Aucun parent indiqué'
    when p.pere_id is null and p.mere_id is null       then 'Parent écrit à la main, pas encore relié'
    when p.generation is null and p.par_alliance = false then 'Détachée de l''arbre'
    when p.sexe is null                                then 'Sexe non renseigné'
  end as probleme
from people p
where p.is_seed = false
  and (
    (p.pere_id is null and p.mere_id is null)
    or (p.generation is null and p.par_alliance = false)
    or p.sexe is null
  );


-- =====================================================================
-- 4. FONCTIONS DE MAINTENANCE
-- =====================================================================
-- Changer le parent d'une personne change sa génération ET celle de tous
-- ses descendants. C'est une cascade : mettre à jour la seule ligne
-- modifiée laisserait une grand-mère en génération 2 avec des
-- petits-enfants en génération 7. Les routes admin appellent ces
-- fonctions après chaque écriture.

create or replace function recalculer_generations()
returns void language plpgsql security definer as $$
begin
  update people p
  set generation = t.generation
  from people_tree t
  where t.id = p.id and p.generation is distinct from t.generation;

  update people p
  set generation = null
  where p.is_root = false
    and p.generation is not null
    and not exists (select 1 from people_tree t where t.id = p.id);
end;
$$;

create or replace function rattacher_unions()
returns void language plpgsql security definer as $$
begin
  update people p
  set union_id = u.id
  from unions u
  where p.union_id is null
    and p.pere_id = u.epoux_id
    and p.mere_id = u.epouse_id;
end;
$$;


-- =====================================================================
-- 5. AMORÇAGE DES 4 MARIAGES DE TAMENDJONG
-- =====================================================================

insert into unions (epoux_id, epouse_id, epouse_nom, rang, branch_id, statut)
select
  (select id from people where nom = 'Tamendjong' and generation = 1),
  (select id from people where nom = 'Djanjio' and prenoms = 'Fride'),
  'Djanjio Fride', 1, b.id, 'decedee'
from branches b where b.ordre = 1
on conflict (epoux_id, rang) do nothing;

insert into unions (epoux_id, epouse_nom, rang, branch_id, note)
select
  (select id from people where nom = 'Tamendjong' and generation = 1),
  b.label, b.ordre, b.id, 'Nom de l''épouse à confirmer auprès des aînés'
from branches b where b.ordre between 2 and 4
on conflict (epoux_id, rang) do nothing;

update people set par_alliance = true
where nom = 'Djanjio' and prenoms = 'Fride';

update people p set union_id = u.id
from unions u
where p.nom = 'Mentou' and p.prenoms = 'Hélène'
  and u.rang = 1
  and u.epoux_id = (select id from people where nom = 'Tamendjong' and generation = 1);


-- =====================================================================
-- 6. REMISE EN ÉTAT
-- =====================================================================

select recalculer_generations();
select rattacher_unions();


-- =====================================================================
-- 7. NETTOYAGE DES FICHES DE TEST — décommenter si besoin
-- =====================================================================
-- delete from people where is_seed = false;
-- select recalculer_generations();


-- =====================================================================
-- CONTRÔLES
-- =====================================================================
select generation, nom, prenoms, sexe, par_alliance
from people order by generation nulls last, nom;

select rang, epoux, epouse, nb_enfants from unions_lisibles order by rang;