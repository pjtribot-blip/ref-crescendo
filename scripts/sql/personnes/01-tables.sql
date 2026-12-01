-- Étape 1 · 1/4 : tables des personnes
-- Projet Supabase : « phono crescendo ». Généré par scripts/personnes/generer-etape1.mjs.
-- Crée quatre tables nouvelles. Ne modifie aucune table existante.
begin;

create table personnes (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  nom_canonique text not null,
  type text not null check (type in ('personne', 'orchestre', 'ensemble', 'choeur', 'organisation', 'groupe_a_verifier')),
  naissance smallint,
  deces smallint,
  compositeur_id text unique references compositeurs(id) on update cascade,
  icma_person_id integer unique,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now()
);
comment on table personnes is 'Personnes et formations (critiques, compositeurs, interprètes, lauréats ICMA). L''identifiant publié ne change jamais.';
comment on column personnes.icma_person_id is 'Identifiant de la personne dans la base ICMA (projet Supabase « phono icma »).';

-- Un identifiant publié ne change jamais de forme ni de cible
create function personnes_id_immuable() returns trigger language plpgsql as $$
begin
  if new.id <> old.id then raise exception 'L''identifiant d''une personne ne peut pas changer (%)', old.id; end if;
  new.modifie_le := now();
  return new;
end $$;
create trigger personnes_id_immuable before update on personnes for each row execute function personnes_id_immuable();

create table personnes_alias (
  personne_id text not null references personnes(id) on delete cascade,
  alias text not null,
  source text not null,
  primary key (personne_id, alias)
);

create table personnes_identifiants (
  personne_id text not null references personnes(id) on delete cascade,
  systeme text not null check (systeme in ('wikidata', 'isni', 'musicbrainz', 'viaf', 'bnf')),
  valeur text not null,
  source text not null,
  confiance text not null check (confiance in ('verifie', 'eleve', 'moyen')),
  primary key (personne_id, systeme, valeur),
  unique (systeme, valeur)
);

create table critiques_personnes (
  id bigint generated always as identity primary key,
  critique_id text not null references albums(id) on delete cascade,
  personne_id text not null references personnes(id),
  role text not null check (role in ('critique', 'chef', 'soliste', 'orchestre', 'ensemble', 'choeur')),
  precision text,
  ordre smallint not null default 0,
  texte_source text,
  provenance text not null check (provenance in ('cartouche', 'signature', 'compte_valide_redaction')),
  cree_le timestamptz not null default now()
);
create unique index critiques_personnes_unique on critiques_personnes (critique_id, personne_id, role, coalesce(precision, ''));
create index critiques_personnes_personne on critiques_personnes (personne_id);
comment on column critiques_personnes.precision is 'Instrument ou tessiture tels que publiés dans le cartouche (vide pour chef, orchestre, chœur, ensemble).';

-- Lecture publique (comme le reste de Phono) ; aucune écriture depuis le site
alter table personnes enable row level security;
alter table personnes_alias enable row level security;
alter table personnes_identifiants enable row level security;
alter table critiques_personnes enable row level security;
create policy "Lecture publique" on personnes for select using (true);
create policy "Lecture publique" on personnes_alias for select using (true);
create policy "Lecture publique" on personnes_identifiants for select using (true);
create policy "Lecture publique" on critiques_personnes for select using (true);

commit;
