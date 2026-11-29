-- ============================================================
-- Migration : 2026-11-29 · millesimes_2026
-- ============================================================
-- Marque les 16 Millésimes 2026 (https://millesimes.crescendo-magazine.be/)
-- sur les critiques correspondantes, retrouvées par l'adresse de la critique.
-- Rejouable sans effet.
-- ============================================================

begin;

with m(url, categorie, libelle) as (values
  ('les-modernites-de-william-grant-still', 'enregistrement_annee', 'Enregistrement de l''année 2026'),
  ('avec-ludovic-morlot-a-barcelone-une-plongee-dans-la-fascination-symphonique-de-raquel-garcia-tomas', 'prix_special', 'Prix Bernadette Beyne & Michelle Debra 2026'),
  ('elinor-frey-apporte-aux-concertos-pour-violoncelle-de-c-p-e-bach-dynamisme-et-subtile-densite', 'autre', 'Millésime 2026'),
  ('fort-de-ses-ensembles-maison-ricercar-publie-la-premiere-integrale-des-oeuvres-disponibles-des-ancetres-de-bach', 'autre', 'Millésime 2026'),
  ('lorgue-delsa-barraine-entre-contemplation-et-flamboyance', 'autre', 'Millésime 2026'),
  ('mel-bonis-la-consecration-orchestrale', 'autre', 'Millésime 2026'),
  ('premiere-gravure-mondiale-pour-mazeppa-lopera-testamentaire-de-clemence-de-grandval', 'autre', 'Millésime 2026'),
  ('a-dublin-ville-de-sa-creation-le-messie-repeint-al-fresco-par-peter-whelan', 'autre', 'Millésime 2026'),
  ('talivaldis-kenins-lexil-et-la-fugue', 'autre', 'Millésime 2026'),
  ('a-bolbec-william-whitehead-revele-loeuvre-dorgue-de-john-lugge', 'autre', 'Millésime 2026'),
  ('emilie-mayer-un-maillon-essentiel-de-la-musique-romantique-allemande', 'autre', 'Millésime 2026'),
  ('benoit-mernier-le-tranquille-chemin-de-lidentite', 'autre', 'Millésime 2026'),
  ('apres-ses-rayonnants-concertos-de-mozart-la-flute-danna-besson-recidive-avec-les-quatuors', 'autre', 'Millésime 2026'),
  ('le-sacre-et-daphnis-par-rafael-payare-un-millesime-majeur', 'autre', 'Millésime 2026'),
  ('ferveur-italienne', 'autre', 'Millésime 2026'),
  ('alice-ader-un-juste-hommage-discographique', 'autre', 'Millésime 2026')
)
update albums a
set millesime_annee = 2026, millesime_categorie = m.categorie, millesime_label = m.libelle
from m
where rtrim(a.critique_url, '/') = 'https://www.crescendo-magazine.be/' || m.url;

-- Vérification : 16 lignes attendues
select millesime_label, title from albums where millesime_annee = 2026 order by millesime_categorie desc, title;

commit;
