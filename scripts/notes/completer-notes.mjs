// Étape 2 : compléter albums.notes à partir des critiques publiées sur crescendo-magazine.be.
//
// Règles :
// - seules les critiques dont albums.notes est vide reçoivent des notes ; une note déjà en base
//   n'est jamais réécrite (les écarts sont seulement signalés) ;
// - une note n'est écrite que si sa lecture est sûre : valeur de 0,5 à 10 (ou fourchette « 8-10 »
//   telle que publiée), aucun chiffre collé derrière, tous les critères nommés dans la ligne lus ;
// - note absente : rien n'est écrit (jamais de zéro) ; un « 0 » publié part au contrôle ;
// - tout cas douteux part au contrôle (fichier CSV produit par le programme).
//
// Usage : node scripts/notes/completer-notes.mjs [--ecrire] [--sortie dossier]
// Sans --ecrire : essai à blanc, rien n'est modifié.
import fs from 'fs'
import { createClient } from '@supabase/supabase-js'

const ECRIRE = process.argv.includes('--ecrire')
const iSortie = process.argv.indexOf('--sortie')
const SORTIE = iSortie > 0 ? process.argv[iSortie + 1] : 'controle'
const API = 'https://www.crescendo-magazine.be/wp-json/wp/v2'
const sleep = ms => new Promise(r => setTimeout(r, ms))

// Même lecture que l'import horaire (scripts/scraper-crescendo.js)
const src = fs.readFileSync(new URL('../scraper-crescendo.js', import.meta.url), 'utf8')
const parseNotes = new Function(src.slice(src.indexOf('const CRIT ='), src.indexOf('const ROLES =')) + '; return parseNotes')()

const CRITERES = { son: /\bSon\b/, livret: /\b(Livret|Notice|Textes?)\b/i, 'répertoire': /\bR[ée]pertoire\b/i, 'interprétation': /\bInterpr[ée]tation\b/i }
const VALEUR = /^(?:(?:10|[1-9])(?:\.\d)?|0\.5)(?:-(?:10|[1-9])(?:\.\d)?)?$/
function texte(html) {
  return String(html || '').replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—')
    .replace(/&nbsp;|&#160;| /g, ' ').replace(/&amp;/g, '&').replace(/<[^>]+>/g, '\n')
}
/** { notes } si la lecture est sûre, sinon { raison, ligne } ; null si la critique ne publie pas de notes. */
export function lireNotesSures(html) {
  const notes = parseNotes(html)
  const t = texte(html)
  const m = t.match(/\bSon\s*:?\s*\d[^\n]*/)
  const ligne = (m?.[0] || '').trim()
  // suite de la ligne coupée par un retour (« Répertoire : 1 » puis « 0 – Interprétation 10 »)
  const suite = m ? t.slice(m.index + m[0].length).replace(/^\s+/, '').split('\n')[0] : ''
  if (!notes) return ligne && /\b(Livret|Notice|R[ée]pertoire|Interpr)/i.test(ligne) ? { raison: 'ligne de notes non lue', ligne } : null
  for (const [cle, v] of Object.entries(notes)) {
    if (!VALEUR.test(v)) return { raison: `valeur inhabituelle (${cle} : ${v})`, ligne, notes }
    const [a, b] = v.split('-').map(Number)
    if (b !== undefined && !(a < b)) return { raison: `fourchette inhabituelle (${cle} : ${v})`, ligne, notes }
  }
  for (const [cle, re] of Object.entries(CRITERES)) if (re.test(ligne) && !(cle in notes)) return { raison: `critère nommé mais non lu (${cle})`, ligne, notes }
  if (/^(\d|Son\b|Livret|Notice|R[ée]pertoire|Interpr)/i.test(suite)) return { raison: 'ligne de notes coupée', ligne: ligne + ' ⏎ ' + suite, notes }
  // chiffre collé derrière une valeur (« Répertoire : 1  0 »)
  if (/\b(?:Son|Livret|Notice|Textes?|R[ée]pertoire|Interpr[ée]tation)\s*:?\s*\d{1,2}(?:[.,]\d)?\s+\d/i.test(ligne)) return { raison: 'chiffre isolé après une note', ligne, notes }
  return { notes }
}

async function wordpress() {
  const posts = []
  for (let page = 1; ; page++) {
    const r = await fetch(`${API}/posts?categories=10&per_page=100&page=${page}&_fields=slug,link,content`, { headers: { 'User-Agent': 'phono-crescendo' } })
    if (r.status === 400) break
    if (!r.ok) throw new Error(`WordPress page ${page} : ${r.status}`)
    const lot = await r.json()
    if (!lot.length) break
    posts.push(...lot)
    await sleep(300)
  }
  return posts
}

async function main() {
  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY)
  const base = new Map()
  for (let de = 0; ; de += 1000) {
    const { data, error } = await supabase.from('albums').select('id, notes').range(de, de + 999)
    if (error) throw error
    for (const a of data) base.set(a.id, a.notes)
    if (data.length < 1000) break
  }
  const posts = await wordpress()
  console.log(`Base : ${base.size} critiques · WordPress : ${posts.length} critiques`)

  const aEcrire = [], controle = [], ecarts = []
  const bilan = { deja_en_base: 0, sans_notes_publiees: 0, a_completer: 0, controle: 0, absentes_de_la_base: 0, ecarts_signales: 0 }
  for (const p of posts) {
    if (!base.has(p.slug)) { bilan.absentes_de_la_base++; continue }
    const enBase = base.get(p.slug)
    const plein = enBase && typeof enBase === 'object' && Object.keys(enBase).length > 0
    const lu = lireNotesSures(p.content.rendered)
    if (plein) {
      bilan.deja_en_base++
      if (lu?.notes && !lu.raison && JSON.stringify(lu.notes) !== JSON.stringify(enBase)) { bilan.ecarts_signales++; ecarts.push([p.slug, p.link, JSON.stringify(enBase), JSON.stringify(lu.notes)]) }
      continue
    }
    if (!lu) { bilan.sans_notes_publiees++; continue }
    if (lu.raison) { bilan.controle++; controle.push([p.slug, p.link, lu.raison, lu.ligne]); continue }
    bilan.a_completer++; aEcrire.push({ id: p.slug, notes: lu.notes })
  }
  console.log(bilan)

  const csv = rows => rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n') + '\n'
  fs.mkdirSync(SORTIE, { recursive: true })
  fs.writeFileSync(`${SORTIE}/etape2-notes-controle.csv`, csv([['critique', 'lien', 'raison', 'ligne publiee'], ...controle]))
  fs.writeFileSync(`${SORTIE}/etape2-notes-ecarts.csv`, csv([['critique', 'lien', 'notes en base', 'notes publiees'], ...ecarts]))
  fs.writeFileSync(`${SORTIE}/etape2-notes-a-ecrire.json`, JSON.stringify(aEcrire, null, 1))

  let ecrites = 0
  if (ECRIRE) {
    for (const { id, notes } of aEcrire) {
      // garde-fou : n'écrit que si la base est toujours vide pour cette critique
      const { data, error } = await supabase.from('albums').update({ notes }).eq('id', id).is('notes', null).select('id')
      if (error) throw error
      if (data.length) ecrites++
      else {
        const { data: d2, error: e2 } = await supabase.from('albums').update({ notes }).eq('id', id).eq('notes', '{}').select('id')
        if (e2) throw e2
        ecrites += d2.length
      }
    }
  }
  const resume = `## Étape 2 · notes ${ECRIRE ? '(écriture)' : '(essai à blanc)'}\n\n| | |\n|---|---|\n` +
    Object.entries(bilan).map(([k, v]) => `| ${k.replace(/_/g, ' ')} | ${v} |`).join('\n') + (ECRIRE ? `\n| notes écrites | ${ecrites} |` : '') + '\n'
  console.log(resume)
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, resume)
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e); process.exit(1) })
