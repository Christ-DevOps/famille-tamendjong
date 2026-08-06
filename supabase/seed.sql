-- =====================================================================
-- AMORÇAGE DE L'ARBRE — structure confirmée
-- À exécuter APRÈS schema.sql, et AVANT d'ouvrir le formulaire.
-- Sans ces personnes, la liste « Qui est votre père / votre mère ? » est
-- vide au premier enregistrement et personne ne peut se rattacher.
-- =====================================================================
--
-- STRUCTURE RETENUE
--   Papa Tamendjong                      génération 0   (l'ancêtre)
--     └─ Tamendjong                      génération 1   (fils unique)
--          ×  Djanjio Fride              PREMIÈRE ÉPOUSE — pas de génération,
--                                        elle entre par alliance
--          └─ Mentou Hélène              génération 2   (grand-mère de l'admin)
--               └─ [mère de l'admin]     génération 3   (3e de 6 enfants)
--                    └─ [admin]          génération 4
--
-- Contrôle de cohérence : depuis Tamendjong, l'admin est bien
-- arrière-petit-fils (Mentou Hélène -> mère -> admin).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Les 4 lignées = les 4 épouses de Tamendjong, dans l'ordre des mariages.
-- Remplace « Épouse 2/3/4 » dès que les aînés te donnent les noms :
--   update branches set label = 'Lignée <Nom>' where ordre = 2;
-- ---------------------------------------------------------------------
insert into branches (label, ordre, note) values
  ('Lignée Djanjio Fride', 1, 'Première épouse de Tamendjong — arrière-grand-mère de l''admin'),
  ('Lignée 2e épouse',     2, 'Nom à confirmer auprès des aînés'),
  ('Lignée 3e épouse',     3, 'Nom à confirmer auprès des aînés'),
  ('Lignée 4e épouse',     4, 'Nom à confirmer auprès des aînés')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Génération 0 — l'ancêtre fondateur
-- ---------------------------------------------------------------------
insert into people (nom, sexe, generation, is_root, is_seed, vivant, statut)
values ('Papa Tamendjong', 'M', 0, true, true, false, 'valide')
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Génération 1 — le fils unique
-- ---------------------------------------------------------------------
insert into people (nom, sexe, generation, pere_id, is_seed, vivant, statut, conjoints)
select 'Tamendjong', 'M', 1, p.id, true, false, 'valide',
       'Djanjio Fride (1re), + 3 autres épouses'
from people p where p.is_root = true
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Première épouse — generation = null, volontairement.
-- Elle est arrière-grand-mère par alliance, pas par le sang : lui donner
-- un numéro de génération décalerait toute sa descendance d'un cran.
-- ---------------------------------------------------------------------
insert into people (nom, prenoms, sexe, generation, branch_id, is_seed, vivant, statut, conjoints)
select 'Djanjio', 'Fride', 'F', null, b.id, true, false, 'valide', 'Tamendjong'
from branches b where b.ordre = 1
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Génération 2 — grand-mère de l'admin, fille de Tamendjong et Djanjio Fride.
-- Sa génération vient du PÈRE (Tamendjong, gén. 1), pas de la mère.
-- Ses frères et soeurs s'enregistreront eux-mêmes en désignant le même
-- couple de parents : ils apparaîtront automatiquement en génération 2.
-- ---------------------------------------------------------------------
insert into people (nom, prenoms, sexe, generation, pere_id, mere_id, branch_id, is_seed, statut)
select 'Mentou', 'Hélène', 'F', 2,
       (select id from people where nom = 'Tamendjong' and generation = 1),
       (select id from people where nom = 'Djanjio' and prenoms = 'Fride'),
       b.id, true, 'valide'
from branches b where b.ordre = 1
on conflict do nothing;

-- ---------------------------------------------------------------------
-- Contrôle : le sommet de l'arbre doit ressembler à ceci
--   0     Papa Tamendjong
--   1     Tamendjong
--   2     Mentou Hélène
--   null  Djanjio Fride       <- normal, elle entre par alliance
-- ---------------------------------------------------------------------
select generation, nom, prenoms, sexe, statut
from people
order by generation nulls last, nom;
