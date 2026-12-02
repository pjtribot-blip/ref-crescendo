// scraper-crescendo.js v4.1 — intègre normalizeLabel depuis labels-whitelist.js
//
// Usage :
//   SUPABASE_URL=... SUPABASE_SERVICE_KEY=... node scraper-crescendo.js
//
// Options :
//   --pages 520       nombre de pages max (défaut: 520)
//   --start 22        reprendre depuis la page 22 (défaut: 1)
//   --dry-run         sans insertion Supabase
//
// Dépendances : npm install @supabase/supabase-js node-html-parser

import { createClient } from '@supabase/supabase-js'
import { parse } from 'node-html-parser'
import { normalizeLabel } from './labels-whitelist.js'
import { parseCartoucheAncien, texteCartouche, compositeursParDates, labelEnFin } from './cartouche-ancien.js'
import { lireSignature } from './personnes/critiques.mjs'

// TODO : chroniques groupées (plusieurs albums/labels dans un même article)
// Cas non traité : un seul label est retenu par `normalizeLabel` et écrit en
// base, les autres sont perdus. À adresser dans une passe ultérieure — par
// exemple en stockant un tableau de labels détectés ou en créant une relation
// albums ↔ labels many-to-many. Hors scope de la passe 1.

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY
const API = 'https://www.crescendo-magazine.be/wp-json/wp/v2'
const CATEGORY_ID = 10
const PER_PAGE = 10
const PAUSE_BETWEEN_PAGES = 3000
const PAUSE_BETWEEN_ARTICLES = 400
const MAX_RETRIES = 5
const RETRY_DELAY = 10000

const args = process.argv.slice(2)
const DRY_RUN = args.includes('--dry-run')
const pagesIdx = args.indexOf('--pages')
const startIdx = args.indexOf('--start')
const MAX_PAGES = pagesIdx >= 0 ? parseInt(args[pagesIdx + 1]) : 520
const START_PAGE = startIdx >= 0 ? parseInt(args[startIdx + 1]) : 1

const supabase = DRY_RUN ? null : createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

async function fetchJSON(url, attempt = 1) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'ref-crescendo-bot/1.0' } })
    if (res.status === 503) {
      if (attempt <= MAX_RETRIES) {
        console.log(`  ⚠ 503 — attente ${RETRY_DELAY/1000}s puis retry ${attempt}/${MAX_RETRIES}`)
        await sleep(RETRY_DELAY * attempt)
        return fetchJSON(url, attempt + 1)
      }
      throw new Error(`HTTP 503 après ${MAX_RETRIES} tentatives`)
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  } catch (err) {
    if (attempt <= MAX_RETRIES && err.message.includes('503')) {
      await sleep(RETRY_DELAY * attempt)
      return fetchJSON(url, attempt + 1)
    }
    throw err
  }
}

async function fetchHTML(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'ref-crescendo-bot/1.0' } })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return parse(await res.text())
}

function cleanComposerName(raw) {
  if (!raw) return null
  let name = raw
    .replace(/\s*\([\d\w\s\-–°?c\.]+\)/g, '')
    .replace(/\s*\[.*?\]/g, '')
    .replace(/\s+v\.\s*$/, '')
    .replace(/\s+c\.\s*$/, '')
    .replace(/[*°†]+/g, '')
    .trim()

  if (name.length < 3) return null
  if (name.length > 60) return null
  if (/^\d/.test(name)) return null
  if (/[.,:;!?]/.test(name)) return null
  if (/\b(pour|avec|et|de la|du|au|les|des|son|sa|ses)\b/i.test(name) && name.split(' ').length > 3) return null
  if (/\b(sonate|concerto|symphonie|suite|quatuor|trio|duo|air|messe|requiem|cantate|fugue|prélude|fantaisie)\b/i.test(name)) return null
  if (/\b(soprano|ténor|alto|baryton|basse|piano|violon|violoncelle|flûte|hautbois|cor|trompette)\b/i.test(name)) return null
  if (/\b(orchestre|ensemble|quartet|quintet|sextet)\b/i.test(name.toLowerCase())) return null
  if (/\b(livret|texte|notice|anglais|français|allemand|aussi|disponible)\b/i.test(name)) return null

  return name
}

function parseHeader(text) {
  const result = { title: null, composers: [], label: null, duration: null, recording_date: null }
  if (!text) return result

  const titleMatch = text.match(/\*{1,3}([^*]+)\*{1,3}/)
  if (titleMatch) result.title = titleMatch[1].trim().replace(/[.*]$/, '')

  const durMatch = text.match(/(\d{1,3}['′']\s*\d{2}['″′'']{1,2}|\d+h\d+)/)
  if (durMatch) result.duration = durMatch[1]

  const dateMatch = text.match(/(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\s+(\d{4})/i)
  if (dateMatch) result.recording_date = `${dateMatch[1]} ${dateMatch[2]}`

  const composers = new Set()

  const compMatch = text.match(/[ŒO]uvres?\s+de\s+([^.;\n]{5,300})/i)
  if (compMatch) {
    compMatch[1]
      .split(/[,;]\s*(?:et\s+)?/)
      .map(c => cleanComposerName(c))
      .filter(Boolean)
      .forEach(c => composers.add(c))
  }

  // « Prénom [particule] Nom : » — lettres Unicode (ē, ř, ł, ż…) et particules
  // minuscules (van, de, von, d’…) acceptées, pour ne plus produire
  // « van Beethoven », « ēteris Vasks » ou « yna Bacewicz ».
  const compPattern2 = /(?<!\p{L})(\p{Lu}[\p{L}'’\-]+(?:\s+(?:(?:van|von|de|der|den|del|della|di|da|du|des|la|le|dit)\s+)*(?:d['’])?\p{Lu}[\p{L}'’\-]+)+)\s*(?:\([\d\w\s\-–°?c\.]+\))?\s*:/gu
  let m
  while ((m = compPattern2.exec(text)) !== null) {
    const name = cleanComposerName(m[1])
    if (name) composers.add(name)
  }

  result.composers = [...composers].slice(0, 10)

  // === EXTRACTION LABEL BRUT (v4) ===
  let rawLabel = null

  // Tentative 1 : pattern "– LabelName CODE123"
  const labelMatch = text.match(/[-–]\s*([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s&']+?)\s+[A-Z]{1,5}[\s\-]?\d/u)
  if (labelMatch) {
    const candidate = labelMatch[1].trim()
    if (!candidate.includes(' ') || candidate.split(' ').length <= 3) {
      rawLabel = candidate
    }
  }

  // Tentative 2 : dernier segment avant fin
  if (!rawLabel) {
    const segments = text.split(/\.\s+/)
    for (let i = segments.length - 1; i >= 0; i--) {
      const s = segments[i].trim().replace(/[.*]$/, '')
      if (
        s.length > 1 && s.length < 40 &&
        !s.includes(',') &&
        !/^\d/.test(s) &&
        /[A-Za-z]/.test(s) &&
        !/\b(livret|texte|notice|anglais|français|allemand|aussi|disponible|blu.ray)\b/i.test(s) &&
        !/^(Bernadette|Jean|Pierre|Marie|François|Philippe|Alain|Bernard|Guy|Axel|Carlo)/i.test(s)
      ) {
        rawLabel = s; break
      }
    }
  }

  // === VALIDATION PAR WHITELIST (v4.1) ===
  // normalizeLabel retourne null si le candidat n'est pas un vrai label
  // → évite d'écrire des parasites en base
  result.label = normalizeLabel(rawLabel)

  return result
}

// Notes et interprètes : extraction mise au point sur 50 critiques de 2020 à 2026
// (notes lues sur 45, les 5 autres n'en portent pas ; interprètes lus sur 47).
// Écritures de la notation rencontrées : « Son : 9 – Livret : 8 – … », « Son 8 — Livret 9 — … »,
// « Son : 9   Notice : 10   Répertoire : 10 … » (sans séparateur), « Son 8 - Livret 9 – Répertoire 10- … ».
const CRIT = { son: 'Son', livret: '[Ll]ivret|[Nn]otice|[Tt]extes?', 'répertoire': '[Rr]épertoire', 'interprétation': '[Ii]nterprétation' }
const TOUS = Object.values(CRIT).join('|')
const NUM = '\\d{1,2}(?:[.,]\\d)?(?:\\s*[–\\-]\\s*\\d{1,2})?'
function parseNotes(html) {
  const texte = String(html || '')
    .replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—').replace(/&nbsp;|&#160;| /g, ' ')
    .replace(/<[^>]+>/g, '\n')
  const ligne = texte.match(new RegExp(`\\bSon\\s*:?\\s*${NUM}\\s*[–—\\-,;|/·]?\\s*(?:${TOUS})\\s*:?\\s*\\d[^\\n]*`, 'u'))
  if (!ligne) return null
  const notes = {}
  for (const [cle, motif] of Object.entries(CRIT)) {
    const m = ligne[0].match(new RegExp(`(?:${motif})\\s*:?\\s*(${NUM})(?=\\s*(?:[–—\\-,;|/·]|${TOUS}|$|\\p{L}))`, 'iu'))
    if (m) notes[cle] = m[1].replace(/\s+/g, '').replace('–', '-').replace(',', '.')
  }
  return Object.keys(notes).length ? notes : null
}

const ROLES = /\b(direction|dir\.|chef|soprano|mezzo|alto|contralto|contre-ténor|ténor|baryton|basse|piano|pianoforte|violon|violoncelle|contrebasse|flûte|hautbois|clarinette|basson|cor|trompette|trombone|harpe|orgue|clavecin|guitare|luth|théorbe|viole|percussions?|accordéon|récitant|cornet|violone)\b/i
const ENSEMBLE = /\b(Orchestr|Orquest|Orkest|Philharmon|Symphon|Sinfon|Ensemble|Quatuor|Quartet|Trio|Ch[oœ]ur|Choir|Chor|Coro|Consort|Kammer|Akademie|Cap+ella|Baroque|Solistes|Soloists|Singers|Voices|Players|Collegium|Musici|Band)/
const REJET = /^(Livret|Livre|Notice|Textes?|Œuvres|CD|SACD|DVD|Blu-?ray|Enregistr|Premi[eè]re|Version|Transcription|Arrangement|Int[ée]grale|Extraits?|Volume|Vol\.|Live)\b|\bpour\b|éditeur|[ÉE]ditions?\b/i
const DIRECTION = /^(?:sous la direction de|direction(?: musicale)?|dir\.|chef d['’]orchestre|chef)\s*:?\s+(?=\p{Lu})/iu
// « Jeff COHEN » → « Jeff Cohen » ; les sigles d'ensembles (OBC, NDR, SWR…) restent tels quels
const SIGLES = /^(RIAS|RTBF|RTVE|ORTF|BBCSO|ASMF|ONDIF)$/
const nomPropre = s => s.replace(/\b(\p{Lu})(\p{Lu}{3,})\b/gu, (m, a, b) => SIGLES.test(m) ? m : a + b.toLowerCase())
const DATES = /\([^()\d]{0,4}(?:\d{4}[^()]{0,14}|\d{2}\s*[-–]\s*)\)/g

// Interprètes tirés du cartouche (premier paragraphe non vide de la critique, avant <!--more-->).
// Le cartouche suit : titre et compositeurs (dates) : œuvres en italique. Interprètes, rôles. Année – durée – livret – label.
// On prend ce qui se trouve entre les dernières dates de compositeur et la première mention d'année, de durée ou de livret.
function parseInterpretes(html, estLabel = () => false) {
  const avant = String(html || '').split('<!--more-->')[0]
  const p = [...avant.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => m[1]).find(x => x.replace(/<[^>]+>|&nbsp;/g, '').trim())
  if (!p) return []
  const h = p.replace(/&nbsp;|&#160;| /g, ' ').replace(/&amp;/g, '&').replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—').replace(/&#8217;|&rsquo;/g, '’')
  if (h.replace(/<[^>]+>/g, '').length > 1800) return []
  const dates = [...h.matchAll(DATES)]
  const ems = [...h.matchAll(/<\/(?:em|i)>(?:<\/[a-z]+>)*\s*[.;]/g)]
  const emsTous = [...h.matchAll(/<\/(?:em|i)>/g)]
  const debut = dates.length ? dates[dates.length - 1].index + dates[dates.length - 1][0].length
    : ems.length ? ems[ems.length - 1].index : emsTous.length ? emsTous[emsTous.length - 1].index : -1
  if (debut < 0) return []
  const oeuvresEnClair = /^\s*(?:<\/[a-z]+>\s*)*:\s*(?!<(?:em|i)\b)(?:<(?!em|i\b)[^>]+>\s*)*[^<\s]/.test(h.slice(debut))
  let t = h.slice(debut).replace(/<(em|i)\b[^>]*>[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()
  t = t.replace(/^[:.;,\s]+/, '')
  const fins = [
    t.search(/(?:^|[.;,]\s+)(?:[a-zéû]+\s+)?(?:19|20)\d{2}(?:\s*(?:[-–/]|et)\s*(?:19|20)?\d{2,4})?\s*(?:[.–—-]|$)/),
    t.search(/\b(?:TT\s*)?\d{1,3}\s?[’'′]\s?\d{2}/), t.search(/\b(?:Livret|Notice|Textes? de présentation)\b/), t.search(/\b\d{1,2}\s*(?:CD|SACD|DVD)\b/),
  ].filter(i => i >= 0)
  if (fins.length) t = t.slice(0, Math.min(...fins) + 1)
  const out = []
  t.split(/\s*[.;]\s+|\s*;\s*|\.\s*$/).forEach((clause, rang) => {
    if (!clause.trim()) return
    if (oeuvresEnClair && rang === 0 && !ROLES.test(clause) && !ENSEMBLE.test(clause)) return
    for (let nom of clause.split(/\s*[,:]\s*|\s+et\s+(?=\p{Lu}\p{L}+\s+\p{Lu})/u)) {
      nom = nom.trim().replace(DIRECTION, '').replace(/^[–—-]\s*/, '').trim()
      if (!nom || !/^\p{Lu}/u.test(nom) || /\d/.test(nom) || nom.length > 60 || nom.length < 4 || REJET.test(nom)) continue
      if (!ENSEMBLE.test(nom) && nom.split(' ').length < 2 && !(nom === clause.trim() && nom.length >= 6)) continue
      out.push(nomPropre(nom))
    }
  })
  // Le dernier nom relevé est parfois le label (« … Pablo Heras-Casado. Harmonia Mundi, 2019 ») : on l'écarte
  if (out.length > 1 && estLabel(out[out.length - 1])) out.pop()
  return [...new Set(out)].slice(0, 40)
}

async function enrichFromArticle(url) {
  try {
    const doc = await fetchHTML(url)
    const img = doc.querySelector('img.wp-post-image')
             || doc.querySelector('.content img')
             || doc.querySelector('.entry-content img')
    const coverUrl = img?.getAttribute('src') || null
    const tags = [...doc.querySelectorAll('a[rel="tag"]')].map(a => a.text.trim()).filter(Boolean)
    return { coverUrl, tags }
  } catch { return { coverUrl: null, tags: [] } }
}

async function processPost(post) {
  const url = post.link
  const articleTitle = post.title?.rendered?.replace(/&amp;/g, '&').replace(/<[^>]+>/g, '') || ''
  const htmlContent = post.content?.rendered || ''
  const excerptHtml = post.excerpt?.rendered || ''
  const doc = parse(htmlContent)
  const paragraphs = doc.querySelectorAll('p')
  const headerText = paragraphs[0]?.text?.trim() || parse(excerptHtml).text?.trim()
  const header = parseHeader(headerText)
  const notes = parseNotes(htmlContent)
  let interpretes = parseInterpretes(htmlContent, n => !!normalizeLabel(n))
  const { coverUrl, tags } = await enrichFromArticle(url)

  // Passe 1 (priorité 1) : si parseHeader n'a rien trouvé, on tente une
  // extraction via les tags WordPress. `enrichFromArticle` a déjà récupéré
  // les `<a rel="tag">` de l'article — gratuit à tester.
  let resolvedLabel = header.label
  if (!resolvedLabel && Array.isArray(tags)) {
    for (const tag of tags) {
      const normalized = normalizeLabel(tag)
      if (normalized) {
        resolvedLabel = normalized
        break
      }
    }
  }

  // Critiques de 2012 à 2018 : cartouche en lignes (<br>) dans le premier paragraphe, que les lectures
  // ci-dessus ne reconnaissent pas. On ne comble que ce qui manque.
  const ancien = parseCartoucheAncien(htmlContent, normalizeLabel)
  if (ancien) {
    if (!header.composers.length) header.composers = ancien.composers
    if (!interpretes.length) interpretes = ancien.interpretes
    if (!resolvedLabel) resolvedLabel = ancien.label
  }
  // Toutes époques : compositeurs repérés par leurs dates, label lu en fin de cartouche
  const cartouche = texteCartouche(htmlContent)
  if (!header.composers.length) header.composers = compositeursParDates(cartouche)
  if (!resolvedLabel) resolvedLabel = labelEnFin(cartouche, normalizeLabel)

  return {
    id: post.slug,
    title: header.title || articleTitle,
    article_title: articleTitle,
    composers: header.composers,
    label: resolvedLabel,
    duration: header.duration,
    recording_date: header.recording_date,
    author: null,
    published_at: post.date || null,
    cover_url: coverUrl,
    critique_url: url,
    notes,
    interpretes,
    tags,
    header_raw: headerText,
    source: 'crescendo',
    _signature: lireSignature(htmlContent), // contrôle seulement, non écrit en base
  }
}

// Récupère les données existantes en batch pour éviter N+1 queries
async function getExistingData(ids) {
  const { data } = await supabase
    .from('albums')
    .select('id, label, cover_url, composers')
    .in('id', ids)
  return data ? Object.fromEntries(data.map(d => [d.id, d])) : {}
}

// Noms de référence (compositeurs.name), chargés une fois par exécution.
// Mêmes règles que supabase/migrations/20261010000000_normalize_composer_names.sql :
// casse, accents et espaces ignorés, ou fin du nom (« van Beethoven »),
// ou première lettre perdue (« ēteris Vasks ») — seulement si un seul
// compositeur correspond. Sinon le nom extrait est gardé tel quel.
const plier = s => s.replace(/\u00a0/g, ' ').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/ł/g, 'l')
  .replace(/\s+/g, ' ').trim()
let referenceNames = null
async function loadReferenceNames() {
  if (referenceNames) return referenceNames
  const { data, error } = await supabase.from('compositeurs').select('name')
  if (error) console.error('  ✗ compositeurs:', error.message)
  referenceNames = (data || []).map(c => ({ name: c.name, plie: plier(c.name) }))
  return referenceNames
}

// Noms seuls trop ambigus pour être rattachés automatiquement
const AMBIGUOUS_COMPOSERS = new Set(['Strauss', 'Martin', 'Couperin', 'Caccini'])

function canonicalComposer(raw, refs) {
  const name = raw.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim()
  if (AMBIGUOUS_COMPOSERS.has(name) || refs.some(r => r.name === name)) return name
  const p = plier(name)
  const hits = refs.filter(r =>
    r.plie === p || r.plie.endsWith(' ' + p) ||
    (p.length >= 6 && r.plie.length === p.length + 1 && r.plie.endsWith(p)))
  return hits.length === 1 ? hits[0].name : name
}

// Nouvelles critiques arrivées sans signature reconnue (rapport en fin d'import)
const sansSignature = []
async function signalerSansSignature() {
  if (!sansSignature.length) return
  const lignes = sansSignature.map(c => `- ${c.url}${c.lue ? ` (nom lu : « ${c.lue} », non reconnu)` : ''}`)
  console.log(`\n⚠ ${sansSignature.length} nouvelle(s) critique(s) sans signature reconnue :\n${lignes.join('\n')}`)
  // Annotation visible dans l'onglet Actions de GitHub, et résumé de l'exécution
  for (const c of sansSignature) console.log(`::warning title=Critique sans signature::${c.url}`)
  if (process.env.GITHUB_STEP_SUMMARY) {
    const { appendFileSync } = await import('node:fs')
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Critiques sans signature\n\n${lignes.join('\n')}\n`)
  }
}

async function upsertAlbums(albums) {
  // Récupérer les données existantes en une seule requête
  const ids = albums.map(a => a.id)
  const existing = await getExistingData(ids)
  const refs = await loadReferenceNames()

  // Préserver label, cover_url et composers si déjà renseignés en base
  // (la base a été nettoyée en v3.2, donc les labels existants sont tous valides ;
  // les noms de compositeurs ont été normalisés le 2026-10-11 et ne doivent pas
  // être réécrits par l'extraction brute à chaque passage horaire)
  const toUpsert = albums.map(({ _signature, ...album }) => {
    const ex = existing[album.id]
    // Nouvelle critique sans signature reconnue : signalée (la signature fait foi pour l'auteur)
    if (!ex && _signature && !['reconnue', 'redaction'].includes(_signature.statut)) {
      sansSignature.push({ id: album.id, url: album.critique_url, lue: _signature.lue })
    }
    if (ex) {
      if (ex.label) album.label = ex.label
      if (ex.cover_url) album.cover_url = ex.cover_url
    }
    if (ex?.composers?.length) album.composers = ex.composers
    else album.composers = [...new Set((album.composers || []).map(c => canonicalComposer(c, refs)))]
    return album
  })

  let { error } = await supabase.from('albums').upsert(toUpsert, { onConflict: 'id' })
  // Tant que la colonne albums.interpretes n'existe pas (migration 20261201000000), on écrit sans elle
  if (error && /interpretes/.test(error.message)) {
    console.log('  ⚠ colonne interpretes absente : écriture sans les interprètes')
    ;({ error } = await supabase.from('albums').upsert(toUpsert.map(({ interpretes, ...reste }) => reste), { onConflict: 'id' }))
  }
  if (error) console.error('  ✗ Supabase:', error.message)
  else console.log(`  ✓ ${toUpsert.length} albums insérés/mis à jour`)
}

async function main() {
  console.log(`🎵 Scraper Crescendo v4.1 (whitelist-validated) — ${DRY_RUN ? 'DRY RUN' : 'PRODUCTION'}`)
  console.log(`   Pages ${START_PAGE} → ${START_PAGE + MAX_PAGES - 1} | Pause ${PAUSE_BETWEEN_PAGES/1000}s/page\n`)
  const allArticles = []

  for (let page = START_PAGE; page < START_PAGE + MAX_PAGES; page++) {
    const url = `${API}/posts?categories=${CATEGORY_ID}&per_page=${PER_PAGE}&page=${page}&_fields=id,slug,title,date,link,content,excerpt`
    console.log(`\n→ Page ${page}`)
    let posts
    try {
      posts = await fetchJSON(url)
    } catch (err) {
      console.error(`  ✗ Abandon page ${page}: ${err.message}`)
      break
    }
    if (!posts.length) { console.log('  Fin des résultats'); break }
    console.log(`  ${posts.length} articles`)

    for (const post of posts) {
      process.stdout.write(`  → ${post.slug.slice(0, 50)}... `)
      const article = await processPost(post)
      allArticles.push(article)
      console.log(`✓`)
      await sleep(PAUSE_BETWEEN_ARTICLES)
    }

    if (!DRY_RUN && allArticles.length > 0) {
      await upsertAlbums([...allArticles])
      allArticles.length = 0
    }

    await sleep(PAUSE_BETWEEN_PAGES)
  }

  if (DRY_RUN && allArticles.length > 0) {
    console.log('\n--- DRY RUN ---')
    console.log(JSON.stringify(allArticles.slice(0, 2), null, 2))
  }
  await signalerSansSignature()

  console.log('\n✅ Terminé')
}

main().catch(console.error)
