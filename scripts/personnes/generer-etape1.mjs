// Étape 1 du chantier « personnes » : génère les scripts SQL et les fichiers de contrôle.
//
//   node scripts/personnes/generer-etape1.mjs <dossier-données>
//
// <dossier-données> contient :
//   wp/p*.json         les critiques WordPress (catégorie 10), champs id, slug, date, author, content
//   compositeurs.jsonl les compositeurs de Phono ({id, name} par ligne, via /api/compositeurs/:id)
//   export.json        /api/export/distinctions (Millésimes et Jokers)
//   comptes.json       {id_compte: nom} des comptes WordPress
// La base ICMA est lue en direct (clé publique en lecture seule).
//
// Rien n'est écrit en base : le script produit scripts/sql/personnes/*.sql (à lancer dans
// Supabase, projet « phono crescendo ») et controle/etape1-*.csv.

import fs from 'node:fs'
import path from 'node:path'
import { lireInterpretes, typeGroupe } from './cartouche.mjs'
import {
  CRITIQUES, IDENTIFIANTS_CRITIQUES, COMPTES_REDACTION, COMPTES_EN_ATTENTE, TITULAIRES, CRESCENDO,
  plier, lireSignature, critiqueCanonique,
} from './critiques.mjs'
import { WIKIDATA } from '../../lib/wikidata.js'

const DONNEES = process.argv[2]
if (!DONNEES) { console.error('Usage : node generer-etape1.mjs <dossier-données>'); process.exit(1) }
const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const SORTIE_SQL = path.join(RACINE, 'scripts/sql/personnes')
const SORTIE_CTRL = path.join(RACINE, 'controle')
fs.mkdirSync(SORTIE_SQL, { recursive: true })
fs.mkdirSync(SORTIE_CTRL, { recursive: true })

const ICMA = 'https://iymjbxvtpdnclyijdzcx.supabase.co/rest/v1/'
const ICMA_CLE = 'sb_publishable_l4hD1LSdT6h9WVqETyO2dw_2m60io_G'

// ── Données ───────────────────────────────────────────────────────────────────
const posts = fs.readdirSync(path.join(DONNEES, 'wp')).filter(f => /^p\d+\.json$/.test(f))
  .flatMap(f => JSON.parse(fs.readFileSync(path.join(DONNEES, 'wp', f))))
const parSlug = new Map(posts.map(p => [p.slug, p]))
const compositeurs = fs.readFileSync(path.join(DONNEES, 'compositeurs.jsonl'), 'utf8').trim().split('\n')
  .map(l => JSON.parse(l)).filter(c => c.id && c.name)
const exp = JSON.parse(fs.readFileSync(path.join(DONNEES, 'export.json')))
const distinctions = exp.data || exp.albums
const comptes = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(DONNEES, 'comptes.json')))).map(([k, v]) => [+k, v]))
const icmaPersonnes = await (await fetch(`${ICMA}icma_persons?select=id,name,role_primary&order=id&limit=5000`,
  { headers: { apikey: ICMA_CLE, Authorization: `Bearer ${ICMA_CLE}` } })).json()

// ── Registre des personnes ───────────────────────────────────────────────────
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/ø/gi, 'o').replace(/ł/gi, 'l').replace(/ß/g, 'ss').replace(/æ/gi, 'ae').replace(/œ/gi, 'oe').replace(/đ/gi, 'd')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const personnes = new Map()   // id → {id, nom, type, compositeur, icma, sources:Set}
const parNom = new Map()      // nom plié → id
const alias = new Map()       // id → Map(graphie → source)
const identifiants = []       // {id, systeme, valeur, source, confiance}
const ctrlPersonnes = []      // {personne, raison, detail}

function ajouterAlias(id, graphie, source) {
  if (!graphie || graphie === personnes.get(id).nom) return
  if (!alias.has(id)) alias.set(id, new Map())
  if (!alias.get(id).has(graphie)) alias.get(id).set(graphie, source)
  parNom.set(plier(graphie), id)
}
/** Trouve ou crée une personne. Le premier inscrit garde son identifiant et sa graphie. */
function personne(nom, type, source, extra = {}) {
  const k = plier(nom)
  const existant = parNom.get(k)
  if (existant) {
    const p = personnes.get(existant)
    const groupe = t => !['personne', 'organisation'].includes(t)
    if (groupe(p.type) !== groupe(type)) {
      ctrlPersonnes.push({ personne: nom, raison: 'même nom, nature différente (personne / formation) : non rattaché', detail: `${p.id} (${p.type}) ≠ ${type}, source ${source}` })
      return null
    }
    if (p.type === 'groupe_a_verifier' && type !== 'groupe_a_verifier') p.type = type
    ajouterAlias(existant, nom, source)
    p.sources.add(source)
    return existant
  }
  let id = extra.id || slug(nom)
  if (!id) return null
  // Compositeur ICMA dont le nom anglais donne l'identifiant de la fiche Phono (« Dmitri Shostakovich »
  // → dmitri-shostakovich, fiche « Dmitri Chostakovitch ») : même personne, graphie ICMA en alias
  if (personnes.has(id) && extra.compositeurIcma && personnes.get(id).compositeur) {
    ajouterAlias(id, nom, source)
    personnes.get(id).sources.add(source)
    ctrlPersonnes.push({ personne: nom, raison: 'compositeur ICMA rattaché à la fiche Phono par l\'identifiant (graphie différente)', detail: `${id} : ${personnes.get(id).nom}` })
    return id
  }
  if (personnes.has(id)) {
    // Homonyme (même identifiant, nom plié différent) : seul le nouveau venu reçoit un complément
    const complement = extra.naissance || ({ chef: 'chef', soliste: extra.precision || 'soliste' })[extra.role] || type
    id = `${id}-${slug(String(complement))}`
    let n = 2; while (personnes.has(id)) id = `${id.replace(/-\d+$/, '')}-${n++}`
    ctrlPersonnes.push({ personne: nom, raison: 'homonyme : identifiant complété', detail: id })
  }
  personnes.set(id, { id, nom, type, compositeur: extra.compositeur || null, icma: extra.icma || null, sources: new Set([source]) })
  parNom.set(k, id)
  return id
}

// 1. Compositeurs (fiches Phono) : leur identifiant est déjà public, il est repris tel quel
for (const c of compositeurs) {
  personne(c.name, 'personne', 'fiche compositeur', { id: c.id, compositeur: c.id })
  if (WIKIDATA[c.id]) identifiants.push({ id: c.id, systeme: 'wikidata', valeur: WIKIDATA[c.id],
    source: 'rapprochement nom, dates et profession, contrôlé le 29/11/2026', confiance: 'verifie' })
}
// 2. Critiques
for (const [nom, variantes] of Object.entries(CRITIQUES)) {
  const id = personne(nom, 'personne', 'critique')
  variantes.forEach(v => ajouterAlias(id, v, 'signature'))
  for (const i of IDENTIFIANTS_CRITIQUES[nom] || []) identifiants.push({ id, ...i })
}
// 3. Crescendo Magazine (auteur des textes signés « La Rédaction »)
personne(CRESCENDO.nom, 'organisation', 'organisation', { id: CRESCENDO.id })
identifiants.push({ id: CRESCENDO.id, systeme: 'wikidata', valeur: CRESCENDO.qid, source: 'fiche Wikidata de Crescendo Magazine', confiance: 'verifie' })

// ── Interprètes des Millésimes puis des autres Jokers ───────────────────────────
const lot = [...distinctions.filter(a => a.millesime_annee), ...distinctions.filter(a => !a.millesime_annee)]
const participations = [] // {critique, personne, role, precision, ordre, texte, provenance}
const ctrlInterpretes = []
const bilan = { millesimes: { albums: 0, avec: 0, entrees: 0, controles: 0 }, jokers: { albums: 0, avec: 0, entrees: 0, controles: 0 } }
for (const a of lot) {
  const b = a.millesime_annee ? bilan.millesimes : bilan.jokers
  b.albums++
  const distinction = a.millesime_annee ? `Millésime ${a.millesime_annee}` : 'Joker'
  const post = parSlug.get(a.id)
  const ligneCtrl = (raison, texte, segment = '') => {
    b.controles++
    ctrlInterpretes.push({ critique: a.id, distinction, lien: a.critique_url, raison, texte, segment })
  }
  if (!post) { ligneCtrl('critique introuvable dans la catégorie WordPress des critiques', ''); continue }
  const premier = [...post.content.rendered.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)]
    .map(m => m[1].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;|&#160;/g, ' ').replace(/&#8217;|&rsquo;/g, '’').replace(/&amp;/g, '&')
      .replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—').replace(/&#039;|&#8216;/g, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).trim())
    .find(Boolean) || ''
  const r = lireInterpretes(premier)
  let ordre = 0
  for (const e of r.entrees) {
    const id = personne(e.nom, e.type, 'cartouche', { role: e.role, precision: e.precision })
    if (!id) { ligneCtrl('nom déjà connu avec une autre nature (personne / formation)', e.nom, e.texte); continue }
    participations.push({ critique: a.id, personne: id, role: e.role, precision: e.precision, ordre: ++ordre, texte: e.texte, provenance: 'cartouche' })
    b.entrees++
  }
  if (r.entrees.length) b.avec++
  r.controles.forEach(c => ligneCtrl(c.raison, c.texte, c.segment || ''))
}

// ── Personnes ICMA : rattachement par le nom, la graphie Phono fait foi ──────────
const typeIcma = p => {
  if (['composer', 'soloist', 'conductor'].includes(p.role_primary)) return 'personne'
  const t = typeGroupe(p.name)
  return t && t !== 'mixte' ? t : 'groupe_a_verifier'
}
let icmaRattaches = 0
for (const p of icmaPersonnes) {
  const type = typeIcma(p)
  const k = plier(p.name)
  const avant = parNom.get(k)
  const id = personne(p.name, type, 'icma', { compositeurIcma: p.role_primary === 'composer' })
  if (!id) continue
  const fiche = personnes.get(id)
  if (fiche.icma && fiche.icma !== p.id) {
    ctrlPersonnes.push({ personne: p.name, raison: 'deux personnes ICMA pour une même personne Phono', detail: `${id} : ICMA ${fiche.icma} et ${p.id}` })
    continue
  }
  fiche.icma = p.id
  if (avant) icmaRattaches++
  if (fiche.nom !== p.name) ajouterAlias(id, p.name, 'icma')
  if (fiche.type === 'groupe_a_verifier') ctrlPersonnes.push({ personne: p.name, raison: 'formation ICMA sans mot qui la décrit (orchestre, chœur, ensemble) : type à vérifier', detail: `ICMA ${p.id}, ${p.role_primary}` })
}
// Interprètes rattachés à une fiche compositeur : signalés pour vérification
for (const p of personnes.values()) {
  if (p.compositeur && p.sources.has('cartouche')) ctrlPersonnes.push({ personne: p.nom, raison: 'interprète rattaché à une fiche compositeur (même nom) : à confirmer', detail: p.id })
}

// ── Auteurs des critiques (toutes les critiques) ────────────────────────────────
const auteurs = []
const ctrlAuteurs = []
const bilanAuteurs = { signature: 0, redaction_organisation: 0, compte: 0, en_attente: 0, controle: 0 }
for (const post of posts) {
  const nomCompte = TITULAIRES[post.author] || critiqueCanonique(comptes[post.author] || '') || null
  const s = lireSignature(post.content.rendered, nomCompte)
  const lien = `https://www.crescendo-magazine.be/${post.slug}/`
  let auteur = null, provenance = null
  if (s.statut === 'reconnue') { auteur = s.critique; provenance = 'signature' }
  else if (s.statut === 'redaction') { auteur = CRESCENDO.nom; provenance = 'signature' }
  else if (COMPTES_EN_ATTENTE.has(post.author)) { bilanAuteurs.en_attente++; continue }
  else if (COMPTES_REDACTION.has(post.author) || !nomCompte) {
    bilanAuteurs.controle++
    ctrlAuteurs.push({ critique: post.slug, date: post.date.slice(0, 10), lien, compte: comptes[post.author] || post.author,
      raison: COMPTES_REDACTION.has(post.author) ? 'compte rédaction, pas de signature reconnue' : 'compte sans titulaire connu',
      signature_lue: s.lue || '', dernier_paragraphe: s.fin.slice(0, 150) })
    continue
  } else { auteur = nomCompte; provenance = 'compte_valide_redaction' }
  const id = auteur === CRESCENDO.nom ? CRESCENDO.id : personne(auteur, 'personne', 'critique')
  auteurs.push({ critique: post.slug, personne: id, role: 'critique', precision: null, ordre: 0,
    texte: s.lue || null, provenance })
  if (provenance === 'signature') bilanAuteurs[auteur === CRESCENDO.nom ? 'redaction_organisation' : 'signature']++
  else bilanAuteurs.compte++
}

// ── SQL ───────────────────────────────────────────────────────────────────────
const q = v => v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`
const valeurs = (lignes, f) => lignes.map(l => `  (${f(l).join(', ')})`).join(',\n')
const entete = (titre, lignes) => `-- ${titre}\n-- Projet Supabase : « phono crescendo ». Généré par scripts/personnes/generer-etape1.mjs.\n${lignes.map(l => `-- ${l}`).join('\n')}\nbegin;\n\n`

fs.writeFileSync(path.join(SORTIE_SQL, '01-tables.sql'), entete('Étape 1 · 1/4 : tables des personnes', [
  'Crée quatre tables nouvelles. Ne modifie aucune table existante.',
]) + `create table personnes (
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
`)

// 2/3 : personnes, alias, identifiants
const autres = [...personnes.values()].filter(p => !p.compositeur)
const lignesAlias = [...alias].flatMap(([id, m]) => [...m].map(([g, s]) => ({ id, g, s })))
fs.writeFileSync(path.join(SORTIE_SQL, '02-personnes.sql'), entete('Étape 1 · 2/4 : personnes, graphies et identifiants', [
  `${compositeurs.length} compositeurs (repris de la table compositeurs, même identifiant), ${autres.length} autres personnes et formations,`,
  `${lignesAlias.length} graphies secondaires, ${identifiants.length} identifiants externes.`,
  'Si un identifiant existe déjà, le script s\'arrête sans rien écrire (pas de « on conflict »).',
]) + `-- Compositeurs : un par fiche, même identifiant que la fiche
insert into personnes (id, nom_canonique, type, naissance, deces, compositeur_id)
select id, name, 'personne',
  case when born::text ~ '^-?[0-9]{1,4}$' then born::text::smallint end,
  case when died::text ~ '^-?[0-9]{1,4}$' then died::text::smallint end,
  id
from compositeurs;

-- Rattachement ICMA des compositeurs
update personnes p set icma_person_id = v.icma from (values
${valeurs([...personnes.values()].filter(p => p.compositeur && p.icma), p => [q(p.id), p.icma])}
) v(id, icma) where p.id = v.id;

-- Critiques, interprètes, formations, lauréats ICMA
insert into personnes (id, nom_canonique, type, icma_person_id) values
${valeurs(autres, p => [q(p.id), q(p.nom), q(p.type), p.icma ?? 'null'])};

insert into personnes_alias (personne_id, alias, source) values
${valeurs(lignesAlias, l => [q(l.id), q(l.g), q(l.s)])};

insert into personnes_identifiants (personne_id, systeme, valeur, source, confiance)
select v.id, v.systeme, v.valeur, v.source, v.confiance from (values
${valeurs(identifiants, i => [q(i.id), q(i.systeme), q(i.valeur), q(i.source), q(i.confiance)])}
) v(id, systeme, valeur, source, confiance)
join personnes p on p.id = v.id;

select type, count(*) from personnes group by type order by type;

commit;
`)

// 3/4 et 4/4 : interprètes du lot, puis auteurs de toutes les critiques
const participationsSql = (fichier, titre, notes, lignes) => fs.writeFileSync(path.join(SORTIE_SQL, fichier), entete(titre, [
  ...notes, 'Les critiques absentes de la table albums sont ignorées (jointure).',
]) + `insert into critiques_personnes (critique_id, personne_id, role, precision, ordre, texte_source, provenance)
select v.critique, v.personne, v.role, v.precision, v.ordre, v.texte, v.provenance from (values
${valeurs(lignes, l => [q(l.critique), q(l.personne), q(l.role), q(l.precision), l.ordre, q(l.texte), q(l.provenance)])}
) v(critique, personne, role, precision, ordre, texte, provenance)
join albums a on a.id = v.critique
on conflict do nothing;

select role, provenance, count(*) from critiques_personnes group by role, provenance order by role, provenance;

commit;
`)
participationsSql('03-interpretes.sql', 'Étape 1 · 3/4 : interprètes des Millésimes et des Jokers',
  [`${participations.length} interprètes avec leur rôle, lus dans le cartouche de chaque critique.`], participations)
participationsSql('04-auteurs.sql', 'Étape 1 · 4/4 : auteurs des critiques',
  [`${auteurs.length} auteurs : signature dans le texte, ou compte personnel validé par la rédaction.`], auteurs)

// ── Contrôle ──────────────────────────────────────────────────────────────────
const csv = (fichier, lignes, cols) => fs.writeFileSync(path.join(SORTIE_CTRL, fichier),
  [cols.join(','), ...lignes.map(l => cols.map(c => {
    const s = l[c] == null ? '' : String(l[c]).replace(/\s+/g, ' ')
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }).join(','))].join('\n') + '\n')
csv('etape1-interpretes.csv', ctrlInterpretes, ['distinction', 'critique', 'lien', 'raison', 'texte', 'segment'])
csv('etape1-personnes.csv', ctrlPersonnes, ['personne', 'raison', 'detail'])
csv('etape1-auteurs.csv', ctrlAuteurs, ['date', 'critique', 'lien', 'compte', 'raison', 'signature_lue', 'dernier_paragraphe'])

const compte = (L, k) => L.reduce((m, x) => (m[x[k]] = (m[x[k]] || 0) + 1, m), {})
console.log(JSON.stringify({
  personnes: { total: personnes.size, par_type: compte([...personnes.values()], 'type'), compositeurs: compositeurs.length,
    icma: icmaPersonnes.length, icma_rattachees_a_une_personne_existante: icmaRattaches, alias: lignesAlias.length, identifiants: identifiants.length },
  interpretes: { ...bilan, participations: participations.length, par_role: compte(participations, 'role') },
  auteurs: { ...bilanAuteurs, total_wordpress: posts.length },
  controle: { interpretes: ctrlInterpretes.length, raisons_interpretes: compte(ctrlInterpretes, 'raison'),
    personnes: ctrlPersonnes.length, raisons_personnes: compte(ctrlPersonnes, 'raison'), auteurs: ctrlAuteurs.length },
}, null, 2))

// ── Vérifications (mêmes règles que les contraintes SQL) ──────────────────────
const erreurs = []
const TYPES = new Set(['personne', 'orchestre', 'ensemble', 'choeur', 'organisation', 'groupe_a_verifier'])
const ROLES = new Set(['critique', 'chef', 'soliste', 'orchestre', 'ensemble', 'choeur'])
for (const p of personnes.values()) {
  if (!p.compositeur && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) erreurs.push(`identifiant invalide : ${p.id}`)
  if (!TYPES.has(p.type)) erreurs.push(`type invalide : ${p.id} ${p.type}`)
}
const icmaVus = new Map()
for (const p of personnes.values()) if (p.icma) {
  if (icmaVus.has(p.icma)) erreurs.push(`ICMA ${p.icma} rattaché deux fois : ${icmaVus.get(p.icma)} et ${p.id}`)
  icmaVus.set(p.icma, p.id)
}
const cles = new Set()
for (const l of [...participations, ...auteurs]) {
  if (!personnes.has(l.personne)) erreurs.push(`personne inconnue : ${l.personne}`)
  if (!ROLES.has(l.role)) erreurs.push(`rôle invalide : ${l.role}`)
  const k = `${l.critique}|${l.personne}|${l.role}|${l.precision || ''}`
  if (cles.has(k)) erreurs.push(`doublon : ${k}`)
  cles.add(k)
}
const qids = new Set()
for (const i of identifiants) {
  const k = `${i.systeme}|${i.valeur}`
  if (qids.has(k)) erreurs.push(`identifiant externe en double : ${k}`)
  qids.add(k)
  if (!personnes.has(i.id)) erreurs.push(`identifiant pour une personne inconnue : ${i.id}`)
}
if (erreurs.length) { console.error(`\n✗ ${erreurs.length} erreur(s) :\n` + erreurs.slice(0, 30).join('\n')); process.exit(1) }
console.error('✓ Vérifications : aucune erreur')
