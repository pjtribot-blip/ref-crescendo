// Lecture des interprètes dans le cartouche d'une critique Crescendo.
//
// Règle : ne rien inventer ni déduire. Seules les formes explicites sont retenues :
//   « Nom, direction », « direction Nom », « Nom, piano », « Nom (soprano) »,
//   « Nom et Nom, sopranos », « Orchestre…, direction Nom », « Chœur… », « Quatuor… ».
// Tout le reste (nom sans rôle, groupe sans mot qui le décrit, personnage d'opéra
// sans tessiture, groupe mixte « Chœur et Orchestre… ») part au contrôle, avec la raison.

// ── Rôles ─────────────────────────────────────────────────────────────────────
const VOIX = [
  'soprano', 'sopranos', 'mezzo-soprano', 'mezzo-sopranos', 'mezzo soprano', 'mezzo', 'alto', 'altos',
  'contralto', 'contraltos', 'contre-ténor', 'contre-ténors', 'contreténor', 'contreténors', 'contre-tenor',
  'haute-contre', 'hautes-contre', 'ténor', 'ténors', 'baryton', 'barytons', 'baryton-basse', 'basse', 'basses',
  'basse-taille', 'altus', 'sopraniste', 'contre-alto', 'récitant', 'récitante', 'narrateur', 'narratrice', 'voix', 'chant',
  'countertenor', 'tenor', 'baritone', 'bass-baritone', 'bass', 'mezzo-sopran',
]
const INSTRUMENTS = [
  'piano', 'pianos', 'pianoforte', 'fortepiano', 'piano-forte', 'clavecin', 'clavecins', 'clavicorde', 'orgue', 'orgues',
  'harmonium', 'célesta', 'claviers', 'clavier', 'violon', 'violons', 'violon baroque', 'alto baroque',
  'violoncelle', 'violoncelles', 'violoncelle baroque', 'contrebasse', 'contrebasses', 'viole de gambe', 'violes de gambe',
  'viole', 'violone', 'flûte', 'flûtes', 'flûte à bec', 'flûtes à bec', 'traverso', 'flûte traversière', 'piccolo',
  'hautbois', "hautbois d'amour", 'cor anglais', 'clarinette', 'clarinettes', 'clarinette basse', 'cor de basset',
  'basson', 'bassons', 'contrebasson', 'cor', 'cors', 'cor naturel', 'trompette', 'trompettes', 'trompette naturelle',
  'trombone', 'trombones', 'sacqueboute', 'tuba', 'cornet', 'cornet à bouquin', 'saxophone', 'saxophones',
  'harpe', 'harpes', 'harpe triple', 'guitare', 'guitares', 'guitare baroque', 'luth', 'luths', 'théorbe', 'théorbes',
  'archiluth', 'mandoline', 'cistre', 'percussion', 'percussions', 'timbales', 'marimba', 'vibraphone', 'cymbalum',
  'accordéon', 'bandonéon', 'ondes martenot', 'électronique', 'live electronics', 'harpe médiévale', 'chifonie',
  'citole', 'cithare', 'cythare', 'cythara carolingienne', 'positif', 'orgue positif', 'xylorimba', 'glockenspiel',
  'vièle', 'vielle', 'vielle à roue', 'psaltérion', 'rebec', 'cornemuse', 'chalumeau', 'serpent', 'dulciane',
  'douçaine', 'chalemie', 'tambourin', 'tambour', 'cloches', 'crotales', 'synthétiseur', 'continuo', 'basse continue',
  'flûte à bec et traverso', 'baryton (instrument)', 'nyckelharpa', 'kantele', 'oud', 'qanun', 'kora', 'santour',
  'violin', 'viola', 'cello', 'double bass', 'flute', 'recorder', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet',
  'harp', 'guitar', 'lute', 'theorbo', 'organ', 'harpsichord',
]
const DIRECTION = ['direction', 'dir.', 'direction musicale', 'conductor', 'chef', "chef d'orchestre", "chef d’orchestre", 'chef de chœur', 'chef des chœurs', 'chef de chant']
const PLURIELS = /(s|x)$/ // « sopranos », « percussions » : rôle partagé par toute la liste
const ROLE_SEUL = new RegExp('^(?:' + [...DIRECTION, ...VOIX, ...INSTRUMENTS]
  .sort((a, b) => b.length - a.length).map(esc).join('|') + ')$', 'i')
function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }

/** « violoncelle et direction », « piano », « orgue de l'église… » → [{role, precision}] ou null. */
export function lireRoles(txt) {
  let t = norm(txt).replace(/^(et|and)\s+/i, '').trim()
  if (!t) return null
  // Précision de lieu ou d'instrument après le mot : « orgue de l'église Saint-Michel »
  const morceaux = t.split(/\s+(?:et|&|and)\s+|\s*\/\s*/i)
  const out = []
  for (const m0 of morceaux) {
    const m = m0.trim()
    let mot = m
    if (!ROLE_SEUL.test(mot)) {
      // « orgue de l'église… », « piano Gaveau 1929 » : le mot de rôle (en minuscule) puis une précision
      const mots = m.split(/\s+/)
      let k = 0
      for (let n = Math.min(4, mots.length - 1); n >= 1; n--) if (ROLE_SEUL.test(mots.slice(0, n).join(' '))) { k = n; break }
      const reste = mots.slice(k).join(' ')
      if (!k || !/^\p{Ll}/u.test(m) || mots.length - k > 6 || MOTS_GROUPE.some(([, re]) => re.test(m))) return null
      if (DIRECTION.includes(mots.slice(0, k).join(' ').toLowerCase()) || estNomPersonne(reste)) return null
      // « violon solo: Gunar LETZBOR » : un nom se cache dans la précision
      if (/:/.test(reste) || /\p{Lu}{3,}/u.test(reste)) return null
      const finReste = reste.split(/\s+/).slice(-2).join(' ')
      if (estNomPersonne(finReste) && !/\b(de|du|des|d['’]|la|le)\s+\S+\s+\S+$/i.test(reste)) return null
      mot = mots.slice(0, k).join(' ')
    }
    const k = mot.toLowerCase()
    if (DIRECTION.includes(k)) out.push({ role: 'chef', precision: /chœur|chant/.test(k) ? k.replace('chef des chœurs', 'chef de chœur') : null })
    else out.push({ role: 'soliste', precision: singulier(m.charAt(0).toLowerCase() + m.slice(1)), pluriel: PLURIELS.test(k) && k !== 'voix' && k !== 'hautbois' && k !== 'basse' })
  }
  return out
}
function singulier(s) {
  return s.replace(/^(sopranos|altos|contraltos|ténors|barytons|basses|violons|pianos|clavecins|orgues|violoncelles|contrebasses|flûtes|clarinettes|bassons|cors|trompettes|trombones|harpes|guitares|luths|théorbes|saxophones|contre-ténors|contreténors|mezzo-sopranos)\b/,
    m => ({ sopranos: 'soprano', altos: 'alto', contraltos: 'contralto', ténors: 'ténor', barytons: 'baryton', basses: 'basse',
      violons: 'violon', pianos: 'piano', clavecins: 'clavecin', orgues: 'orgue', violoncelles: 'violoncelle',
      contrebasses: 'contrebasse', flûtes: 'flûte', clarinettes: 'clarinette', bassons: 'basson', cors: 'cor',
      trompettes: 'trompette', trombones: 'trombone', harpes: 'harpe', guitares: 'guitare', luths: 'luth',
      théorbes: 'théorbe', saxophones: 'saxophone', 'contre-ténors': 'contre-ténor', contreténors: 'contreténor',
      'mezzo-sopranos': 'mezzo-soprano' })[m])
}

// ── Groupes ───────────────────────────────────────────────────────────────────
const MOTS_GROUPE = [
  ['orchestre', /(\b|\p{Ll})(orchester|orkest)\b|\b(orchestre|orchestra|orkest|orquesta|orquestra|orkiestra|orchestr\w*|philharmoni\w*|filharmoni\w*|symphoniker|sinfonieorchester|symphonieorchester|sinfonietta|staatskapelle)\b/iu],
  ['choeur', /\p{Ll}chor\b|\b(ch(œ|oe)ur|ch(œ|oe)urs|choir|choirs|chor|chöre|coro|chorus|chorale|kammerchor|rundfunkchor|ma(î|i)trise|knabenchor|vocalensemble)\b/iu],
  ['ensemble', /\b(ensemble|quatuor|quartet|quartett|quartetto|cuarteto|trio|quintette|quintet|quintett|sextuor|sextet|septuor|octuor|octet|nonette|consort|duo)\b/i],
]
const TITRE = /\d|\b(for|pieces|pièces|concertos?|sonates?|sonatas?|suites?|messe|mass|requiem|symphonies|songs|lieder|œuvres|works)\b|\bop\.|\bn°|\bpour\b|\bavec\b|\bmajeur\b|\bmineur\b|\ben (ut|do|ré|mi|fa|sol|la|si)\b|[«»“”"]/i
const MIXTE = /\s(und|et|and|&|e|mit|with)\s|\/|\.\s/i
const GENITIF = /(\s(de|des|du|der|of|of the|d['’]|de la|de l['’]|l['’])\s*|\s(de|des|du|of)\s+\S+\s+)$/i

/** Type d'un groupe d'après le mot qui le décrit, ou null. 'mixte' si deux groupes accolés. */
const GENERIQUE = /^(orchestre|orchestra|chœur|choeur|chœurs|choeurs|choir|chorus|ensemble|solistes?|divers\b.*|various\b.*|plusieurs\b.*|autres?\b.*)$/i
const PHRASE = /\s(est|sont|dépend\p{L}*|leur|leurs|beaucoup|façon|dont|qui|que|où|comme|plus|très|cette|ces|ses|aussi|mais|pour|avec|sur|nous|vous|ont|était|étaient|fut|sera|dirig\p{L}*|propos\p{L}*|une|lecture|interprét\p{L}*|démontr\p{L}*|racont\p{L}*|non|précisé\p{L}*|histoire)\s/iu

/** Type d'un groupe d'après le mot qui le décrit, ou null. 'mixte' si deux formations accolées. */
export function typeGroupe(nom) {
  const t = norm(nom)
  if (TITRE.test(t) || !/^[\p{Lu}]/u.test(t)) return null
  if (GENERIQUE.test(t) || PHRASE.test(` ${t} `) || t.split(/\s+/).length > 9 || t.includes(':')) return null
  // Titres de coffrets ou d'œuvres, chef collé au nom, sous-ensembles d'une formation : rien de sûr
  if (/\b(recordings?|legend|guide|edition|legacy|collection|box|anthology|anthologie|years|décennies)\b|\S&\S|\bdir\./i.test(t)) return null
  if (/^(membres|members|solistes|soloists|vents|cordes|bois|cuivres|les solistes|musiciens de|instrumentistes)\b/i.test(t)) return null
  // « Le menuet… », « L'histoire… » : article suivi d'un nom commun, c'est une phrase
  if (/^(le|la|les|l['’]|un|une)\s*\p{Ll}/iu.test(t) && /^(le|la|les|l['’]|un|une)\s*\p{Ll}/u.test(t.replace(/^\p{Lu}/u, c => c.toLowerCase()))) {
    const apresArticle = t.replace(/^(le|la|les|un|une)\s+|^l['’]\s*/i, '')
    if (/^\p{Ll}/u.test(apresArticle)) return null
  }
  // Titres, parenthèses ouvertes, chefs mêlés au nom : rien de sûr
  if (/[()\n]|\s[-–\/]\s|\s(sous la direction|direction|dir\.)\b|\s(mit|with)\s/i.test(t)) return null
  const trouves = []
  for (const [type, re] of MOTS_GROUPE) {
    for (const m of t.matchAll(new RegExp(re.source, 'giu'))) trouves.push({ type, i: m.index })
  }
  if (!trouves.length) return null
  // « X et Y » où Y est lui-même une formation : deux formations
  const apres = t.match(/\s(?:et|und|and|&|y)\s+(\p{Lu}.*)$/u)
  if (apres && (MOTS_GROUPE.some(([, re]) => re.test(apres[1])) || apres[1].split(/\s+/).length >= 2 || /^(ballet|solistes|soloists)\b/i.test(apres[1]))) return 'mixte'
  // Deux noms d'ensembles de chambre différents (« Zemlinsky Quartet Belfiato Quintet ») : deux formations
  const chambre = [...t.matchAll(/\b(quatuor|quartet|quartett|quartetto|trio|quintette|quintet|quintett|sextuor|sextet|octuor|octet|duo)\b/gi)].map(m => m[1].toLowerCase())
  if (new Set(chambre).size > 1) return 'mixte'
  trouves.sort((x, y) => x.i - y.i)
  // « Chor und Symphonieorchester… », « Chœur et Maîtrise… » : deux formations accolées
  for (let k = 1; k < trouves.length; k++) {
    const entre = t.slice(trouves[k - 1].i, trouves[k].i)
    if (MIXTE.test(entre)) return 'mixte'
    // Deux types différents : seul le génitif est admis (« Chœur de l'Orchestre symphonique… »)
    if (trouves[k].type !== trouves[0].type && !GENITIF.test(entre)) return 'mixte'
  }
  return trouves[0].type
}

// ── Noms de personnes ─────────────────────────────────────────────────────────
const PARTICULE = /^(de|du|des|van|von|der|den|la|le|di|da|del|della|dos|das|y|af|zu|ten|ter|el|al|d['’]\p{L}+|l['’]\p{L}+)$/u
const MAJ = /^[\p{Lu}][\p{L}\p{M}'’.\-]*$/u
const MOTS_VIDES = /^(symphony|symphonie|sinfonia|sonata|sonate|concerto|chamber|suite|quartet|trio|the|and|of|for|with|to|in|on|a|an|les|un|une|et|à|au|aux|sur|par|homage|hommage|œuvres|oeuvres|works|complete|volume|vol\.?|live|enregistrement|notice|livret|cd|dvd)$/i

/** Nom de personne plausible : 2 à 6 mots, majuscule initiale (hors particules). */
export function estNomPersonne(s) {
  const t = norm(s).replace(/^(Sir|Dame|Lord|Mgr|Dr)\s+/, '')
  const mots = t.split(/\s+/)
  if (mots.length < 2 || mots.length > 6) return false
  if (!MAJ.test(mots[0]) || !MAJ.test(mots[mots.length - 1])) return false
  return mots.every(m => (MAJ.test(m) || PARTICULE.test(m)) && !MOTS_VIDES.test(m))
}
export const nettoyerNom = s => norm(s).replace(/^(Sir|Dame|Lord|Mgr|Dr)\s+/, '').replace(/[.,;:]+$/, '').trim()
/** Personne : « David OISTRAKH » → « David Oistrakh » (les sigles de groupes restent intacts). */
export const nomPersonne = s => nettoyerNom(s).replace(/\p{Lu}{3,}(?:-\p{Lu}{2,})*/gu, w => w.toLowerCase().replace(/(^|-)\p{L}/gu, c => c.toUpperCase()))

// ── Découpage ─────────────────────────────────────────────────────────────────
function norm(s) {
  return String(s || '').replace(/\u00a0/g, ' ')
    // Ancien format (2014-2018) : éléments séparés par deux espaces ou un saut de ligne
    .replace(/[ \t]*\n[ \t]*|(?<![:,;(&\-–])[ \t]{2,}(?![\p{Ll}:,;)])/gu, ' ¶ ')
    .replace(/[ \t]+/g, ' ')
    .replace(/(\p{Ll}{3})\.(?=[\p{Lu}\d])/gu, '$1. ') // « piano.2022 », « Arman.Chen » : point collé
    .trim()
}
const ABREV = /(?:^|[\s(.])(op|Op|n|no|nos|vol|Vol|M|K|KV|L|WQ|Wq|HWV|BWV|D|RV|Hob|S|St|Ste|Sir|Dr|Mgr|Mme|Mlle|ca|c|env|dir|réf|ed|éd|[A-ZÀ-Ö])$/
/** Phrases (sur « . » hors abréviations), puis segments sur « ; ». */
export function decouper(texte) {
  const t = norm(texte)
  const phrases = []
  let debut = 0
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '.') continue
    const suite = t.slice(i + 1)
    // Fin de phrase : « . » suivi d'un espace puis d'une majuscule, d'un chiffre ou d'un guillemet
    if (suite && !/^\s+[\p{Lu}\d«“(]/u.test(suite)) continue
    if (ABREV.test(t.slice(debut, i))) continue
    phrases.push(t.slice(debut, i).trim())
    debut = i + 1
  }
  phrases.push(t.slice(debut).trim())
  return phrases.filter(Boolean).flatMap(p => p.split(/\s*[;¶]\s*/).map(s => s.trim()).filter(Boolean))
}
/** Découpe sur les virgules hors parenthèses. */
function parties(seg) {
  const out = []; let prof = 0, cur = ''
  for (const ch of seg) {
    if (ch === '(') prof++
    if (ch === ')') prof = Math.max(0, prof - 1)
    if (ch === ',' && prof === 0) { out.push(cur.trim()); cur = '' } else cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out.map(p => p.replace(/[.:]+$/, '').trim()).filter(Boolean)
}

const DATE_COMPOSITEUR = /\((?:c\.?\s?|ca\.?\s?|°\s?|\*\s?|né[e]? en\s|vers\s)?\d{3,4}\s*(?:[-–—]\s*(?:c\.?\s?|vers\s)?\d{3,4}\s*)?\??\)/g
const TECHNIQUE = /^(chanté|live recording|recorded|notice|livret|enregistr|documentation|textes?\b|digipack|coffret|\d+\s*(cd|dvd|sacd)|cd\b|dvd\b|blu|sacd|durée|prise de son|sous-titres|sous titres|bonus|chant\s*:|format|image|son\s*:|réalisation|mise en scène|label|un livre|livre-disque|booklet)/i
const DUREE = /\d{1,3}\s*['’′]\s*\d{1,2}|\d{1,3}\s*min\b|\bDDD\b|\bADD\b|\bAAD\b/
const MOIS = '(janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)'
// Segment qui n'est qu'une date : « 2025 », « 2024 et 2025 », « 12-14 février 2025 », « Octobre 2024 »
const ANNEE = { test: s => /\d{4}/.test(s) && !s.replace(new RegExp(MOIS, 'gi'), '')
  .replace(/\b(live|recording|enregistr\w*|en public|en concert|concert|et|and|à|le|les|du|au)\b|\d+|[\s&\/\-–,.()]+/gi, '').trim() }
const sansAnnee = s => s.replace(new RegExp(`^(?:\\d{1,2}\\s+)?${MOIS}?\\s*\\d{4}(?:\\s*[-–\\/]\\s*\\d{2,4})?[.,]?\\s*`, 'i'), '')

/**
 * Interprètes d'un cartouche.
 * @returns {{ entrees: {nom, role, precision, type, texte}[], controles: {texte, raison}[] }}
 */
export function lireInterpretes(cartouche) {
  const t = norm(cartouche)
  const entrees = [], controles = []
  // Un cartouche donne des dates de compositeur, une durée ou des mentions d'édition ; sinon ce
  // premier paragraphe est déjà le texte de la critique : on ne lit rien.
  DATE_COMPOSITEUR.lastIndex = 0
  if (!DATE_COMPOSITEUR.test(t) && !DUREE.test(t) && !/\b(livret|notice|CD|SACD|DVD|label)\b/i.test(t)) {
    return { entrees, controles: [{ texte: t, raison: 'cartouche introuvable (le premier paragraphe est le texte de la critique)' }] }
  }
  // Zone des interprètes : après la dernière date de compositeur « (1875-1937) », « (°1964) »
  let zone = t
  let m, fin = -1
  DATE_COMPOSITEUR.lastIndex = 0
  while ((m = DATE_COMPOSITEUR.exec(t))) fin = m.index + m[0].length
  if (fin > 0) zone = t.slice(fin)
  const segs = decouper(zone)
  let vuInterprete = false
  for (const seg of segs) {
    if (ANNEE.test(seg)) continue
    if (TECHNIQUE.test(sansAnnee(seg)) || DUREE.test(seg)) { if (vuInterprete) break; else continue }
    const r = lireSegment(seg)
    if (r.entrees.length) vuInterprete = true
    entrees.push(...r.entrees)
    // Avant le premier interprète reconnu, on est encore dans les œuvres : pas de contrôle.
    if (vuInterprete) controles.push(...r.controles)
  }
  if (!entrees.length) controles.push({ texte: t, raison: 'aucun interprète reconnu dans le cartouche' })
  return { entrees: dedoublonner(entrees), controles }
}
function dedoublonner(L) {
  const vu = new Set()
  return L.filter(e => { const k = `${e.nom}|${e.role}|${e.precision || ''}`; if (vu.has(k)) return false; vu.add(k); return true })
}

function lireSegment(seg) {
  const entrees = [], controles = []
  let attente = [] // personnes nommées dont le rôle n'est pas encore connu : [{nom, lot}]
  let derniers = [] // personnes qui viennent de recevoir un rôle (« Nom, piano, direction »)
  const poser = (nom, roles, texte) => roles.forEach(r =>
    entrees.push({ nom: nomPersonne(nom), role: r.role, precision: r.precision || null, type: 'personne', texte }))
  const vider = (raison) => { attente.forEach(a => controles.push({ texte: a.nom, raison, segment: seg })); attente = [] }

  for (const p0 of parties(seg)) {
    const p = p0.replace(/^(et|and)\s+/i, '').trim()
    // 1. Rôle seul : « direction », « piano », « sopranos », « violoncelle et direction »
    const roles = lireRoles(p)
    if (roles) {
      if (!attente.length) {
        if (derniers.length) derniers.forEach(n => poser(n, roles, seg))
        else controles.push({ texte: p, raison: 'rôle sans nom', segment: seg })
        continue
      }
      const partage = roles.some(r => r.pluriel)
      // Rôle au singulier : seul le dernier nom (ou le dernier groupe « A et B ») le reçoit
      const dernier = attente[attente.length - 1]
      const cibles = partage ? attente : attente.filter(a => a.lot === dernier.lot)
      const autres = attente.filter(a => !cibles.includes(a))
      cibles.forEach(a => poser(a.nom, roles, seg))
      derniers = cibles.map(a => a.nom)
      autres.forEach(a => controles.push({ texte: a.nom, raison: 'rôle non indiqué (liste avec rôle au singulier)', segment: seg }))
      attente = []
      continue
    }
    derniers = []
    // 2. « direction Nom », « sous la direction de Nom », « direction et violon Nom »
    const d = p.match(/^(?:sous la\s+)?((?:direction|dir\.)(?:\s+musicale)?(?:\s+(?:et|&)\s+[\p{L}\- ]+?)?)\s*(?:de|d['’]|:)?\s+(.+)$/iu)
    if (d && estNomPersonne(d[2])) {
      const rr = lireRoles(d[1].replace(/\s+musicale/, ''))
      if (rr) { vider('rôle non indiqué'); poser(d[2], rr, seg); continue }
    }
    // 4. Groupe : « Orchestre symphonique de Montréal », « Quatuor Ébène », « Orchestre … (dir. : Nom) »
    let pg = p, chefEntreParentheses = null, precisionGroupe = null
    const pp = p.match(/^(.+?)\s*\((.+)\)$/)
    if (pp && typeGroupe(pp[1])) {
      pg = pp[1]
      const dd = pp[2].match(/^(?:direction|dir\.)\s*(?:de|:)?\s*(.+)$/i)
      if (dd && estNomPersonne(dd[1])) chefEntreParentheses = dd[1]
      else if (!/\d/.test(pp[2])) precisionGroupe = pp[2].trim() // « (2) » : renvoi de note, ignoré
    }
    const tg = typeGroupe(pg)
    if (tg) {
      vider('rôle non indiqué')
      if (tg === 'mixte') controles.push({ texte: p, raison: 'deux formations accolées (ex. chœur et orchestre) : à scinder', segment: seg })
      else entrees.push({ nom: nettoyerNom(pg), role: tg, precision: precisionGroupe, type: tg, texte: seg })
      if (chefEntreParentheses) poser(chefEntreParentheses, [{ role: 'chef', precision: null }], seg)
      continue
    }
    // 3. Nom avec rôle entre parenthèses : « Alexander Melnikov (piano) », « Wolfgang Koch (Gabriel, baryton) »
    const par = p.match(/^(.+?)\s*\((.+)\)$/)
    if (par && estNomPersonne(par[1])) {
      const interieur = par[2].split(',').map(s => s.trim())
      const rr = lireRoles(interieur[interieur.length - 1])
      if (rr) {
        vider('rôle non indiqué')
        const personnage = interieur.length > 1 ? interieur.slice(0, -1).join(', ') : null
        poser(par[1], rr.map(r => ({ ...r, precision: personnage && r.precision ? `${r.precision} (${personnage})` : r.precision })), seg)
      } else {
        vider('rôle non indiqué')
        controles.push({ texte: p, raison: 'personnage ou précision sans tessiture ni instrument', segment: seg })
      }
      continue
    }
    // 5. Nom(s) de personne en attente de rôle : « Nom », « Nom et Nom »
    const noms = p.split(/\s+(?:et|and|&)\s+/)
    if (noms.every(estNomPersonne)) {
      const lot = Symbol()
      noms.forEach(n => attente.push({ nom: n, lot }))
      continue
    }
    // 6. Inconnu
    vider('rôle non indiqué')
    controles.push({ texte: p, raison: 'forme non reconnue', segment: seg })
  }
  vider('rôle non indiqué')
  return { entrees, controles }
}
