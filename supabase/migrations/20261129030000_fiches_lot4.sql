-- ============================================================
-- Migration : 2026-11-29 · fiches_lot4
-- ============================================================
-- Crée les fiches des 36 compositeurs les plus cités qui n'en avaient pas,
-- y rattache leurs albums (mêmes règles que les lots 1 et 2) et remplit
-- leurs œuvres majeures. Rejouable sans effet.
-- ============================================================

begin;

insert into compositeurs (id, name, born, died, nationality, period, familiarity, description) values
  ('andre-caplet', 'André Caplet', 1878, 1925, 'Française', 'Moderne', 'connu',
   'Chef d’orchestre ami et orchestrateur de Debussy, Caplet a laissé une œuvre raffinée et mystique, en particulier pour la voix et la harpe.'),
  ('arno-babadjanian', 'Arno Babadjanian', 1921, 1983, 'Arménienne', 'Moderne', 'connu',
   'Pianiste virtuose et compositeur arménien, Babadjanian a uni le lyrisme populaire de son pays à l’héritage de Rachmaninov et de Khatchatourian.'),
  ('biagio-marini', 'Biagio Marini', 1594, 1663, 'Italienne', 'Baroque', 'connu',
   'Violoniste à Saint-Marc de Venise sous Monteverdi, Marini a été l’un des inventeurs de la sonate pour violon et de ses effets expressifs.'),
  ('diego-ortiz', 'Diego Ortiz', 1510, 1570, 'Espagnole', 'Renaissance', 'connu',
   'Maître de chapelle du vice-roi de Naples, Ortiz a publié en 1553 le Trattado de glosas, premier grand traité d’ornementation pour la viole.'),
  ('feliks-nowowiejski', 'Feliks Nowowiejski', 1877, 1946, 'Polonaise', 'Post-romantique', 'connu',
   'Organiste et compositeur polonais, Nowowiejski est l’auteur de l’oratorio Quo vadis et de neuf symphonies pour orgue.'),
  ('franz-schmidt', 'Franz Schmidt', 1874, 1939, 'Autrichienne', 'Post-romantique', 'connu',
   'Violoncelliste à l’Opéra de Vienne sous Mahler puis pédagogue, Schmidt a prolongé la grande tradition symphonique viennoise jusqu’au XXe siècle.'),
  ('johann-jakob-froberger', 'Johann Jakob Froberger', 1616, 1667, 'Allemande', 'Baroque', 'connu',
   'Élève de Frescobaldi et grand voyageur, Froberger a fixé la forme de la suite pour clavier et composé des tombeaux d’une rare intensité expressive.'),
  ('julius-reubke', 'Julius Reubke', 1834, 1858, 'Allemande', 'Romantique', 'connu',
   'Élève préféré de Liszt, mort à vingt-quatre ans, Reubke a laissé une sonate pour orgue sur le Psaume 94 devenue un monument du répertoire.'),
  ('miklos-rozsa', 'Miklós Rózsa', 1907, 1995, 'Hongroise', 'Moderne', 'connu',
   'Compositeur hongrois installé à Hollywood, Rózsa a mené de front une carrière de concert et l’écriture de musiques de films, de Ben-Hur à La Maison du docteur Edwardes.'),
  ('nicolas-gombert', 'Nicolas Gombert', 1495, 1560, 'Franco-flamande', 'Renaissance', 'connu',
   'Maître des enfants de la chapelle de Charles Quint, Gombert a porté la polyphonie franco-flamande à une densité contrapuntique inégalée.'),
  ('nino-rota', 'Nino Rota', 1911, 1979, 'Italienne', 'Moderne', 'connu',
   'Compositeur fidèle de Fellini et de Coppola, Rota a aussi écrit opéras, concertos et musique de chambre d’une élégance mélancolique.'),
  ('orlando-gibbons', 'Orlando Gibbons', 1583, 1625, 'Anglaise', 'Renaissance', 'connu',
   'Organiste de la Chapelle royale, Gibbons est l’un des derniers grands maîtres de la polyphonie anglaise, aussi à l’aise au virginal qu’à la viole.'),
  ('alexander-von-zemlinsky', 'Alexander von Zemlinsky', 1871, 1942, 'Autrichienne', 'Post-romantique', 'connu',
   'Chef d’orchestre et professeur de Schoenberg, Zemlinsky a écrit une musique d’un romantisme tardif somptueux, redécouverte depuis les années 1980.'),
  ('alessandro-grandi', 'Alessandro Grandi', 1586, 1630, 'Italienne', 'Baroque', 'connu',
   'Vice-maître de chapelle à Saint-Marc auprès de Monteverdi, Grandi a popularisé le motet concertant pour voix soliste et basse continue.'),
  ('alessandro-stradella', 'Alessandro Stradella', 1639, 1682, 'Italienne', 'Baroque', 'connu',
   'Compositeur à la vie aventureuse, assassiné à Gênes, Stradella a brillé dans l’oratorio, la cantate et a inventé la forme du concerto grosso.'),
  ('ambroise-thomas', 'Ambroise Thomas', 1811, 1896, 'Française', 'Romantique', 'connu',
   'Directeur du Conservatoire de Paris, Thomas a connu de grands succès lyriques avec Mignon et Hamlet.'),
  ('anton-arensky', 'Anton Arensky', 1861, 1906, 'Russe', 'Romantique', 'connu',
   'Élève de Rimski-Korsakov et professeur de Rachmaninov et de Scriabine, Arensky a écrit une musique de chambre lyrique d’inspiration tchaïkovskienne.'),
  ('anton-reicha', 'Anton Reicha', 1770, 1836, 'Tchèque', 'Classique', 'connu',
   'Ami de Beethoven et professeur de Berlioz, Liszt et Franck à Paris, Reicha a fondé le répertoire du quintette à vent.'),
  ('arthur-benjamin', 'Arthur Benjamin', 1893, 1960, 'Australienne', 'Moderne', 'connu',
   'Pianiste australien installé à Londres, professeur de Britten, Benjamin est resté célèbre pour sa Jamaican Rumba et ses musiques de films.'),
  ('bartolomeo-tromboncino', 'Bartolomeo Tromboncino', 1470, 1535, 'Italienne', 'Renaissance', 'connu',
   'Musicien des Gonzague à Mantoue puis d’Isabelle d’Este, Tromboncino fut le grand maître de la frottola, ancêtre du madrigal.'),
  ('bernd-alois-zimmermann', 'Bernd Alois Zimmermann', 1918, 1970, 'Allemande', 'Contemporaine', 'connu',
   'Figure singulière de l’après-guerre allemand, Zimmermann a développé une technique de collage des époques dans son opéra Die Soldaten.'),
  ('carl-czerny', 'Carl Czerny', 1791, 1857, 'Autrichienne', 'Romantique', 'connu',
   'Élève de Beethoven et professeur de Liszt, Czerny est connu pour ses études pianistiques, mais a aussi écrit symphonies, concertos et musique de chambre.'),
  ('christoph-bernhard', 'Christoph Bernhard', 1628, 1692, 'Allemande', 'Baroque', 'connu',
   'Élève de Schütz et maître de chapelle à Dresde, Bernhard a codifié les figures rhétoriques de la musique dans ses traités.'),
  ('david-pohle', 'David Pohle', 1624, 1695, 'Allemande', 'Baroque', 'connu',
   'Élève de Schütz actif dans les cours de Saxe, Pohle a laissé sonates instrumentales et concerts spirituels redécouverts récemment.'),
  ('jean-joseph-cassanea-de-mondonville', 'Jean-Joseph Cassanéa de Mondonville', 1711, 1772, 'Française', 'Baroque', 'connu',
   'Violoniste et compositeur, rival de Rameau, Mondonville a brillé au Concert spirituel avec ses grands motets et à l’Opéra avec Titon et l’Aurore.'),
  ('cipriano-de-rore', 'Cipriano de Rore', 1515, 1565, 'Franco-flamande', 'Renaissance', 'connu',
   'Maître de chapelle à Ferrare puis à Saint-Marc de Venise, Rore a ouvert le madrigal au chromatisme et à l’expression des passions.'),
  ('sainte-colombe', 'Monsieur de Sainte-Colombe', 1640, 1700, 'Française', 'Baroque', 'connu',
   'Mystérieux maître de la viole de gambe et professeur de Marin Marais, Sainte-Colombe a laissé des concerts à deux violes d’une grande profondeur.'),
  ('domenico-cimarosa', 'Domenico Cimarosa', 1749, 1801, 'Italienne', 'Classique', 'connu',
   'Maître de l’opéra bouffe napolitain, Cimarosa a triomphé à Vienne avec Il matrimonio segreto, l’un des opéras les plus joués de son temps.'),
  ('domenico-mazzocchi', 'Domenico Mazzocchi', 1592, 1665, 'Italienne', 'Baroque', 'connu',
   'Au service des Aldobrandini et des Barberini à Rome, Mazzocchi a écrit l’opéra La catena d’Adone et des madrigaux expressifs.'),
  ('engelbert-humperdinck', 'Engelbert Humperdinck', 1854, 1921, 'Allemande', 'Post-romantique', 'connu',
   'Assistant de Wagner à Bayreuth, Humperdinck a connu un succès durable avec son opéra féerique Hänsel und Gretel.'),
  ('daniel-francois-esprit-auber', 'Daniel-François-Esprit Auber', 1782, 1871, 'Française', 'Romantique', 'connu',
   'Maître de l’opéra-comique, Auber a aussi donné avec La Muette de Portici le premier grand opéra français.'),
  ('ferdinand-ries', 'Ferdinand Ries', 1784, 1838, 'Allemande', 'Romantique', 'connu',
   'Élève et secrétaire de Beethoven, Ries a mené une carrière européenne de pianiste et laissé concertos, symphonies et musique de chambre.'),
  ('francesco-geminiani', 'Francesco Geminiani', 1687, 1762, 'Italienne', 'Baroque', 'connu',
   'Élève de Corelli établi à Londres, Geminiani a publié des concerti grossi et un traité de violon qui a fait référence.'),
  ('francois-devienne', 'François Devienne', 1759, 1803, 'Française', 'Classique', 'connu',
   'Flûtiste et bassoniste, professeur au Conservatoire de Paris, Devienne a écrit concertos et sonates pour vents ainsi que l’opéra-comique Les Visitandines.'),
  ('frank-bridge', 'Frank Bridge', 1879, 1941, 'Britannique', 'Post-romantique', 'connu',
   'Altiste, chef et professeur de Britten, Bridge est passé d’un romantisme raffiné à un langage moderniste audacieux.'),
  ('franz-tunder', 'Franz Tunder', 1614, 1667, 'Allemande', 'Baroque', 'connu',
   'Organiste de la Marienkirche de Lübeck et prédécesseur de Buxtehude, Tunder y a fondé les célèbres Abendmusiken.')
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
      and cible_id in ('andre-caplet', 'arno-babadjanian', 'biagio-marini', 'diego-ortiz', 'feliks-nowowiejski',
        'franz-schmidt', 'johann-jakob-froberger', 'julius-reubke', 'miklos-rozsa', 'nicolas-gombert',
        'nino-rota', 'orlando-gibbons', 'alexander-von-zemlinsky', 'alessandro-grandi', 'alessandro-stradella',
        'ambroise-thomas', 'anton-arensky', 'anton-reicha', 'arthur-benjamin', 'bartolomeo-tromboncino',
        'bernd-alois-zimmermann', 'carl-czerny', 'christoph-bernhard', 'david-pohle', 'jean-joseph-cassanea-de-mondonville',
        'cipriano-de-rore', 'sainte-colombe', 'domenico-cimarosa', 'domenico-mazzocchi', 'engelbert-humperdinck',
        'daniel-francois-esprit-auber', 'ferdinand-ries', 'francesco-geminiani', 'francois-devienne', 'frank-bridge',
        'franz-tunder')
    union
    select o.nom, m.cible
    from orphelins o
    join (values ('esprit auber', 'Daniel-François-Esprit Auber'),
                 ('alexander zemlinsky', 'Alexander von Zemlinsky'),
                 ('zemlinsky', 'Alexander von Zemlinsky'),
                 ('mondonville', 'Jean-Joseph Cassanéa de Mondonville'),
                 ('sainte-colombe', 'Monsieur de Sainte-Colombe'),
                 ('sainte colombe', 'Monsieur de Sainte-Colombe'))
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
    ('andre-caplet', '["Le Miroir de Jésus", "Conte fantastique", "Messe à trois voix"]'),
    ('arno-babadjanian', '["Trio avec piano en fa dièse mineur", "Six Tableaux pour piano", "Ballade héroïque"]'),
    ('biagio-marini', '["Affetti musicali", "Sonate, symphonie op. 8", "Per ogni sorte di strumento musicale op. 22"]'),
    ('diego-ortiz', '["Trattado de glosas", "Recercadas", "Musices liber primus"]'),
    ('feliks-nowowiejski', '["Quo vadis", "Symphonies pour orgue", "Rota"]'),
    ('franz-schmidt', '["Das Buch mit sieben Siegeln", "Symphonie n° 4", "Notre-Dame (intermezzo)"]'),
    ('johann-jakob-froberger', '["Suites pour clavecin", "Toccatas", "Lamentation sur la mort de Ferdinand III"]'),
    ('julius-reubke', '["Sonate sur le Psaume 94", "Sonate pour piano en si bémol mineur", "Adagio en mi mineur"]'),
    ('miklos-rozsa', '["Ben-Hur", "Concerto pour violon", "Thème, variations et finale"]'),
    ('nicolas-gombert', '["Magnificats", "Messes", "Motets"]'),
    ('nino-rota', '["Le Parrain", "La Strada", "Il cappello di paglia di Firenze"]'),
    ('orlando-gibbons', '["The Silver Swan", "This is the record of John", "Fantaisies pour violes"]'),
    ('alexander-von-zemlinsky', '["Symphonie lyrique", "Der Zwerg", "Die Seejungfrau"]'),
    ('alessandro-grandi', '["O quam tu pulchra es", "Motetti a una, due e quattro voci", "Cantade et arie"]'),
    ('alessandro-stradella', '["San Giovanni Battista", "Sinfonie", "Cantates"]'),
    ('ambroise-thomas', '["Mignon", "Hamlet", "Le Caïd"]'),
    ('anton-arensky', '["Trio avec piano n° 1", "Variations sur un thème de Tchaïkovski", "Concerto pour violon"]'),
    ('anton-reicha', '["Quintettes à vent", "36 Fugues pour piano", "Traité de haute composition musicale"]'),
    ('arthur-benjamin', '["Jamaican Rumba", "Concerto pour harmonica", "A Tale of Two Cities"]'),
    ('bartolomeo-tromboncino', '["Frottole", "Lamentations de Jérémie", "Ostinato vo’ seguire"]'),
    ('bernd-alois-zimmermann', '["Die Soldaten", "Requiem pour un jeune poète", "Concerto pour violoncelle en forme de pas de trois"]'),
    ('carl-czerny', '["L’École de la vélocité", "Concerto pour piano à quatre mains", "Symphonies"]'),
    ('christoph-bernhard', '["Geistliche Harmonien", "Prudentia Prudentiana", "Tractatus compositionis augmentatus"]'),
    ('david-pohle', '["Sonates", "Concerts spirituels", "Cantates"]'),
    ('jean-joseph-cassanea-de-mondonville', '["Grands motets", "Pièces de clavecin en sonates", "Titon et l’Aurore"]'),
    ('cipriano-de-rore', '["Madrigaux", "Missa Praeter rerum seriem", "Vergine bella"]'),
    ('sainte-colombe', '["Concerts à deux violes esgales", "Pièces pour viole seule", "Tombeau Les Regrets"]'),
    ('domenico-cimarosa', '["Il matrimonio segreto", "Requiem", "Sonates pour clavier"]'),
    ('domenico-mazzocchi', '["La catena d’Adone", "Dialoghi e sonetti", "Madrigali a cinque voci"]'),
    ('engelbert-humperdinck', '["Hänsel und Gretel", "Königskinder", "Die sieben Geißlein"]'),
    ('daniel-francois-esprit-auber', '["La Muette de Portici", "Fra Diavolo", "Le Domino noir"]'),
    ('ferdinand-ries', '["Concertos pour piano", "Symphonies", "Sonates pour piano"]'),
    ('francesco-geminiani', '["Concerti grossi d’après Corelli op. 5", "Concerti grossi op. 3", "The Art of Playing on the Violin"]'),
    ('francois-devienne', '["Concertos pour flûte", "Sonates pour basson", "Les Visitandines"]'),
    ('frank-bridge', '["The Sea", "Oration", "Quatuors à cordes"]'),
    ('franz-tunder', '["Fantaisies sur choral", "Ach Herr, lass deine lieben Engelein", "Cantates"]')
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

-- Vérification : 36 lignes, avec le nombre d'albums rattachés à chaque fiche
select c.name as compositeur, count(a.id) as albums
from compositeurs c
left join albums a on c.name = any(a.composers)
where c.id in ('andre-caplet', 'arno-babadjanian', 'biagio-marini', 'diego-ortiz', 'feliks-nowowiejski',
        'franz-schmidt', 'johann-jakob-froberger', 'julius-reubke', 'miklos-rozsa', 'nicolas-gombert',
        'nino-rota', 'orlando-gibbons', 'alexander-von-zemlinsky', 'alessandro-grandi', 'alessandro-stradella',
        'ambroise-thomas', 'anton-arensky', 'anton-reicha', 'arthur-benjamin', 'bartolomeo-tromboncino',
        'bernd-alois-zimmermann', 'carl-czerny', 'christoph-bernhard', 'david-pohle', 'jean-joseph-cassanea-de-mondonville',
        'cipriano-de-rore', 'sainte-colombe', 'domenico-cimarosa', 'domenico-mazzocchi', 'engelbert-humperdinck',
        'daniel-francois-esprit-auber', 'ferdinand-ries', 'francesco-geminiani', 'francois-devienne', 'frank-bridge',
        'franz-tunder')
group by c.name
order by albums desc;

commit;
