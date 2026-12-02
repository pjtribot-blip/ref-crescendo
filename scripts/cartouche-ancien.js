// cartouche-ancien.js — lecture du cartouche des critiques de 2012 à 2018 environ.
// Dans ces critiques le cartouche tient dans le premier paragraphe, une information par ligne (<br>) :
//   <strong>Prénom NOM</strong>            compositeur(s), nom en capitales
//   <strong>(1770 - 1827)</strong>         dates
//   <strong>Œuvres</strong>
//   Interprètes, dir.: Prénom NOM
//   2016-DDD-71'01-Textes de présentation en anglais…-Label REF 123
// La balise <!--more--> y tombe souvent au milieu du paragraphe : il ne faut donc pas couper le texte avant de le lire.
// Fonctions pures, sans accès réseau ni base : testables sur un relevé de critiques.

const ENT = { '&nbsp;': ' ', '&#160;': ' ', '&amp;': '&', '&#038;': '&', '&#8211;': '–', '&ndash;': '–', '&#8212;': '—', '&mdash;': '—', '&#8217;': '’', '&rsquo;': '’', '&#8216;': '‘', '&#039;': "'", '&#8242;': '′', '&#8243;': '″', '&quot;': '"', '&#8220;': '“', '&#8221;': '”', '&laquo;': '«', '&raquo;': '»', '&eacute;': 'é' }
const texte = s => s.replace(/<[^>]+>/g, '').replace(/&[#\w]+;/g, m => ENT[m] ?? ' ').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim()

const TECHNIQUE = /\b(?:DDD|ADD|AAD|SACD|DSD)\b|\d{1,3}\s?[’'′]\s?\d{2}|Textes? de présentation|Livret (?:de présentation )?en |Notice en /
const PARTICULES = '(?:van|von|de|der|den|del|della|di|da|du|des|la|le|dit|af|zu|y)'
// « Jan Dismas ZELENKA », « Ludwig van BEETHOVEN », « Carl Philipp Emanuel BACH », « Sergei RACHMANINOV » : prénoms puis nom en capitales
const COMPOSITEUR = new RegExp(`((?:\\p{Lu}[\\p{L}.'’-]*\\s+){1,4}(?:${PARTICULES}\\s+){0,2}(?:d['’])?\\p{Lu}{2,}(?:[\\s-]\\p{Lu}{2,}){0,2})(?![\\p{L}])`, 'gu')
const SIGLES = /^(RIAS|RTBF|RTVE|ORTF|BBC|NDR|SWR|WDR|MDR|OBC|LSO|LPO|RSO|ONF|ONL|OPRL|II|III|IV)$/
const nomPropre = s => s.replace(/\b(Mac|Mc)(\p{Lu})(\p{Lu}+)\b/gu, (m, p, a, b) => p + a + b.toLowerCase()).replace(/(?<![\p{L}])(\p{Lu})(\p{Lu}+)(?![\p{L}])/gu, (m, a, b) => SIGLES.test(m) ? m : a + b.toLowerCase())
const PAS_UN_NOM = /^(The|Les|Le|La|Die|Der|Das|Il|I|Complete|Intégrale|Pages|Lieder|Œuvres|Oeuvres|Messes?|Sonates?|Concertos?|Symphonies?|Quatuors?|Trios?|Suites?|Mélodies|Cantates?|Airs?)\b|Quatuor|Quartet|Orchestr|Ensemble|Trio\b|\b(?:BWV|Bvw|KV|Op|Opus|WAB|Hob)\b|[A-Z]\.\s?\d/i
const ROLES_MOTS = 'direction|chant|soprano|mezzo-soprano|mezzo|alto|contralto|contre-ténor|ténor|baryton|basse|piano|pianoforte|violon|violoncelle|contrebasse|flûte|hautbois|clarinette|basson|cor|trompette|trombone|harpe|orgue|clavecin|guitare|luth|théorbe|viole de gambe|viole|percussions?|accordéon|récitant'
const ROLE_DEVANT = new RegExp(`^(?:${ROLES_MOTS})\\s*:?\\s+(?=\\p{Lu})`, 'iu')
const ROLE_DERRIERE = new RegExp(`\\s+(?:${ROLES_MOTS})$`, 'i')
const ENSEMBLE = /Orchestr|Orquest|Orkest|Philharmon|Symphon|Sinfon|ensemble|Quatuor|Quartet|Trio\b|Ch[oœ]ur|Choir|[Cc]hor\b|Coro\b|Consort|Kammer|Akademie|Cap+ella|Baroque|Solistes|Soloists|Singers|Voices|Players|Collegium|Musici|Solistkor|Concerto\b|Opera\b|Opéra/i
const PARTICULE_SEULE = /^(?:van|von|de|der|den|del|della|di|da|du|des|la|le|dit|af|zu|y|e|et|und|and|of|the|für|d’|d')$/
const ROLE_SEUL = /^(?:direction|dir|chef|soprano|mezzo(?:-soprano)?|alto|contralto|contre-ténor|ténor|baryton|basse|piano|pianoforte|violon|violoncelle|alto|contrebasse|flûte|hautbois|clarinette|basson|cor|trompette|trombone|harpe|orgue|clavecin|guitare|luth|théorbe|viole|percussions?|accordéon|récitant|solistes?)s?$/i

/** Lignes du premier paragraphe, avec pour chacune la part de texte en gras. */
function lignes(html) {
  const p = [...String(html || '').matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => m[1]).find(x => texte(x.replace(/<!--more-->/g, '')))
  if (!p) return []
  const brut = p.replace(/<a\b[^>]*>\s*<img\b[^>]*>\s*<\/a>|<img\b[^>]*>/g, '').replace(/<\/?span[^>]*>/g, '')
  let gras = false
  const out = []
  for (const morceau of brut.split(/<br\s*\/?>/)) {
    let enGras = 0, total = 0, coupe = false
    for (const jeton of morceau.split(/(<[^>]+>)/)) {
      if (/^<(strong|b)\b/i.test(jeton)) gras = true
      else if (/^<\/(strong|b)>/i.test(jeton)) gras = false
      else if (jeton === '<!--more-->') coupe = true
      else if (!jeton.startsWith('<')) { const n = texte(jeton).length; total += n; if (gras) enGras += n }
    }
    const t = texte(morceau.replace(/<!--more-->/g, ''))
    if (t) out.push({ t, gras: total > 0 && enGras / total > 0.6, coupe })
  }
  return out
}

/**
 * Lit un cartouche à l'ancienne. Renvoie null si le paragraphe n'a pas cette forme
 * (pas de ligne technique dans les huit premières lignes, ou moins de trois lignes).
 * estLabel : fonction qui valide un nom de label (normalizeLabel), renvoie le nom canonique ou null.
 */
export function parseCartoucheAncien(html, estLabel = () => null) {
  const L = lignes(html).slice(0, 12)
  const iTech = L.findIndex((l, i) => i > 0 && i < 9 && TECHNIQUE.test(l.t) && l.t.length < 260)
  if (iTech < 2) return null
  const tete = L.slice(0, iTech)
  const sansGras = !tete.some(l => l.gras)

  // Compositeurs : noms en capitales dans les lignes en gras
  const composers = []
  const grasTexte = tete.filter(l => l.gras || sansGras).map(l => l.t).join(' ¶ ').replace(/\s*¶\s*(?=\p{Lu}{2,}(?:\s|$|\())/gu, ' ')
  for (const m of grasTexte.matchAll(COMPOSITEUR)) {
    // Un compositeur est suivi de ses dates : « (1770 - 1827) », « (°1947) », « (né en 1947) », « (c. 1435-1511) »
    const suite = grasTexte.slice(m.index + m[1].length, m.index + m[1].length + 24)
    if (!/^\s*(?:¶\s*)?\(\s*(?:°|\*|n[ée]e? en|c\.|ca\.?|vers|v\.)?\s*\d{4}/.test(suite)) continue
    const nom = nomPropre(m[1].replace(/\s+/g, ' ').trim())
    if (nom.length >= 5 && nom.length <= 50 && !/-\s/.test(nom) && !PAS_UN_NOM.test(nom) && !composers.includes(nom)) composers.push(nom)
  }

  // Interprètes : lignes non grasses entre l'en-tête et la ligne technique
  // Sans gras (quelques critiques), seule la ligne qui précède la ligne technique peut porter les interprètes
  const OEUVRE = /\b(?:Sonates?|Symphon(?:ie|y)s?|Concertos?|Quatuors?|Quintettes?|Préludes?|Messe|Requiem|Suite|opus|op\.|BWV|KV|n°)\b/i
  const dernierGras = sansGras ? (OEUVRE.test(tete[tete.length - 1].t) ? tete.length : tete.length - 2) : tete.map(l => l.gras).lastIndexOf(true)
  const interpretes = []
  for (const l of tete.slice(dernierGras + 1)) {
    if (l.t.length > 400) continue
    const sansRoles = l.t.replace(/\([^)]*\)/g, ' ')
    for (let nom of sansRoles.split(/\s*[,;]\s*|\s+-\s+|\s*[–—]\s*|\s*[-–—]\s*(?=dir\b|direction\b)|(?<=\d)\s*[-–—]\s*(?=\p{Lu})|\s+et\s+(?=\p{Lu}\p{L}+\s+\p{Lu})/u)) {
      nom = nom.replace(/^(?:sous la direction de|direction(?: musicale)?|dir\.?|chef)\s*:?\s*/i, '').replace(/\s*:\s*.*$/, m => /^\s*:\s*\p{Lu}/u.test(m) ? m.replace(/^\s*:\s*/, ' ') : '').replace(/[.:\s]+$/, '').trim()
      if (!nom || nom.length < 4 || nom.length > 70 || !/^\p{Lu}/u.test(nom) || ROLE_SEUL.test(nom)) continue
      if (/^(?:Enregistr|Livret|Notice|Textes?|CD|DVD|En bonus)\b|\bdivers(?:es)?\b|\bpour\b|Enregistrement/i.test(nom)) continue
      nom = nomPropre(nom.replace(/\s*(?:DDD|ADD|AAD|SACD)\b.*$/, '').trim())
      if (nom.length < 4 || /\b(?:BWV|KV|WAB|Hob|op|opus)\b\.?\s?\d|\b[A-Z]\.\s?\d{2,}|\bn°/i.test(nom) || /^(Pages|Lieder|Œuvres|Oeuvres|Mélodies|Airs|Extraits)\b/.test(nom)) continue
      // « Violoncelle Anja Lechner », « Maxence Pilchen piano » : le rôle n'appartient pas au nom
      nom = nom.replace(ROLE_DEVANT, '').replace(ROLE_DERRIERE, '').trim()
      const mots = nom.split(/\s+/)
      const ensemble = ENSEMBLE.test(nom)
      if (nom.length < 4 || !/^\p{Lu}/u.test(nom)) continue
      // Un mot seul n'est retenu que s'il occupe toute la ligne (« Zefiro ») ; « Scriabine », « Liszt et Medtner » sont des œuvres
      if (!ensemble && mots.length < 2 && !(nom === l.t.trim() && nom.length >= 6)) continue
      if (!ensemble && (/^\p{Lu}\p{L}+ et \p{Lu}\p{L}+$/u.test(nom) || /\s(?:I|II|III|IV|V|VI)$/.test(nom))) continue
      if (!ensemble && mots.length >= 3 && mots.some(m => /^\p{Ll}/u.test(m) && !PARTICULE_SEULE.test(m))) continue
      if (!interpretes.includes(nom)) interpretes.push(nom)
    }
  }

  // Label : dans la ligne technique (et la suivante quand la référence y est reportée)
  let label = null
  const zone = [L[iTech].t, L[iTech + 1] && L[iTech + 1].t.length < 80 ? L[iTech + 1].t : ''].filter(Boolean)
  for (const z of zone) {
    for (const segment of z.split(/\s*[-–—]\s*|\s{2,}/)) {
      const mots = segment.replace(/\([^)]*\)/g, ' ').trim().split(/\s+/).filter(Boolean)
      // Candidats : les mots qui précèdent la référence chiffrée, puis ceux qui la suivent
      const iNum = mots.findIndex(m => /\d/.test(m))
      const avant = iNum < 0 ? mots : mots.slice(0, iNum)
      const apres = iNum < 0 ? [] : mots.slice(iNum + 1).filter(m => !/\d/.test(m))
      for (const groupe of [avant, apres]) {
        for (let n = Math.min(groupe.length, 4); n >= 1 && !label; n--) {
          label = estLabel(groupe.slice(0, n).join(' ')) || estLabel(groupe.slice(-n).join(' ')) || null
        }
      }
    }
  }
  return { composers: composers.slice(0, 10), interpretes: interpretes.slice(0, 40), label }
}

// ---------- Lectures valables pour toutes les époques ----------

/** Texte du cartouche : les lignes d'en-tête pour l'ancienne forme, sinon le premier paragraphe (s'il est court). */
export function texteCartouche(html) {
  const L = lignes(html).slice(0, 12)
  const iTech = L.findIndex((l, i) => i > 0 && i < 9 && TECHNIQUE.test(l.t) && l.t.length < 260)
  if (L.length > 2 && iTech >= 2) return L.slice(0, iTech + (L[iTech + 1] && L[iTech + 1].t.length < 80 ? 2 : 1)).map(l => l.t).join(' ¶ ')
  const t = L.map(l => l.t).join(' ¶ ')
  return t.length <= 1800 ? t : ''
}

const NOM_DATE = new RegExp(
  `((?:\\p{Lu}[\\p{L}.'’-]*)(?:\\s+(?:(?:${PARTICULES}|IV|II|III|Ier|Ire)\\s+)*(?:d['’])?\\p{Lu}[\\p{L}.'’-]*){1,5})` +
  `\\s*(?:¶\\s*)?\\(\\s*(?:°|\\*|n[ée]e? en|c\\.?|ca\\.?|vers|v\\.|fl\\.|avant|après)?\\s*(?:\\d{4}|[XVI]{1,5}e\\s)`, 'gu')

/**
 * Compositeurs repérés par leurs dates : un nom suivi de « (1756-1791) », « (né en 1946) », « (° 1939) », « (c.1566-1613) », « (XIIIe s) ».
 * C'est l'écriture commune à toutes les époques du site, que le nom soit en capitales ou non, en gras ou non.
 */
export function compositeursParDates(cartouche) {
  const out = []
  for (const m of String(cartouche || '').matchAll(NOM_DATE)) {
    let nom = m[1].replace(/\s+/g, ' ').trim().replace(/^.*[.!?]\s+(?=\p{Lu})/u, '')
      .replace(/^(?:(?:Œuvres?|Oeuvres?|Pages|Airs|Pièces|Mélodies|Musiques?|Extraits|Lieder|Motets|Cantates|Sonates|Concertos)\s+(?:d['’]\s*|de\s+))/i, '')
      .replace(/^(?:Et|Avec|Par|De|D['’])\s+(?=\p{Lu})/u, '')
    nom = nomPropre(nom)
    if (nom.length < 5 || nom.length > 50 || nom.split(' ').length < 2 || /-\s/.test(nom) || PAS_UN_NOM.test(nom)) continue
    if (!out.includes(nom)) out.push(nom)
  }
  return out.slice(0, 10)
}

/**
 * Label lu en fin de cartouche : « … 68’21. Philharmonia Records. PHR 0112. », « …-Textes en anglais-Reference Recordings FR-724 »,
 * « 2 CD Opera Rara. ORC 63. ». On ne retient qu'un nom validé par estLabel (la liste des labels connus) ;
 * entre plusieurs, le plus proche de la fin, et le plus long à position égale.
 */
export function labelEnFin(cartouche, estLabel = () => null) {
  const t = String(cartouche || '').replace(/’/g, "'")
  if (!t) return null
  // On ne cherche qu'après la dernière mention technique, pour ne pas prendre un orchestre pour son label
  let debut = -1
  for (const m of t.matchAll(/(?:Livret|Textes?|Notice|Synopsis|Sous-titres)[^.–—¶]*|\d{1,3}\s?['′]\s?\d{2}['″"]*|\b(?:DDD|ADD|SACD|CD|DVD|Blu-ray)\b|(?:19|20)\d{2}/g)) debut = Math.max(debut, m.index)
  if (debut < 0) return null
  const mots = t.slice(debut).split(/[\s.,;:¶()–—]+|(?<=\p{L})-(?=\d)|(?<=\d)-(?=\p{L})/u).filter(Boolean)
  let meilleur = null
  for (let i = 0; i < mots.length; i++) for (let n = 4; n >= 1; n--) {
    if (i + n > mots.length) continue
    const nom = estLabel(mots.slice(i, i + n).join(' ')) || (n > 1 ? estLabel(mots.slice(i, i + n).join('-')) : null)
    if (nom && (!meilleur || i > meilleur.i || (i === meilleur.i && n > meilleur.n))) meilleur = { nom, i, n }
  }
  return meilleur ? meilleur.nom : null
}
