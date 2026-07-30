-- =====================================================================
-- FAMILLE TAMENDJONG — migration : polygamie et mariages (unions)
-- Déjà exécutée sur le projet Supabase de production (vérifié le 2026-07-30
-- par sondage direct des colonnes, contraintes CHECK et vues via l'API
-- REST). À exécuter après schema.sql + seed.sql sur un projet neuf.
--
-- IMPORTANT — CE QUI MANQUE DANS CE FICHIER
-- Les corps exacts des fonctions recalculer_generations() et
-- rattacher_unions(), et les définitions exactes des vues unions_lisibles
-- et fiches_a_probleme, n'ont pas pu être reconstitués : l'API REST de
-- PostgREST expose les colonnes et contraintes d'une table, mais jamais le
-- code source d'une fonction ou d'une vue. Ce qui suit est vérifié par
-- sondage (colonnes, types, contraintes CHECK) ; les quatre objets marqués
-- ⚠ ci-dessous sont des ébauches à VALIDER contre les définitions réelles
-- avant de redéployer ce fichier sur un projet neuf — via Supabase Studio :
-- Database → Functions / Database → Views → onglet Definition.
--
-- Les clauses ON DELETE de unions.epoux_id / unions.epouse_id ci-dessous
-- sont elles aussi une supposition (par analogie avec pere_id/mere_id dans
-- schema.sql), pas une valeur confirmée par sondage — je n'ai pas testé de
-- suppression réelle sur la table unions pour ne pas risquer de casser des
-- données de production. À vérifier avant un déploiement sur un projet
-- neuf si le comportement exact à la suppression importe.
-- =====================================================================

-- ---------------------------------------------------------------------
-- TABLE unions — créée avant l'ALTER TABLE people qui suit, puisque
-- people.union_id référence unions(id) (vérifiée par sondage direct des
-- colonnes + de la contrainte CHECK sur statut : valeurs confirmées une
-- à une).
-- ---------------------------------------------------------------------
create table if not exists unions (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz default now(),
  epoux_id       uuid references people(id) on delete cascade,
  epouse_id      uuid references people(id) on delete set null,
  epouse_nom     text,   -- repli texte tant que l'épouse n'a pas sa propre fiche
  rang           int,    -- 1 = première épouse
  annee_mariage  int,
  statut         text default 'mariee'
                 check (statut in ('mariee','decedee','separee','veuve')),
  branch_id      uuid references branches(id) on delete set null,
  note           text
);

create index if not exists unions_epoux_idx  on unions(epoux_id);
create index if not exists unions_epouse_idx on unions(epouse_id);

alter table unions enable row level security;
-- Aucune policy = aucun accès pour anon, comme people et branches.
-- Toutes les lectures passent par les routes /api/admin/* avec service_role.

-- ---------------------------------------------------------------------
-- COLONNES AJOUTÉES À people (vérifié par sondage direct, certain)
-- ---------------------------------------------------------------------
alter table people add column if not exists union_id uuid references unions(id) on delete set null;
alter table people add column if not exists par_alliance boolean not null default false;

-- ---------------------------------------------------------------------
-- ⚠ VUE unions_lisibles — ébauche, à valider contre la définition réelle.
-- Colonnes confirmées par sondage : id, rang, statut, branch_id, epoux_id,
-- epoux (nom composé), epouse_id, epouse (nom composé), nb_enfants.
-- Observé en production : quand epouse_id est null, la colonne `epouse`
-- vaut '' (chaîne vide) — PAS de repli sur unions.epouse_nom. L'ébauche
-- ci-dessous reproduit ce comportement observé.
-- ---------------------------------------------------------------------
create or replace view unions_lisibles as
select
  u.id,
  u.rang,
  u.statut,
  u.branch_id,
  u.epoux_id,
  coalesce(trim(concat(epx.nom, ' ', epx.prenoms)), '') as epoux,
  u.epouse_id,
  coalesce(trim(concat(epe.nom, ' ', epe.prenoms)), '') as epouse,
  (select count(*) from people c where c.union_id = u.id) as nb_enfants
from unions u
left join people epx on epx.id = u.epoux_id
left join people epe on epe.id = u.epouse_id;

-- ---------------------------------------------------------------------
-- ⚠ VUE fiches_a_probleme — ébauche, à valider contre la définition réelle.
-- Colonnes confirmées par sondage : id, nom_complet, probleme.
-- Contenu exact des règles de détection inconnu ; l'ébauche ci-dessous
-- couvre les incohérences décrites dans le brief (sexe manquant, parent
-- texte sans fiche liée alors qu'une fiche du même nom existe, génération
-- manquante malgré un parent connu).
-- ---------------------------------------------------------------------
create or replace view fiches_a_probleme as
select p.id, trim(concat(p.nom, ' ', p.prenoms)) as nom_complet,
       'sexe manquant' as probleme
from people p
where p.sexe is null and p.is_seed is not true
union all
select p.id, trim(concat(p.nom, ' ', p.prenoms)),
       'génération manquante malgré un parent connu'
from people p
where p.generation is null
  and p.par_alliance is not true
  and (p.pere_id is not null or p.mere_id is not null);

-- ---------------------------------------------------------------------
-- ⚠ FONCTION recalculer_generations() — ébauche, à valider.
-- Comportement observé : recalcule people.generation pour tout l'arbre à
-- partir de people_tree (vue récursive de schema.sql), en ignorant les
-- personnes par_alliance = true (qui gardent generation = null).
-- ---------------------------------------------------------------------
create or replace function recalculer_generations()
returns void
language sql
as $$
  update people p
  set generation = t.generation
  from people_tree t
  where t.id = p.id
    and p.par_alliance is not true
    and p.generation is distinct from t.generation;
$$;

-- ---------------------------------------------------------------------
-- ⚠ FONCTION rattacher_unions() — ébauche, à valider.
-- Comportement observé : pour toute personne dont pere_id ET mere_id sont
-- connus, si un mariage (unions) relie exactement ce couple
-- (epoux_id = pere_id, epouse_id = mere_id), et que union_id n'est pas
-- déjà renseigné, le rattacher.
-- ---------------------------------------------------------------------
create or replace function rattacher_unions()
returns void
language sql
as $$
  update people p
  set union_id = u.id
  from unions u
  where p.pere_id = u.epoux_id
    and p.mere_id = u.epouse_id
    and p.union_id is null;
$$;

-- ---------------------------------------------------------------------
-- Amorçage : les 4 mariages de Tamendjong, un par lignée (déjà en place en
-- production — le premier avec Djanjio Fride, rattaché à Mentou Hélène).
-- ---------------------------------------------------------------------
insert into unions (epoux_id, epouse_id, epouse_nom, rang, statut, branch_id, note)
select t.id, d.id, trim(concat(d.nom, ' ', d.prenoms)), 1, 'decedee', b.id, null
from people t, people d, branches b
where t.nom = 'Tamendjong' and t.generation = 1
  and d.nom = 'Djanjio' and d.prenoms = 'Fride'
  and b.ordre = 1
  and not exists (select 1 from unions where epoux_id = t.id and rang = 1);

insert into unions (epoux_id, epouse_id, epouse_nom, rang, statut, branch_id, note)
select t.id, null, 'Lignée ' || b.ordre || 'e épouse', b.ordre, 'mariee', b.id,
       'Nom de l''épouse à confirmer auprès des aînés'
from people t, branches b
where t.nom = 'Tamendjong' and t.generation = 1
  and b.ordre in (2, 3, 4)
  and not exists (select 1 from unions where epoux_id = t.id and rang = b.ordre);

update people p set union_id = u.id
from unions u
where u.epoux_id = (select id from people where nom = 'Tamendjong' and generation = 1)
  and u.rang = 1
  and p.nom = 'Mentou' and p.prenoms = 'Hélène'
  and p.union_id is null;
