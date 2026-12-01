-- Interprètes relevés dans le cartouche de chaque critique (scripts/scraper-crescendo.js).
-- La table interprets, alimentée une seule fois, ne couvre pas les critiques récentes.
alter table albums add column if not exists interpretes text[];
