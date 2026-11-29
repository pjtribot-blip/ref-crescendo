-- ============================================================
-- Migration : 2026-11-29 · fiches_lot5
-- ============================================================
-- Crée les fiches de 35 compositeurs cités dans trois critiques qui n'en
-- avaient pas, y rattache leurs albums (mêmes règles que les lots précédents),
-- regroupe deux variantes sur des fiches existantes (Froberger, Lassus),
-- remplit les œuvres majeures et corrige la naissance de Stradella (1643).
-- Laissés de côté (dates trop incertaines) : Storace, Castello, Caron.
-- Rejouable sans effet.
-- ============================================================

begin;

update compositeurs set born = 1643 where id = 'alessandro-stradella';

insert into compositeurs (id, name, born, died, nationality, period, familiarity, description) values
  ('giovanni-girolamo-kapsberger', 'Giovanni Girolamo Kapsberger', 1580, 1651, 'Italienne', 'Baroque', 'connu',
   'Né à Venise d’un père allemand, virtuose du théorbe installé à Rome, Kapsberger a publié des recueils pour théorbe d’une audace harmonique saisissante.'),
  ('giovanni-valentini', 'Giovanni Valentini', 1582, 1649, 'Italienne', 'Baroque', 'connu',
   'Organiste puis maître de chapelle de l’empereur Ferdinand II à Vienne, Valentini a introduit à la cour impériale le style concertant vénitien.'),
  ('giuseppe-martucci', 'Giuseppe Martucci', 1856, 1909, 'Italienne', 'Romantique', 'connu',
   'Pianiste et chef qui a fait connaître Wagner en Italie, Martucci a été l’un des rares Italiens de son temps à se consacrer à la symphonie et à la musique de chambre.'),
  ('giuseppe-porsile', 'Giuseppe Porsile', 1680, 1750, 'Italienne', 'Baroque', 'connu',
   'Formé à Naples, Porsile a fait carrière à la cour de Vienne comme compositeur d’oratorios, de sérénades et de cantates.'),
  ('giuseppe-sammartini', 'Giuseppe Sammartini', 1695, 1750, 'Italienne', 'Baroque', 'connu',
   'Hautboïste milanais installé à Londres, frère aîné de Giovanni Battista, Sammartini a laissé concertos et sonates d’une grande élégance.'),
  ('hanns-eisler', 'Hanns Eisler', 1898, 1962, 'Autrichienne', 'Moderne', 'connu',
   'Élève de Schoenberg et complice de Brecht, Eisler a mis la modernité musicale au service de l’engagement politique, de l’exil hollywoodien à l’hymne de la RDA.'),
  ('hans-winterberg', 'Hans Winterberg', 1901, 1991, 'Tchèque', 'Moderne', 'connu',
   'Compositeur pragois rescapé de Theresienstadt puis installé en Bavière, Winterberg a vu son œuvre longtemps oubliée redécouverte depuis les années 2010.'),
  ('heinrich-isaac', 'Heinrich Isaac', 1450, 1517, 'Franco-flamande', 'Renaissance', 'connu',
   'Musicien des Médicis à Florence puis de l’empereur Maximilien Ier, Isaac a laissé messes, motets et le célèbre lied Innsbruck, ich muss dich lassen.'),
  ('herbert-howells', 'Herbert Howells', 1892, 1983, 'Britannique', 'Moderne', 'connu',
   'Organiste et pédagogue, Howells est l’un des grands maîtres de la musique chorale anglicane du XXe siècle.'),
  ('ignacy-jan-paderewski', 'Ignacy Jan Paderewski', 1860, 1941, 'Polonaise', 'Romantique', 'connu',
   'Pianiste adulé dans le monde entier puis président du Conseil de la Pologne renaissante, Paderewski a aussi composé un concerto, un opéra et des pièces pour piano.'),
  ('johann-gottfried-walther', 'Johann Gottfried Walther', 1684, 1748, 'Allemande', 'Baroque', 'connu',
   'Organiste à Weimar et cousin de Bach, Walther est l’auteur du premier grand dictionnaire musical allemand et de nombreux préludes de chorals.'),
  ('johann-heinrich-schmelzer', 'Johann Heinrich Schmelzer', 1620, 1680, 'Autrichienne', 'Baroque', 'connu',
   'Violoniste virtuose et premier maître de chapelle autrichien de la cour de Vienne, Schmelzer a été l’un des pères de l’école de violon germanique.'),
  ('johann-michael-bach', 'Johann Michael Bach', 1648, 1694, 'Allemande', 'Baroque', 'connu',
   'Organiste à Gehren et père de Maria Barbara, première épouse de Jean-Sébastien, Johann Michael Bach a laissé motets et préludes de chorals.'),
  ('johann-strauss-ii', 'Johann Strauss II', 1825, 1899, 'Autrichienne', 'Romantique', 'connu',
   'Surnommé le roi de la valse, Johann Strauss fils a porté la musique de danse viennoise à son sommet et donné à l’opérette La Chauve-Souris.'),
  ('josef-labor', 'Josef Labor', 1842, 1924, 'Autrichienne', 'Romantique', 'connu',
   'Organiste et pianiste aveugle né en Bohême, proche de la famille Wittgenstein, Labor a écrit pour Paul Wittgenstein des œuvres pour la main gauche.'),
  ('joseph-lauber', 'Joseph Lauber', 1864, 1952, 'Suisse', 'Post-romantique', 'connu',
   'Chef et pédagogue actif à Zurich et Genève, Lauber a laissé une œuvre abondante, notamment pour la flûte et la voix.'),
  ('jozef-wieniawski', 'Józef Wieniawski', 1837, 1912, 'Polonaise', 'Romantique', 'connu',
   'Pianiste élève de Liszt, frère cadet du violoniste Henryk, Józef Wieniawski a enseigné à Bruxelles, où il a fini sa vie.'),
  ('karol-kurpinski', 'Karol Kurpiński', 1785, 1857, 'Polonaise', 'Romantique', 'connu',
   'Chef de l’Opéra de Varsovie, Kurpiński a été l’une des figures fondatrices de l’opéra national polonais avant Moniuszko.'),
  ('leon-boellmann', 'Léon Boëllmann', 1862, 1897, 'Française', 'Romantique', 'connu',
   'Organiste à Saint-Vincent-de-Paul à Paris, mort à trente-cinq ans, Boëllmann est resté célèbre pour sa Suite gothique.'),
  ('leopold-godowsky', 'Leopold Godowsky', 1870, 1938, 'Américaine', 'Post-romantique', 'connu',
   'Pianiste né en Lituanie et naturalisé américain, Godowsky a repoussé les limites de la technique avec ses paraphrases des Études de Chopin.'),
  ('lepo-sumera', 'Lepo Sumera', 1950, 2000, 'Estonienne', 'Contemporaine', 'connu',
   'Compositeur estonien et ministre de la Culture après l’indépendance, Sumera a laissé six symphonies d’un souffle puissant.'),
  ('loyset-compere', 'Loyset Compère', 1445, 1518, 'Franco-flamande', 'Renaissance', 'connu',
   'Contemporain de Josquin, actif à Milan chez les Sforza puis à la cour de France, Compère a excellé dans le motet et la chanson.'),
  ('luzzasco-luzzaschi', 'Luzzasco Luzzaschi', 1545, 1607, 'Italienne', 'Renaissance', 'connu',
   'Organiste de la cour d’Este à Ferrare et maître de Frescobaldi, Luzzaschi a écrit pour le célèbre Concerto delle donne.'),
  ('mario-castelnuovo-tedesco', 'Mario Castelnuovo-Tedesco', 1895, 1968, 'Italienne', 'Moderne', 'connu',
   'Florentin exilé à Hollywood par les lois raciales, Castelnuovo-Tedesco a enrichi le répertoire de la guitare et écrit de nombreuses musiques de films.'),
  ('matthew-locke', 'Matthew Locke', 1621, 1677, 'Anglaise', 'Baroque', 'connu',
   'Compositeur de Charles II, Locke a brillé dans la musique pour consort de violes et la musique de scène, préparant la voie à Purcell.'),
  ('matthias-weckmann', 'Matthias Weckmann', 1616, 1674, 'Allemande', 'Baroque', 'connu',
   'Élève de Schütz, organiste à Hambourg, Weckmann a laissé œuvres pour orgue, sonates et concerts spirituels d’une grande intensité.'),
  ('maurizio-cazzati', 'Maurizio Cazzati', 1616, 1678, 'Italienne', 'Baroque', 'connu',
   'Maître de chapelle à San Petronio de Bologne, Cazzati a fondé l’école bolonaise de la sonate, notamment pour trompette.'),
  ('michel-corrette', 'Michel Corrette', 1707, 1795, 'Française', 'Baroque', 'connu',
   'Organiste et pédagogue parisien prolifique, Corrette a écrit des concertos comiques et de nombreuses méthodes instrumentales.'),
  ('moritz-moszkowski', 'Moritz Moszkowski', 1854, 1925, 'Polonaise', 'Romantique', 'connu',
   'Pianiste né à Breslau et installé à Paris, Moszkowski a connu une immense popularité avec ses Danses espagnoles et ses pièces brillantes.'),
  ('pawel-lukaszewski', 'Paweł Łukaszewski', 1968, null, 'Polonaise', 'Contemporaine', 'connu',
   'Compositeur et chef de chœur polonais, Łukaszewski est l’une des voix majeures de la musique sacrée contemporaine en Pologne.'),
  ('percy-grainger', 'Percy Grainger', 1882, 1961, 'Australienne', 'Moderne', 'connu',
   'Pianiste australien établi aux États-Unis, Grainger a collecté des chants populaires anglais et composé des pièces aussi originales que Lincolnshire Posy.'),
  ('pierre-wissmer', 'Pierre Wissmer', 1915, 1992, 'Suisse', 'Moderne', 'connu',
   'Genevois installé en France, Wissmer a écrit symphonies, concertos et musique de chambre dans un style néoclassique raffiné.'),
  ('samuel-coleridge-taylor', 'Samuel Coleridge-Taylor', 1875, 1912, 'Britannique', 'Post-romantique', 'connu',
   'Élève de Stanford, Coleridge-Taylor a connu un succès immense avec sa trilogie Hiawatha et a été un pionnier pour les musiciens noirs.'),
  ('arthur-sullivan', 'Arthur Sullivan', 1842, 1900, 'Britannique', 'Romantique', 'connu',
   'Associé au librettiste W. S. Gilbert, Sullivan a créé les opéras-comiques qui font encore la gloire du théâtre lyrique anglais.'),
  ('charles-villiers-stanford', 'Charles Villiers Stanford', 1852, 1924, 'Irlandaise', 'Post-romantique', 'connu',
   'Professeur de Vaughan Williams, Holst et Howells, Stanford a renouvelé la musique chorale anglicane et écrit sept symphonies.')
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
      and cible_id in ('giovanni-girolamo-kapsberger', 'giovanni-valentini', 'giuseppe-martucci', 'giuseppe-porsile',
        'giuseppe-sammartini', 'hanns-eisler', 'hans-winterberg', 'heinrich-isaac', 'herbert-howells',
        'ignacy-jan-paderewski', 'johann-gottfried-walther', 'johann-heinrich-schmelzer', 'johann-michael-bach',
        'johann-strauss-ii', 'josef-labor', 'joseph-lauber', 'jozef-wieniawski', 'karol-kurpinski', 'leon-boellmann',
        'leopold-godowsky', 'lepo-sumera', 'loyset-compere', 'luzzasco-luzzaschi', 'mario-castelnuovo-tedesco',
        'matthew-locke', 'matthias-weckmann', 'maurizio-cazzati', 'michel-corrette', 'moritz-moszkowski',
        'pawel-lukaszewski', 'percy-grainger', 'pierre-wissmer', 'samuel-coleridge-taylor', 'arthur-sullivan',
        'charles-villiers-stanford')
    union
    select o.nom, m.cible
    from orphelins o
    join (values ('johann jacob froberger', 'Johann Jakob Froberger'),
                 ('roland de lassus', 'Orlando di Lasso'),
                 ('sir arthur sullivan', 'Arthur Sullivan'),
                 ('sir charles villiers stanford', 'Charles Villiers Stanford'))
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
    ('giovanni-girolamo-kapsberger', '["Libro primo d’intavolatura di chitarone", "Libro quarto d’intavolatura di chitarone", "Apotheosis sive consecratio SS. Ignatii et Francisci Xaverii"]'),
    ('giovanni-valentini', '["Sonata enharmonica", "Musiche concertate", "Messa, Magnificat et Jubilate Deo à sept chœurs"]'),
    ('giuseppe-martucci', '["Symphonie n° 1", "Concerto pour piano n° 2", "La canzone dei ricordi"]'),
    ('giuseppe-porsile', '["Oratorios", "Sérénades pour la cour de Vienne", "Cantates"]'),
    ('giuseppe-sammartini', '["Concerto pour flûte à bec en fa majeur", "Concerti grossi", "Sonates en trio"]'),
    ('hanns-eisler', '["Deutsche Sinfonie", "Hollywooder Liederbuch", "Auferstanden aus Ruinen"]'),
    ('hans-winterberg', '["Symphonies", "Concertos pour piano", "Sonates pour piano"]'),
    ('heinrich-isaac', '["Choralis Constantinus", "Innsbruck, ich muss dich lassen", "Missa Virgo prudentissima"]'),
    ('herbert-howells', '["Hymnus Paradisi", "Requiem", "Lambert’s Clavichord"]'),
    ('ignacy-jan-paderewski', '["Concerto pour piano en la mineur", "Menuet en sol op. 14 n° 1", "Manru"]'),
    ('johann-gottfried-walther', '["Musicalisches Lexicon", "Préludes de chorals pour orgue", "Concertos pour orgue d’après des maîtres italiens"]'),
    ('johann-heinrich-schmelzer', '["Sonatae unarum fidium", "Sacro-profanus concentus musicus", "Ballets pour la cour de Vienne"]'),
    ('johann-michael-bach', '["Motets", "Cantates", "Préludes de chorals pour orgue"]'),
    ('johann-strauss-ii', '["Le Beau Danube bleu", "Die Fledermaus", "Der Zigeunerbaron"]'),
    ('josef-labor', '["Œuvres pour la main gauche pour Paul Wittgenstein", "Quintette avec piano", "Œuvres pour orgue"]'),
    ('joseph-lauber', '["Œuvres pour flûte", "Symphonies", "Mélodies"]'),
    ('jozef-wieniawski', '["Concerto pour piano en sol mineur", "Sonate pour violoncelle et piano", "Études de concert"]'),
    ('karol-kurpinski', '["Zamek na Czorsztynie", "Concerto pour clarinette", "Polonaises"]'),
    ('leon-boellmann', '["Suite gothique", "Variations symphoniques pour violoncelle et orchestre", "Heures mystiques"]'),
    ('leopold-godowsky', '["Études sur les Études de Chopin", "Passacaille", "Java Suite"]'),
    ('lepo-sumera', '["Symphonies", "In memoriam", "Concerto pour violoncelle"]'),
    ('loyset-compere', '["Omnium bonorum plena", "Motets", "Chansons"]'),
    ('luzzasco-luzzaschi', '["Madrigali per cantare e sonare a uno, due e tre soprani", "Madrigaux à cinq voix", "Œuvres pour orgue"]'),
    ('mario-castelnuovo-tedesco', '["Concerto pour guitare n° 1", "Platero y yo", "Quintette pour guitare et cordes"]'),
    ('matthew-locke', '["The Tempest", "Consort of Fower Parts", "Psyche"]'),
    ('matthias-weckmann', '["Wie liegt die Stadt so wüste", "Sonates pour cornets et violons", "Œuvres pour orgue"]'),
    ('maurizio-cazzati', '["Sonates pour trompette", "Messes et psaumes", "Varii e diversi capricci"]'),
    ('michel-corrette', '["Concertos comiques", "Les Délices de la solitude", "L’École d’Orphée"]'),
    ('moritz-moszkowski', '["Danses espagnoles", "Concerto pour piano en mi majeur", "Études op. 72"]'),
    ('pawel-lukaszewski', '["Via Crucis", "Symphonies", "Œuvres chorales sacrées"]'),
    ('percy-grainger', '["Lincolnshire Posy", "Country Gardens", "Molly on the Shore"]'),
    ('pierre-wissmer', '["Symphonies", "Concerto pour guitare", "Musique de chambre"]'),
    ('samuel-coleridge-taylor', '["Hiawatha’s Wedding Feast", "Ballade en la mineur", "Concerto pour violon"]'),
    ('arthur-sullivan', '["The Mikado", "H.M.S. Pinafore", "The Pirates of Penzance"]'),
    ('charles-villiers-stanford', '["Requiem", "Symphonie n° 3 « Irlandaise »", "Magnificat et Nunc dimittis en sol"]')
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

-- Vérification : 37 lignes (35 nouvelles fiches + Froberger et Lassus), avec leurs albums
select c.name as compositeur, count(a.id) as albums
from compositeurs c
left join albums a on c.name = any(a.composers)
where c.id in ('giovanni-girolamo-kapsberger', 'giovanni-valentini', 'giuseppe-martucci', 'giuseppe-porsile',
        'giuseppe-sammartini', 'hanns-eisler', 'hans-winterberg', 'heinrich-isaac', 'herbert-howells',
        'ignacy-jan-paderewski', 'johann-gottfried-walther', 'johann-heinrich-schmelzer', 'johann-michael-bach',
        'johann-strauss-ii', 'josef-labor', 'joseph-lauber', 'jozef-wieniawski', 'karol-kurpinski', 'leon-boellmann',
        'leopold-godowsky', 'lepo-sumera', 'loyset-compere', 'luzzasco-luzzaschi', 'mario-castelnuovo-tedesco',
        'matthew-locke', 'matthias-weckmann', 'maurizio-cazzati', 'michel-corrette', 'moritz-moszkowski',
        'pawel-lukaszewski', 'percy-grainger', 'pierre-wissmer', 'samuel-coleridge-taylor', 'arthur-sullivan',
        'charles-villiers-stanford', 'johann-jakob-froberger', 'orlando-di-lasso')
group by c.name
order by albums desc;

commit;
