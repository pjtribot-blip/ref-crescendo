-- ============================================================
-- Migration : 2026-11-29 · fiches_lot3
-- ============================================================
-- Crée les fiches des 30 compositeurs les plus cités qui n'en avaient pas,
-- y rattache leurs albums (mêmes règles que les lots 1 et 2) et remplit
-- leurs œuvres majeures. Rejouable sans effet.
-- ============================================================

begin;

insert into compositeurs (id, name, born, died, nationality, period, familiarity, description) values
  ('john-ireland', 'John Ireland', 1879, 1962, 'Britannique', 'Post-romantique', 'connu',
   'Organiste et pédagogue londonien, maître de Britten, Ireland a laissé des pages pour piano, des mélodies et une musique de chambre d’un lyrisme pastoral teinté de mystère.'),
  ('giovanni-battista-fontana', 'Giovanni Battista Fontana', 1589, 1630, 'Italienne', 'Baroque', 'connu',
   'Violoniste de Brescia mort de la peste, Fontana compte parmi les pionniers de la sonate pour violon ; ses dix-huit sonates ont été publiées à titre posthume en 1641.'),
  ('andrea-gabrieli', 'Andrea Gabrieli', 1533, 1585, 'Italienne', 'Renaissance', 'connu',
   'Organiste de Saint-Marc de Venise et oncle de Giovanni Gabrieli, Andrea a forgé le style polychoral vénitien dans ses madrigaux, motets et pièces d’orgue.'),
  ('krzysztof-meyer', 'Krzysztof Meyer', 1943, null, 'Polonaise', 'Contemporaine', 'connu',
   'Élève de Penderecki et de Nadia Boulanger, Meyer a composé un vaste catalogue de symphonies et de quatuors à cordes, et achevé l’opéra Les Joueurs de Chostakovitch.'),
  ('salomone-rossi', 'Salomone Rossi', 1570, 1630, 'Italienne', 'Baroque', 'connu',
   'Violoniste juif à la cour des Gonzague à Mantoue, contemporain de Monteverdi, Rossi a contribué à l’essor de la sonate en trio et composé les Cantiques de Salomon en hébreu.'),
  ('luca-marenzio', 'Luca Marenzio', 1553, 1599, 'Italienne', 'Renaissance', 'connu',
   'Considéré de son vivant comme le plus grand madrigaliste italien, Marenzio a publié plus de quatre cents madrigaux d’une expressivité et d’un figuralisme saisissants.'),
  ('michel-lambert', 'Michel Lambert', 1610, 1696, 'Française', 'Baroque', 'connu',
   'Maître de la musique de la chambre de Louis XIV et beau-père de Lully, Lambert a porté à son sommet l’air de cour et ses doubles ornés.'),
  ('fritz-kreisler', 'Fritz Kreisler', 1875, 1962, 'Autrichienne', 'Post-romantique', 'connu',
   'Violoniste viennois parmi les plus admirés du XXe siècle, Kreisler a composé des miniatures célèbres, dont certaines publiées un temps sous le nom de maîtres anciens.'),
  ('louis-marchand', 'Louis Marchand', 1669, 1732, 'Française', 'Baroque', 'connu',
   'Organiste du roi et virtuose redouté, Marchand est resté célèbre pour son duel manqué avec Bach à Dresde ; il a laissé des pièces d’orgue et de clavecin.'),
  ('reinhold-gliere', 'Reinhold Glière', 1875, 1956, 'Russe', 'Post-romantique', 'connu',
   'Pédagogue de Prokofiev et de Khatchatourian, Glière a écrit une musique romantique et colorée, dont la symphonie Ilia Mouromets et le ballet Le Pavot rouge.'),
  ('tobias-hume', 'Tobias Hume', 1569, 1645, 'Écossaise', 'Renaissance', 'connu',
   'Soldat de fortune et violiste, Hume a défendu la viole de gambe jouée « à la manière de la lyre » dans des recueils pleins de fantaisie et d’humour.'),
  ('tarquinio-merula', 'Tarquinio Merula', 1595, 1665, 'Italienne', 'Baroque', 'connu',
   'Organiste à Crémone et Bergame, Merula a écrit motets, madrigaux et canzones instrumentales, dont la célèbre berceuse sur basse obstinée Hor ch’è tempo di dormire.'),
  ('lennox-berkeley', 'Lennox Berkeley', 1903, 1989, 'Britannique', 'Moderne', 'connu',
   'Élève de Nadia Boulanger et ami de Britten, Berkeley a cultivé une écriture claire et élégante, marquée par la culture française.'),
  ('sebastian-knupfer', 'Sebastian Knüpfer', 1633, 1676, 'Allemande', 'Baroque', 'connu',
   'Cantor de Saint-Thomas de Leipzig avant Schelle et Kuhnau, Knüpfer a laissé des concerts spirituels et des cantates d’une grande richesse polyphonique.'),
  ('federico-mompou', 'Federico Mompou', 1893, 1987, 'Espagnole', 'Moderne', 'connu',
   'Compositeur catalan de l’intime, Mompou a cultivé au piano une poésie du dépouillement et du silence, de la Música callada aux Cançons i danses.'),
  ('christoph-graupner', 'Christoph Graupner', 1683, 1760, 'Allemande', 'Baroque', 'connu',
   'Maître de chapelle à Darmstadt, préféré à Bach pour le poste de cantor de Leipzig, Graupner a laissé plus de mille quatre cents cantates et une centaine de symphonies.'),
  ('henri-tomasi', 'Henri Tomasi', 1901, 1971, 'Française', 'Moderne', 'connu',
   'Chef d’orchestre et compositeur marseillais aux racines corses, Tomasi a écrit des concertos pour presque tous les instruments, dont celui pour trompette, pilier du répertoire.'),
  ('peter-philips', 'Peter Philips', 1560, 1628, 'Anglaise', 'Renaissance', 'connu',
   'Catholique exilé, Philips fit carrière à Bruxelles et Anvers à la cour des archiducs ; il a composé madrigaux, motets et pièces pour virginal.'),
  ('georg-bohm', 'Georg Böhm', 1661, 1733, 'Allemande', 'Baroque', 'connu',
   'Organiste de Saint-Jean de Lunebourg, Böhm a influencé le jeune Bach par ses partitas sur choral et ses suites pour clavecin.'),
  ('aram-khachaturian', 'Aram Khatchatourian', 1903, 1978, 'Arménienne', 'Moderne', 'connu',
   'Grande figure de la musique soviétique, Khatchatourian a nourri son orchestre éclatant des couleurs du folklore arménien, du ballet Gayaneh à Spartacus.'),
  ('selim-palmgren', 'Selim Palmgren', 1878, 1951, 'Finlandaise', 'Post-romantique', 'connu',
   'Pianiste et compositeur surnommé le « Chopin du Nord », Palmgren a laissé cinq concertos pour piano et de nombreuses pièces pour clavier.'),
  ('paul-wranitzky', 'Paul Wranitzky', 1756, 1808, 'Tchèque', 'Classique', 'connu',
   'Né en Moravie, chef d’orchestre à Vienne apprécié de Haydn et de Beethoven, Wranitzky a écrit une cinquantaine de symphonies et l’opéra féerique Oberon.'),
  ('johann-friedrich-fasch', 'Johann Friedrich Fasch', 1688, 1758, 'Allemande', 'Baroque', 'connu',
   'Maître de chapelle à Zerbst, admiré de Bach et ami de Telemann, Fasch a fait le lien entre baroque et style galant dans ses ouvertures et concertos.'),
  ('johann-schelle', 'Johann Schelle', 1648, 1701, 'Allemande', 'Baroque', 'connu',
   'Cantor de Saint-Thomas de Leipzig, Schelle a développé la cantate d’église en langue allemande, l’une des sources du style de ses successeurs.'),
  ('giaches-de-wert', 'Giaches de Wert', 1535, 1596, 'Franco-flamande', 'Renaissance', 'connu',
   'Né en Flandre et actif à Mantoue auprès des Gonzague, Wert a renouvelé le madrigal par son expressivité dramatique, ouvrant la voie à Monteverdi.'),
  ('luigi-rossi', 'Luigi Rossi', 1597, 1653, 'Italienne', 'Baroque', 'connu',
   'Maître de la cantate romaine, Rossi fut invité à Paris par Mazarin, où son Orfeo fut l’un des premiers opéras italiens donnés en France.'),
  ('eric-coates', 'Eric Coates', 1886, 1957, 'Britannique', 'Post-romantique', 'connu',
   'Altiste devenu maître de la musique légère anglaise, Coates a signé des marches et suites mémorables, de Knightsbridge aux Dam Busters.'),
  ('robert-de-visee', 'Robert de Visée', 1655, 1732, 'Française', 'Baroque', 'connu',
   'Guitariste, luthiste et théorbiste de Louis XIV, qui jouait souvent au coucher du roi, de Visée a publié des livres de pièces pour guitare et théorbe.'),
  ('johann-christoph-bach', 'Johann Christoph Bach', 1642, 1703, 'Allemande', 'Baroque', 'connu',
   'Organiste à Eisenach et cousin du père de Johann Sebastian, Johann Christoph fut le plus illustre des ancêtres de Bach, auteur de motets et de lamentos d’une grande intensité.'),
  ('john-bull', 'John Bull', 1562, 1628, 'Anglaise', 'Renaissance', 'connu',
   'Virtuose du clavier et organiste de la Chapelle royale, Bull s’exila à Anvers ; il est l’un des grands maîtres de l’école anglaise du virginal.')
on conflict (id) do nothing;

update albums a
set composers = n.composers
from (
  with noms as (
    select distinct u.nom from albums, unnest(composers) as u(nom) where u.nom is not null
  ),
  orphelins as (
    select n.nom, regexp_replace(translate(lower(btrim(replace(n.nom, chr(160), ' '))),
        'àáâãäåāăąçćčďèéêëēęěìíîïīñńňòóôõöøōőřśšşťùúûüūůűýÿźżžł',
        'aaaaaaaaacccdeeeeeeeiiiiinnnoooooooorssstuuuuuuuyyzzzl'), '\s+', ' ', 'g') as plie
    from noms n
    where not exists (select 1 from compositeurs c where c.name = n.nom)
  ),
  referentiel as (
    select c.id, c.name, regexp_replace(translate(lower(btrim(replace(c.name, chr(160), ' '))),
        'àáâãäåāăąçćčďèéêëēęěìíîïīñńňòóôõöøōőřśšşťùúûüūůűýÿźżžł',
        'aaaaaaaaacccdeeeeeeeiiiiinnnoooooooorssstuuuuuuuyyzzzl'), '\s+', ' ', 'g') as plie
    from compositeurs c
  ),
  candidats as (
    select o.nom, o.plie, min(r.name) as cible, min(r.id) as cible_id, count(distinct r.name) as nb
    from orphelins o
    join referentiel r
      on r.plie = o.plie
      or r.plie like '% ' || o.plie
      or (length(o.plie) >= 6 and r.plie like '_' || o.plie)
    group by o.nom, o.plie
  ),
  k as (
    select nom as variante, cible from candidats
    where nb = 1
      and cible_id in ('john-ireland', 'giovanni-battista-fontana', 'andrea-gabrieli', 'krzysztof-meyer', 'salomone-rossi',
        'luca-marenzio', 'michel-lambert', 'fritz-kreisler', 'louis-marchand', 'reinhold-gliere',
        'tobias-hume', 'tarquinio-merula', 'lennox-berkeley', 'sebastian-knupfer', 'federico-mompou',
        'christoph-graupner', 'henri-tomasi', 'peter-philips', 'georg-bohm', 'aram-khachaturian',
        'selim-palmgren', 'paul-wranitzky', 'johann-friedrich-fasch', 'johann-schelle', 'giaches-de-wert',
        'luigi-rossi', 'eric-coates', 'robert-de-visee', 'johann-christoph-bach', 'john-bull')
    union
    select o.nom, m.cible
    from orphelins o
    join (values ('aram khachaturian', 'Aram Khatchatourian'), ('aram khatchaturian', 'Aram Khatchatourian'),
                 ('reinhold gliere', 'Reinhold Glière'), ('reinhold gliere', 'Reinhold Glière'))
         as m(plie, cible) on m.plie = o.plie
  )
  select a2.id,
    array(
      select x.nom from (
        select coalesce(k.cible, u.nom) as nom, min(u.ord) as ord
        from unnest(a2.composers) with ordinality as u(nom, ord)
        left join k on k.variante = u.nom
        group by coalesce(k.cible, u.nom)
      ) x
      order by x.ord
    ) as composers
  from albums a2
  where a2.composers && (select array_agg(variante) from k)
) n
where a.id = n.id;

do $$
declare
  t text;
  oeuvres text := $v$ values
    ('john-ireland', '["Concerto pour piano en mi bémol majeur", "Sarnia", "A London Overture"]'),
    ('giovanni-battista-fontana', '["Sonate a 1, 2, 3 per il violino", "Sonata seconda", "Sonata terza"]'),
    ('andrea-gabrieli', '["Psalmi Davidici", "Concerti (1587)", "Ricercari pour orgue"]'),
    ('krzysztof-meyer', '["Quatuors à cordes", "Symphonies", "Les Joueurs (achèvement de l’opéra de Chostakovitch)"]'),
    ('salomone-rossi', '["Hashirim asher lish’lomo (Cantiques de Salomon)", "Sinfonie e gagliarde", "Madrigaux"]'),
    ('luca-marenzio', '["Madrigaux à cinq voix", "Madrigaux à six voix", "Villanelle"]'),
    ('michel-lambert', '["Airs de cour", "Airs à une, deux, trois et quatre parties", "Leçons de Ténèbres"]'),
    ('fritz-kreisler', '["Liebesleid", "Liebesfreud", "Caprice viennois"]'),
    ('louis-marchand', '["Pièces d’orgue", "Pièces de clavecin", "Grand Dialogue en ut"]'),
    ('reinhold-gliere', '["Symphonie n° 3 « Ilia Mouromets »", "Le Pavot rouge", "Concerto pour soprano colorature"]'),
    ('tobias-hume', '["The First Part of Ayres (Musicall Humors)", "Captaine Humes Poeticall Musicke", "A Souldiers Resolution"]'),
    ('tarquinio-merula', '["Hor ch’è tempo di dormire", "Canzoni overo sonate concertate", "Curtio precipitato"]'),
    ('lennox-berkeley', '["Serenade pour cordes", "Stabat Mater", "Quatre poèmes de sainte Thérèse d’Avila"]'),
    ('sebastian-knupfer', '["Concerts spirituels", "Cantates sacrées", "Lustige Madrigalien und Canzonetten"]'),
    ('federico-mompou', '["Música callada", "Cançons i danses", "Cants màgics"]'),
    ('christoph-graupner', '["Cantates sacrées", "Concertos et ouvertures", "Partitas pour clavecin"]'),
    ('henri-tomasi', '["Concerto pour trompette", "Fanfares liturgiques", "Don Juan de Mañara"]'),
    ('peter-philips', '["Cantiones sacrae", "Pièces du Fitzwilliam Virginal Book", "Pavane et Galliarde Dolorosa"]'),
    ('georg-bohm', '["Partitas sur choral", "Suites pour clavecin", "Préludes et fugues pour orgue"]'),
    ('aram-khachaturian', '["Spartacus", "Gayaneh", "Concerto pour violon"]'),
    ('selim-palmgren', '["Concerto pour piano n° 2 « Le Fleuve »", "Mai-yö (Nuit de mai)", "24 Préludes op. 17"]'),
    ('paul-wranitzky', '["Oberon, roi des elfes", "Grande Symphonie caractéristique pour la paix avec la République française", "Quatuors à cordes"]'),
    ('johann-friedrich-fasch', '["Ouvertures-suites", "Concertos", "Passion « Mein Gott, mein Gott »"]'),
    ('johann-schelle', '["Cantates sacrées", "Actus musicus de nativitate Domini", "Ach mein herzliebes Jesulein"]'),
    ('giaches-de-wert', '["Madrigaux à cinq voix", "Motets", "Giunto alla tomba"]'),
    ('luigi-rossi', '["L’Orfeo", "Il palazzo incantato", "Cantates"]'),
    ('eric-coates', '["The Dam Busters March", "London Suite", "By the Sleepy Lagoon"]'),
    ('robert-de-visee', '["Livre de guitare dédié au roi", "Pièces de théorbe et de luth", "Chaconne en ré mineur"]'),
    ('johann-christoph-bach', '["Lamento « Ach, dass ich Wassers gnug hätte »", "Motets", "Meine Freundin, du bist schön"]'),
    ('john-bull', '["Pièces du Fitzwilliam Virginal Book", "Walsingham", "In Nomine"]')
  $v$;
begin
  select udt_name into t from information_schema.columns
  where table_schema = 'public' and table_name = 'compositeurs' and column_name = 'key_works';
  if t = '_text' then
    execute format(
      'update compositeurs c set key_works = array(select jsonb_array_elements_text(v.w::jsonb))
       from (%s) as v(id, w)
       where c.id = v.id and (c.key_works is null or cardinality(c.key_works) = 0)', oeuvres);
  elsif t in ('jsonb', 'json') then
    execute format(
      'update compositeurs c set key_works = v.w::%s
       from (%s) as v(id, w)
       where c.id = v.id and (c.key_works is null or jsonb_array_length(c.key_works::jsonb) = 0)', t, oeuvres);
  else
    raise notice 'Colonne key_works absente ou de type inattendu (%) : œuvres non remplies.', t;
  end if;
end $$;

-- Vérification : 30 lignes, avec le nombre d'albums rattachés à chaque fiche
select c.name as compositeur, count(a.id) as albums
from compositeurs c
left join albums a on c.name = any(a.composers)
where c.id in ('john-ireland', 'giovanni-battista-fontana', 'andrea-gabrieli', 'krzysztof-meyer', 'salomone-rossi',
        'luca-marenzio', 'michel-lambert', 'fritz-kreisler', 'louis-marchand', 'reinhold-gliere',
        'tobias-hume', 'tarquinio-merula', 'lennox-berkeley', 'sebastian-knupfer', 'federico-mompou',
        'christoph-graupner', 'henri-tomasi', 'peter-philips', 'georg-bohm', 'aram-khachaturian',
        'selim-palmgren', 'paul-wranitzky', 'johann-friedrich-fasch', 'johann-schelle', 'giaches-de-wert',
        'luigi-rossi', 'eric-coates', 'robert-de-visee', 'johann-christoph-bach', 'john-bull')
group by c.name
order by albums desc;

commit;
