begin;

-- Doublon : « Marianne Martinez » = « Marianna Martines » (identifiant commun avec Pauline)
update albums set composers = array_replace(composers, 'Marianne Martinez', 'Marianna Martines')
where 'Marianne Martinez' = any(composers);
delete from compositeurs where id = 'marianne-martinez';

-- Dates corrigées d'après Wikidata (compositeurs contemporains, dates précises au jour)
update compositeurs set born = '1972' where id = 'alexandra-filonenko';
update compositeurs set born = '1985' where id = 'ayanna-witter-johnson';
update compositeurs set born = '1946' where id = 'baudouin-oosterlynck';
update compositeurs set born = '1990' where id = 'charly-mandon';
update compositeurs set born = '1993' where id = 'clara-olivares';
update compositeurs set born = '1973' where id = 'fabian-fiorini';
update compositeurs set born = '2001' where id = 'gabriel-durliat';
update compositeurs set born = '1982' where id = 'luke-styles';
update compositeurs set born = '1968' where id = 'michel-fourgon';
update compositeurs set born = '1966' where id = 'nathalie-loriers';
update compositeurs set born = '1975' where id = 'oxana-omelchuk';
update compositeurs set born = '1972' where id = 'samuel-sighicelli';
update compositeurs set born = '1986' where id = 'thierry-tidrow';
update compositeurs set born = '1977' where id = 'william-brittelle';
update compositeurs set born = '1989' where id = 'william-marsey';
update compositeurs set died = '2025' where id in ('sofia-gubaidulina', 'per-norgard');
update compositeurs set died = '2023' where id = 'francois-glorieux';

commit;

select id, name, born, died from compositeurs
where id in ('marianna-martines','marianne-martinez','alexandra-filonenko','ayanna-witter-johnson','baudouin-oosterlynck',
  'charly-mandon','clara-olivares','fabian-fiorini','gabriel-durliat','luke-styles','michel-fourgon','nathalie-loriers',
  'oxana-omelchuk','samuel-sighicelli','thierry-tidrow','william-brittelle','william-marsey','sofia-gubaidulina',
  'per-norgard','francois-glorieux')
order by name;
