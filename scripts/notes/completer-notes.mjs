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
import { verifierNotes } from './notes-sures.mjs'

const ECRIRE = process.argv.includes('--ecrire')
const iSortie = process.argv.indexOf('--sortie')
const SORTIE = iSortie > 0 ? process.argv[iSortie + 1] : 'controle'
const API = 'https://www.crescendo-magazine.be/wp-json/wp/v2'
const sleep = ms => new Promise(r => setTimeout(r, ms))

// Même lecture que l'import horaire (scripts/scraper-crescendo.js)
const src = fs.readFileSync(new URL('../scraper-crescendo.js', import.meta.url), 'utf8')
const parseNotes = new Function(src.slice(src.indexOf('const CRIT ='), src.indexOf('const ROLES =')) + '; return parseNotes')()

export const lireNotesSures = html => verifierNotes(html, parseNotes(html))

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
