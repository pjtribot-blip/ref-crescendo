// Étape 3 · MusicBrainz des disques critiqués : release, release group, code-barres, numéro de catalogue.
//
// Règle : « une absence vaut mieux qu'un faux lien ».
// 1. Dans la fin du cartouche, on relève les numéros candidats : code-barres (12 ou 13 chiffres)
//    et numéros de catalogue (« CDA68414 », « MIR 622 », « 8.505251 »…).
// 2. On cherche chaque candidat dans MusicBrainz (code-barres, puis numéro de catalogue).
// 3. Une release n'est retenue que si :
//    - son code-barres ou son numéro de catalogue est exactement le numéro publié (espaces, points
//      et tirets ignorés) ;
//    - le nom de son label figure dans le cartouche (sauf correspondance par code-barres) ;
//    - au moins un nom de son crédit d'artiste (compositeur ou interprète) figure dans le cartouche.
// 4. Une seule release retenue → release, release group, code-barres et catalogue (confiance « eleve »).
//    Plusieurs releases du même release group (pressages, pays) → release group seul.
//    Sinon → contrôle, aucun lien.
//
// Usage : node scripts/identifiants/musicbrainz-disques.mjs <dossier-donnees> <dossier-sortie> [--tout]
// Sans --tout : Millésimes puis Jokers. Reprise possible (cache des réponses dans le dossier de sortie).
import fs from 'fs'

const [DONNEES = '/private/tmp/claude-501/donnees-e1', SORTIE = 'sortie'] = process.argv.slice(2).filter(a => !a.startsWith('--'))
const TOUT = process.argv.includes('--tout')
const UA = 'catalogue-matcher/1.0 ( identifiants-disques@example.invalid )'
const sleep = ms => new Promise(r => setTimeout(r, ms))
fs.mkdirSync(SORTIE, { recursive: true })
const CACHE_F = `${SORTIE}/musicbrainz-cache.json`
const cache = fs.existsSync(CACHE_F) ? JSON.parse(fs.readFileSync(CACHE_F)) : {}

const plier = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim()
const compact = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '')

function cartouche(html) {
  return [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => m[1].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;|&#160;/g, ' ').replace(/&#8217;|&rsquo;/g, '’').replace(/&amp;/g, '&').replace(/&#8211;|&ndash;/g, '–')
    .replace(/&#8212;|&mdash;/g, '—').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).trim()).find(Boolean) || ''
}

/** Numéros candidats publiés en fin de cartouche, du dernier au premier. */
export function candidats(c) {
  const fin = c.slice(-220)
  const ean = [...fin.matchAll(/(?<![\d.])(\d{12,13})(?!\d)/g)].map(m => ({ type: 'barcode', valeur: m[1] }))
  const nets = fin
    .replace(/\b\d{1,3}\s*(?:h|’|'|′|:|\.)\s*\d{2}\s*(?:’’|''|″|"|min\.?)?/g, ' ')   // durées
    .replace(/(?<![\d\-./])(?:1[89]|20)\d{2}(?:\s*[-–/à]\s*(?:1[89]|20)?\d{2})?(?![\d\-./])/g, ' ')  // années
    .replace(/\b(?:BWV|FWV|HWV|TWV|SWV|ZWV|BuxWV|KV?|RV|D|S|Op|Hob|WoO|Wq|H|L|M)\s?\.?\s?\d[\d.\/:\-]*\b/g, ' ')  // catalogues d'œuvres
    .replace(/\b\d+\s*(?:CD|SACD|DVD|Blu-?ray|LP|disques?)\b/gi, ' ')
  const cat = []
  const re = /(?:\b[A-Z][A-Za-z]{0,7}[\s.\-]?)?\d[\d\s.\-\/]{1,14}\d(?:\s?[A-Z]{1,3}\b)?|\b[A-Z]{2,8}[\s.\-]?\d{2,8}\b/g
  for (const m of nets.matchAll(re)) {
    const v = m[0].trim().replace(/[\s.\-\/]+$/, '')
    const k = compact(v)
    if (k.length < 4 || /^\d{12,13}$/.test(k) || !/\d/.test(k)) continue
    if (/^\d{1,4}$/.test(k)) continue
    cat.push({ type: 'catno', valeur: v })
    // « Decca 483 1148 », « Alpha 1166 » : le mot de tête est peut-être le label, on essaie aussi sans lui
    const sans = v.match(/^[A-Z][a-z]{2,}[\s.\-]+(\d[\s\S]*)$/)
    if (sans && compact(sans[1]).length >= 4) cat.push({ type: 'catno', valeur: sans[1].trim() })
  }
  return [...ean, ...cat.reverse()].filter((x, i, a) => a.findIndex(y => compact(y.valeur) === compact(x.valeur)) === i).slice(0, 4)
}

async function mb(champ, valeur) {
  const q = `${champ}:"${valeur.replace(/"/g, '')}"`
  if (cache[q]) return cache[q]
  for (let essai = 0; essai < 12; essai++) {
    await sleep(1100)
    let r
    try { r = await fetch(`https://musicbrainz.org/ws/2/release/?query=${encodeURIComponent(q)}&fmt=json&limit=25`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) }) }
    catch { await sleep(10000 * (essai + 1)); continue } // coupure réseau : on réessaie
    if (r.ok) {
      const j = await r.json()
      if (j.releases) {
        cache[q] = j.releases.map(x => ({ id: x.id, titre: x.title, barcode: x.barcode || null, rg: x['release-group']?.id,
          labels: (x['label-info'] || []).map(l => ({ nom: l.label?.name || '', catno: l['catalog-number'] || '' })),
          artistes: (x['artist-credit'] || []).map(a => a.name || a.artist?.name).filter(Boolean) }))
        return cache[q]
      }
    }
    await sleep(3000 * (essai + 1))
  }
  throw new Error('MusicBrainz indisponible')
}

const VARIOUS = /^(various artists|divers|artistes divers)$/i
function verifier(rel, cand, cPlie) {
  const numeroOk = cand.type === 'barcode' ? rel.barcode === cand.valeur : rel.labels.some(l => compact(l.catno) === compact(cand.valeur))
  if (!numeroOk) return false
  if (cand.type === 'catno' && !rel.labels.some(l => compact(l.catno) === compact(cand.valeur) && l.nom && plier(l.nom).split(' ').filter(w => w.length >= 3 && !/^(records?|music|classics?|label|editions?|the)$/.test(w)).some(w => cPlie.includes(w)))) return false
  const noms = rel.artistes.filter(a => !VARIOUS.test(a)).map(plier).filter(a => a.length >= 4)
  return noms.some(a => ` ${cPlie} `.includes(` ${a} `) || ` ${cPlie} `.includes(` ${a.split(' ').pop()} `) && a.split(' ').pop().length >= 5)
}

async function main() {
  const posts = new Map(fs.readdirSync(`${DONNEES}/wp`).filter(f => f.endsWith('.json')).flatMap(f => JSON.parse(fs.readFileSync(`${DONNEES}/wp/${f}`))).map(p => [p.slug, p]))
  const dist = JSON.parse(fs.readFileSync(`${DONNEES}/export.json`)).albums
  const ordre = [...dist.filter(a => a.millesime_annee).map(a => a.id), ...dist.filter(a => !a.millesime_annee).map(a => a.id)]
  if (TOUT) for (const s of posts.keys()) if (!ordre.includes(s)) ordre.push(s)
  const distinction = new Map(dist.map(a => [a.id, a.millesime_annee ? `Millésime ${a.millesime_annee}` : 'Joker']))

  const surs = [], groupes = [], controle = []
  let n = 0
  for (const id of ordre) {
    const p = posts.get(id); if (!p) continue
    if (++n % 50 === 0) { console.log(`  ${n}/${ordre.length}`); fs.writeFileSync(CACHE_F, JSON.stringify(cache)) }
    const c = cartouche(p.content.rendered), cPlie = plier(c)
    const cands = candidats(c)
    const ligne = { critique: id, distinction: distinction.get(id) || '', lien: p.link, numeros: cands.map(x => x.valeur).join(' | '), fin: c.slice(-120).replace(/\s+/g, ' ') }
    if (!cands.length) { controle.push({ ...ligne, raison: 'aucun numéro lisible dans le cartouche' }); continue }
    let retenues = [], cand = null
    for (const x of cands) {
      const rels = await mb(x.type, x.valeur)
      retenues = rels.filter(r => verifier(r, x, cPlie))
      if (retenues.length) { cand = x; break }
    }
    if (!retenues.length) { controle.push({ ...ligne, raison: 'absent de MusicBrainz ou non confirmé (label, artistes)' }); continue }
    const rgs = [...new Set(retenues.map(r => r.rg))]
    if (retenues.length === 1) {
      const r = retenues[0]
      const li = r.labels.find(l => compact(l.catno) === compact(cand.valeur)) || r.labels[0] || {}
      surs.push({ critique: id, release: r.id, release_group: r.rg, barcode: r.barcode, catalogue: li.catno || null, label: li.nom || null, par: cand.type, titre_mb: r.titre })
    } else if (rgs.length === 1) {
      groupes.push({ critique: id, release_group: rgs[0], releases: retenues.length, par: cand.type, numero: cand.valeur, titre_mb: retenues[0].titre })
    } else controle.push({ ...ligne, raison: `plusieurs disques MusicBrainz différents pour ce numéro (${rgs.length})` })
  }
  fs.writeFileSync(CACHE_F, JSON.stringify(cache))
  fs.writeFileSync(`${SORTIE}/musicbrainz-disques.json`, JSON.stringify({ surs, groupes, controle, cherches: n }, null, 1))
  console.log(`release sûre ${surs.length} · release group seul ${groupes.length} · contrôle ${controle.length} (sur ${n})`)
}
if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { fs.writeFileSync(CACHE_F, JSON.stringify(cache)); console.error(e); process.exit(1) })
