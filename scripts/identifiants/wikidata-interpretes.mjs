// Étape 3 · Wikidata des interprètes (personnes, orchestres, ensembles, chœurs).
//
// Règle : « une absence vaut mieux qu'un faux lien ».
// - candidat retenu seulement si son libellé ou un alias Wikidata est exactement le nom canonique
//   (aux accents et à la casse près), si sa nature correspond (humain / formation musicale) et,
//   pour une personne, si sa description ou sa profession correspond à la musique ET au rôle tenu
//   dans les critiques (chef, chanteur, instrument) ;
// - un seul candidat retenu → lien, confiance « eleve » ;
// - plusieurs candidats, ou un seul mais rôle non confirmé → contrôle, aucun lien ;
// - un même QID trouvé pour deux entrées de Phono → contrôle pour les deux.
// Les identifiants MusicBrainz, ISNI, VIAF et BnF portés par la fiche Wikidata retenue sont repris
// (source « Wikidata », confiance « eleve »).
//
// Usage : node scripts/identifiants/wikidata-interpretes.mjs <dossier-sortie>
import fs from 'fs'

const SORTIE = process.argv[2] || 'sortie'
const API = 'https://www.wikidata.org/w/api.php'
const UA = 'catalogue-matcher/1.0 (identifiants de disques classiques)'
const sleep = ms => new Promise(r => setTimeout(r, ms))

// ── Données Phono (scripts SQL de l'étape 1) ─────────────────────────────────────
const lireValeurs = (fichier, n) => {
  const s = fs.readFileSync(fichier, 'utf8')
  const out = []
  const re = /^\s*\((.*)\),?$/gm
  for (const m of s.matchAll(re)) {
    const cols = [...m[1].matchAll(/'((?:[^']|'')*)'|(null|-?\d+)/g)].map(x => x[1] !== undefined ? x[1].replace(/''/g, "'") : (x[2] === 'null' ? null : x[2]))
    if (cols.length === n) out.push(cols)
  }
  return out
}
const personnes = new Map(lireValeurs('scripts/sql/personnes/02-personnes.sql', 4).filter(c => ['personne', 'orchestre', 'ensemble', 'choeur', 'groupe_a_verifier'].includes(c[2])).map(([id, nom, type]) => [id, { id, nom, type, roles: new Set(), precisions: new Set() }]))
const qidsExistants = new Map(lireValeurs('scripts/sql/personnes/02-personnes.sql', 5).filter(c => c[1] === 'wikidata').map(c => [c[2], c[0]]))
for (const [, personne, role, precision] of lireValeurs('scripts/sql/personnes/03-interpretes.sql', 7)) {
  const p = personnes.get(personne); if (!p) continue
  p.roles.add(role); if (precision) p.precisions.add(precision.toLowerCase())
}
const cibles = [...personnes.values()].filter(p => p.roles.size && ![...qidsExistants.values()].includes(p.id)).slice(0, +process.env.LIMITE || Infinity)

// ── Vocabulaire ──────────────────────────────────────────────────────────────────
const plier = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim()
const MUSIQUE = /music|musici|compos|conduct|chef d.orchestre|dirigent|direct|sing|chant|soprano|t[ée]nor|bari?t[oa]n|mezzo|bass|contralto|counter|contre|op[ée]ra|pian|violin|violon|viol|cell|flut|fl[uû]t|obo|hautbo|clarinet|bassoon|basson|horn|corn|trumpet|trompet|trombon|harp|organ|orgue|harpsichord|clavecin|guitar|lute|luth|theorb|th[ée]orb|gamb|percuss|accord|recorder|fl[uû]te [àa] bec|lutenist|keyboard/
const GROUPE = /orchest|orkest|orquest|philharmon|symphon|sinfon|choir|ch[oœ]ur|chor|coro|ensemble|quartet|quatuor|quartett|trio|quintet|consort|band|musical group|groupe|formation|chamber|kammer|akademie|baroque|players|singers|voices|collegium/
const ROLE = {
  chef: /conduct|chef|dirigent|direct|maestro/,
  voix: /sing|chant|soprano|t[ée]nor|bari?t[oa]n|mezzo|bass|contralto|counter|contre|op[ée]ra|vocal/,
}
const INSTR = [
  [/pianoforte|fortepiano/, /pian/], [/piano/, /pian/], [/violoncelle/, /cell|violoncel/], [/contrebasse/, /bass/], [/violon/, /violin|violon|fiddl/],
  [/alto/, /viola|alto|violist/], [/viole|gambe/, /gamb|viol/], [/fl[uû]te [àa] bec/, /recorder|fl[uû]t/], [/fl[uû]te/, /flut|fl[uû]t/],
  [/hautbois/, /obo|hautbo/], [/clarinette/, /clarinet/], [/basson/, /bassoon|basson/], [/cor\b/, /horn|corn/], [/trompette/, /trumpet|trompet/],
  [/trombone/, /trombon/], [/harpe/, /harp/], [/orgue/, /organ|orgue/], [/clavecin/, /harpsichord|clavecin|cembal/], [/guitare/, /guitar/],
  [/luth|th[ée]orbe/, /lute|luth|theorb/], [/percussion/, /percuss/], [/accord[ée]on/, /accord/],
]
const VOIX = /soprano|mezzo|alto|contralto|t[ée]nor|baryton|basse|contre-t[ée]nor|haute-contre|voix|chant/

function roleConfirme(p, texte) {
  if (p.type !== 'personne') return GROUPE.test(texte)
  if (!MUSIQUE.test(texte)) return false
  if (p.roles.has('chef') && !ROLE.chef.test(texte)) return false
  for (const pr of p.precisions) {
    if (VOIX.test(pr)) { if (!ROLE.voix.test(texte)) return false; continue }
    const i = INSTR.find(([fr]) => fr.test(pr))
    if (i && !i[1].test(texte)) return false
  }
  return true
}

// ── Wikidata (service de requêtes SPARQL, par paquets, une requête par seconde au plus) ──
const SPARQL = 'https://query.wikidata.org/sparql'
async function sparql(requete) {
  for (let essai = 0; essai < 6; essai++) {
    const r = await fetch(SPARQL, { method: 'POST', headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ query: requete }) })
    if (r.ok) { await sleep(1000); return (await r.json()).results.bindings }
    await sleep(5000 * (essai + 1))
  }
  throw new Error('Wikidata indisponible')
}
const lit = s => JSON.stringify(s)
const LANGS = ['fr', 'en', 'de', 'nl', 'it', 'es', 'mul']
const qid = u => u.replace('http://www.wikidata.org/entity/', '')

async function main() {
  console.log(`${cibles.length} interprètes à chercher`)
  // 1. Fiches dont un libellé ou un alias est exactement le nom (dans une des langues)
  const parNom = new Map() // nom → Set(QID)
  for (let k = 0; k < cibles.length; k += 120) {
    const noms = cibles.slice(k, k + 120).map(p => p.nom)
    const vals = noms.flatMap(n => LANGS.map(l => `${lit(n)}@${l}`)).join(' ')
    const rows = await sparql(`SELECT DISTINCT ?n ?i WHERE { VALUES ?n { ${vals} } ?i rdfs:label|skos:altLabel ?n . }`)
    for (const r of rows) { const n = r.n.value; if (!parNom.has(n)) parNom.set(n, new Set()); parNom.get(n).add(qid(r.i.value)) }
    console.log(`  noms ${Math.min(k + 120, cibles.length)}/${cibles.length}`)
  }
  // 2. Nature, professions, descriptions et identifiants de ces fiches
  const fiches = new Map()
  const tous = [...new Set([...parNom.values()].flatMap(s => [...s]))]
  for (let k = 0; k < tous.length; k += 150) {
    const ids = tous.slice(k, k + 150).map(q => `wd:${q}`).join(' ')
    const rows = await sparql(`SELECT ?i ?k ?v ?l WHERE { VALUES ?i { ${ids} }
      { ?i wdt:P31 ?v BIND("P31" AS ?k) OPTIONAL { ?v rdfs:label ?l FILTER(LANG(?l) IN ("en","fr")) } }
      UNION { ?i wdt:P106 ?v BIND("P106" AS ?k) OPTIONAL { ?v rdfs:label ?l FILTER(LANG(?l) IN ("en","fr")) } }
      UNION { ?i schema:description ?v BIND("desc" AS ?k) FILTER(LANG(?v) IN ("fr","en","de","nl","it","es")) }
      UNION { ?i wdt:P434 ?v BIND("musicbrainz" AS ?k) } UNION { ?i wdt:P213 ?v BIND("isni" AS ?k) }
      UNION { ?i wdt:P214 ?v BIND("viaf" AS ?k) } UNION { ?i wdt:P268 ?v BIND("bnf" AS ?k) } }`)
    for (const r of rows) {
      const i = qid(r.i.value)
      if (!fiches.has(i)) fiches.set(i, { id: i, P31: new Set(), texte: [], musicbrainz: new Set(), isni: new Set(), viaf: new Set(), bnf: new Set(), description: '' })
      const f = fiches.get(i), v = r.v.value
      if (r.k.value === 'P31') { f.P31.add(qid(v)); if (r.l) f.texte.push(r.l.value) }
      else if (r.k.value === 'P106') { if (r.l) f.texte.push(r.l.value) }
      else if (r.k.value === 'desc') { f.texte.push(v); if (!f.description || r.v['xml:lang'] === 'fr') f.description = v }
      else f[r.k.value].add(r.k.value === 'isni' ? v.replace(/\s/g, '') : v)
    }
    console.log(`  fiches ${Math.min(k + 150, tous.length)}/${tous.length}`)
  }
  // 3. Décision, entrée par entrée
  const resultats = [], controle = []
  for (const p of cibles) {
    const natures = [...(parNom.get(p.nom) || [])].map(i => fiches.get(i)).filter(Boolean)
      .filter(f => p.type === 'personne' ? f.P31.has('Q5') : f.P31.size > 0 && !f.P31.has('Q5'))
    const texteDe = f => plier(f.texte.join(' '))
    const retenus = natures.filter(f => roleConfirme(p, texteDe(f)))
    const musicaux = natures.filter(f => p.type === 'personne' ? MUSIQUE.test(texteDe(f)) : GROUPE.test(texteDe(f)))
    const ligne = { personne: p.id, nom: p.nom, type: p.type, roles: [...p.roles].join(' '), precisions: [...p.precisions].join(' ') }
    if (retenus.length === 1) {
      const f = retenus[0]
      resultats.push({ ...ligne, qid: f.id, description: f.description, musicbrainz: [...f.musicbrainz], isni: [...f.isni], viaf: [...f.viaf], bnf: [...f.bnf] })
    } else if (retenus.length > 1) controle.push({ ...ligne, raison: 'plusieurs fiches Wikidata possibles (homonymes)', candidats: retenus.map(f => f.id).join(' ') })
    else if (musicaux.length) controle.push({ ...ligne, raison: 'fiche musicale trouvée mais rôle non confirmé', candidats: musicaux.map(f => `${f.id} (${f.description})`).join(' ; ') })
  }
  // QID en double (deux entrées de Phono, ou une entrée et un compositeur déjà relié)
  const compte = new Map()
  for (const r of resultats) compte.set(r.qid, (compte.get(r.qid) || 0) + 1)
  const surs = []
  for (const r of resultats) {
    if (compte.get(r.qid) > 1) controle.push({ ...r, raison: 'même fiche Wikidata pour deux entrées de Phono', candidats: r.qid })
    else if (qidsExistants.has(r.qid)) controle.push({ ...r, raison: `fiche Wikidata déjà reliée à ${qidsExistants.get(r.qid)}`, candidats: r.qid })
    else surs.push(r)
  }
  fs.mkdirSync(SORTIE, { recursive: true })
  fs.writeFileSync(`${SORTIE}/wikidata-interpretes.json`, JSON.stringify({ surs, controle, cherches: cibles.length }, null, 1))
  console.log(`liens sûrs ${surs.length} · contrôle ${controle.length} · rien trouvé ${cibles.length - surs.length - controle.length}`)
}
main().catch(e => { console.error(e); process.exit(1) })
