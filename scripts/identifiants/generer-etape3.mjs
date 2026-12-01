// Étape 3 : produit le script SQL et les fichiers de contrôle à partir des rapprochements
// (wikidata-interpretes.mjs et musicbrainz-disques.mjs).
// Usage : node scripts/identifiants/generer-etape3.mjs <dossier-resultats>
import fs from 'fs'

const DOSSIER = process.argv[2] || 'sortie'
const wd = JSON.parse(fs.readFileSync(`${DOSSIER}/wikidata-interpretes.json`))
const mb = JSON.parse(fs.readFileSync(`${DOSSIER}/musicbrainz-disques.json`))
const JOUR = new Date().toISOString().slice(0, 10).split('-').reverse().join('/')
const q = v => v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`

// ── Personnes ────────────────────────────────────────────────────────────────────
const idsP = []
for (const r of wd.surs) {
  idsP.push([r.personne, 'wikidata', r.qid, `rapprochement nom exact, nature et rôle (Wikidata), ${JOUR}`, 'eleve'])
  for (const s of ['musicbrainz', 'isni', 'viaf', 'bnf']) for (const v of r[s] || []) idsP.push([r.personne, s, v, `fiche Wikidata ${r.qid}`, 'eleve'])
}
// une même valeur pour deux personnes : écartée (contrôle)
const parValeur = new Map()
for (const l of idsP) { const k = `${l[1]}|${l[2]}`; parValeur.set(k, (parValeur.get(k) || 0) + 1) }
const ctrlP = wd.controle.map(r => [r.personne, r.nom, r.type, r.roles, r.precisions, r.raison, r.candidats])
const lignesP = idsP.filter(l => {
  if (parValeur.get(`${l[1]}|${l[2]}`) === 1) return true
  ctrlP.push([l[0], '', '', '', '', `identifiant ${l[1]} partagé avec une autre entrée`, l[2]]); return false
})

// ── Disques ──────────────────────────────────────────────────────────────────────
const idsA = []
for (const r of mb.surs) {
  const src = `MusicBrainz, numéro publié dans le cartouche (${r.par === 'barcode' ? 'code-barres' : 'catalogue'}), ${JOUR}`
  idsA.push([r.critique, 'musicbrainz_release', r.release, null, src, 'eleve'])
  idsA.push([r.critique, 'musicbrainz_release_group', r.release_group, null, src, 'eleve'])
  if (r.barcode) idsA.push([r.critique, 'ean', r.barcode, null, src, 'eleve'])
  if (r.catalogue) idsA.push([r.critique, 'catalogue', r.catalogue, r.label, src, 'eleve'])
}
for (const r of mb.groupes) idsA.push([r.critique, 'musicbrainz_release_group', r.release_group, null,
  `MusicBrainz, ${r.releases} éditions du même disque pour le numéro publié « ${r.numero} », ${JOUR}`, 'eleve'])
const ctrlA = mb.controle.map(r => [r.critique, r.distinction, r.lien, r.raison, r.numeros, r.fin])

const valeurs = (rows, n) => rows.map(r => `  (${r.map(q).join(', ')})`).join(',\n')
const sql = `-- Étape 3 : identifiants externes
-- Projet Supabase : « phono crescendo ». Généré par scripts/identifiants/generer-etape3.mjs.
-- Règle : une absence vaut mieux qu'un faux lien. Seuls les rapprochements sûrs sont écrits ;
-- les autres sont dans controle/etape3-*.csv.
-- ${lignesP.length} identifiants de personnes (${wd.surs.length} interprètes reliés à Wikidata) ;
-- ${idsA.length} identifiants de disques (${mb.surs.length} disques reliés à MusicBrainz, ${mb.groupes.length} au niveau du disque seulement).
begin;

create table if not exists albums_identifiants (
  critique_id text not null references albums(id) on delete cascade,
  systeme text not null check (systeme in ('musicbrainz_release', 'musicbrainz_release_group', 'ean', 'catalogue')),
  valeur text not null,
  label text,
  source text not null,
  confiance text not null check (confiance in ('verifie', 'eleve', 'moyen')),
  primary key (critique_id, systeme, valeur)
);
comment on table albums_identifiants is 'Identifiants externes du disque critiqué (MusicBrainz, code-barres EAN, numéro de catalogue du label).';
alter table albums_identifiants enable row level security;
drop policy if exists "Lecture publique" on albums_identifiants;
create policy "Lecture publique" on albums_identifiants for select using (true);

insert into personnes_identifiants (personne_id, systeme, valeur, source, confiance)
select v.p, v.s, v.v, v.src, v.c from (values
${valeurs(lignesP)}
) v(p, s, v, src, c)
join personnes p on p.id = v.p
on conflict do nothing;

insert into albums_identifiants (critique_id, systeme, valeur, label, source, confiance)
select v.a, v.s, v.v, v.l, v.src, v.c from (values
${valeurs(idsA)}
) v(a, s, v, l, src, c)
join albums a on a.id = v.a
on conflict do nothing;

select 'personnes' as table, systeme, count(*) from personnes_identifiants group by systeme
union all
select 'disques', systeme, count(*) from albums_identifiants group by systeme
order by 1, 2;

commit;
`
fs.mkdirSync('scripts/sql/identifiants', { recursive: true })
fs.writeFileSync('scripts/sql/identifiants/01-identifiants.sql', sql)
const csv = rows => rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n') + '\n'
fs.writeFileSync('controle/etape3-interpretes-wikidata.csv', csv([['personne', 'nom', 'type', 'roles', 'precisions', 'raison', 'candidats'], ...ctrlP]))
fs.writeFileSync('controle/etape3-disques-musicbrainz.csv', csv([['critique', 'distinction', 'lien', 'raison', 'numeros lus', 'fin du cartouche'], ...ctrlA]))
const parSys = {}; for (const l of lignesP) parSys[l[1]] = (parSys[l[1]] || 0) + 1
const parSysA = {}; for (const l of idsA) parSysA[l[1]] = (parSysA[l[1]] || 0) + 1
console.log({ interpretes_cherches: wd.cherches, relies: wd.surs.length, controle_interpretes: ctrlP.length, par_systeme: parSys })
console.log({ disques_cherches: mb.cherches, releases: mb.surs.length, groupes_seuls: mb.groupes.length, controle_disques: ctrlA.length, par_systeme: parSysA })
