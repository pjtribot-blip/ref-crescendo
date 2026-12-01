// Critiques de Crescendo Magazine et comptes WordPress qui publient leurs textes.
//
// Règles validées par la rédaction (1er décembre 2026) :
// - la signature en bas du texte fait foi ;
// - sans signature, compte « personnel » : attribution par compte, provenance
//   « compte_valide_redaction » ;
// - sans signature, compte « rédaction » : champ vide, cas au contrôle ;
// - « La Rédaction » en signature : auteur = Crescendo Magazine (organisation).

/** Nom canonique → graphies relevées dans les signatures (fautes de frappe comprises). */
export const CRITIQUES = {
  'Jean Lacroix': [],
  'Christophe Steyne': ['Christophe Sterne'],
  'Pierre-Jean Tribot': ['Pierre Jean Tribot', 'Pierre-Jean TRibot'],
  'Jean-Baptiste Baronian': [],
  'Ayrton Desimpelaere': ['Ayrton Desympelaere'],
  'Bénédicte Palaux Simonnet': ['Bénédicte Palaux-Simonnet', 'Benedicte Palaux Simonnet', 'Bénédite Palaux-Simonnet'],
  'Bernard Postiau': [],
  'Bruno Peeters': [],
  'Dominique Lawalrée': [],
  'Patrice Lieberman': ['Patrice Liebermann'],
  'Bernadette Beyne': [],
  'Jean-Marie André': [],
  'Bernard Vincken': [],
  'Bertrand Balmitgère': ['Bertrand Balmitgere', 'Bertand Balmitgere', 'Bertrand BALMITGERE'],
  'Pierre Carrive': [],
  'Olivier Vrins': [],
  'Michel Tibbaut': [],
  'Pierre Fontenelle': [],
  'Jean-Noël Régnier': [],
  'Quentin Mourier': [],
  'Carlo Schreiber': ['Carlo Screiber'],
  'François Mardirossian': ['François Mardirosian', 'François Mardirrossian'],
  'Michel Lambert': [],
  'Marie-Sophie Mosnier': [],
  'Xavier Rivera': ['Xavier Ribera'],
  'Paul-André Demierre': [],
  'Xavier Falques': ['Xazvier Falques', 'Xaver Falques'],
  'Aline Giaux': [],
  'Serge Martin': [],
  'Erna Metdepenninghen': [],
  'Aline Masset': [],
  'Hubert Bolduc-Cloutier': [],
  'Alex Quitin': [],
  'Clément Bellenger': ['Clément Bellanger'],
  'Jean-Marie Marchal': [],
  'Thimothée Grandjean': [],
  'Estelle Lucas': ['Estelle LUCAS'],
  'Nicolas Derny': [],
  'Yvan Beuvard': [],
  'François Hanse': ['Francois Hanse'],
  'Guillaume Knop': [],
  'Marin Morest': [],
  'Clara Inglese': [],
  'Gabriele Slizyte': [],
  'Harry Halbreich': [],
  'Jean-Pierre Saussus': [],
  'Lea Diadori': [],
  'Victoria Okada': [],
  'Caroline de Mahieu': [],
  'Paul K’ros': ["Paul K'ros"],
  'François Hudry': [],
  'Lionel Lutgen': [],
  'Anne-Marie Polome': [],
  'Harold Noben': [],
  'Stéphane Renard': [],
  'Bohémond Delsaut': [],
  'Andreas Rey': [],
  'Alain Pâris': [],
  'Sébastien Kreis': ['Sébastien Kreins'],
  'Frans C. Lemaire': ['Frans Lemaire'],
}

/** Identifiants externes déclarés par les intéressés. */
export const IDENTIFIANTS_CRITIQUES = {
  'Pierre-Jean Tribot': [
    { systeme: 'wikidata', valeur: 'Q141935825', source: "déclaré par l'intéressé", confiance: 'verifie' },
    { systeme: 'isni', valeur: '0000000055575478', source: "déclaré par l'intéressé", confiance: 'verifie' },
  ],
}

/** Comptes WordPress « rédaction » (publient pour d'autres) : sans signature, pas d'attribution. */
export const COMPTES_REDACTION = new Set([26, 2]) // La Rédaction, Bernadette Beyne
/** Comptes dont les textes sans signature attendent la validation de leur titulaire. */
export const COMPTES_EN_ATTENTE = new Set([99]) // Pierre Jean Tribot : liste des 165 textes à valider
/** Titulaire d'un compte personnel, quand le nom du compte diffère du nom canonique. */
export const TITULAIRES = {
  4: 'Jean-Marie André', 97: 'Jean-Marie André',
  25: 'Paul-André Demierre', 112: 'Paul-André Demierre',
  10: 'Bénédicte Palaux Simonnet', 129: 'Bertrand Balmitgère',
  128: 'Estelle Lucas', 102: 'François Hanse', 103: 'Guillaume Knop', 104: 'Marin Morest', 100: 'Caroline de Mahieu',
  99: 'Pierre-Jean Tribot', 166: 'Paul K’ros', 109: 'Sébastien Kreis', 19: 'Frans C. Lemaire',
}

export const CRESCENDO = { id: 'crescendo-magazine', nom: 'Crescendo Magazine', qid: 'Q141976690' }

// ── Lecture de la signature ───────────────────────────────────────────────────
export function plier(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/ø/g, 'o').replace(/ł/g, 'l').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/đ/g, 'd')
    .replace(/^(par|by)\s+/, '').replace(/[^a-z]+/g, ' ').trim()
}
function lev(a, b) {
  let p = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const c = [i]
    for (let j = 1; j <= b.length; j++) c.push(Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])))
    p = c
  }
  return p[b.length]
}
const INDEX = new Map()
for (const [nom, variantes] of Object.entries(CRITIQUES)) for (const v of [nom, ...variantes]) INDEX.set(plier(v), nom)

/** Nom canonique d'un critique d'après une graphie, ou null. */
export function critiqueCanonique(graphie) {
  const k = plier(String(graphie).split(',')[0])
  if (!k) return null
  if (INDEX.has(k)) return INDEX.get(k)
  for (const [v, nom] of INDEX) if (k.length > 8 && lev(k, v) <= 2) return nom
  return null
}

const NOTES = /\bSon\s*:?\s*\d/i
const IGNORE = /^(Crédits? photo|Note globale|Chronique réalisée|Publications similaires|Détails des contenus)/i
const PARTICULES = new Set(['de', 'du', 'des', 'van', 'von', 'der', 'den', 'la', 'le', 'di', 'da', 'del', 'y', 'et'])
function estNom(s) {
  const base = s.trim().replace(/\.$/, '').replace(/^(Par|By)\s+/, '').split(',')[0].trim()
  if (!base || base.length > 45) return false
  const mots = base.split(/\s+/)
  if (mots.length < 2 || mots.length > 5) return false
  return mots.every(m => PARTICULES.has(m.toLowerCase()) || /^d['’]/i.test(m) || /^[\p{Lu}][\p{L}'’.\-]*$/u.test(m))
}
const texte = h => h.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;|&#160;/g, ' ').replace(/&#8217;|&rsquo;/g, '’').replace(/&amp;/g, '&')
  .replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—').replace(/&#039;|&#8216;/g, "'")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/ /g, ' ')

/**
 * Signature d'une critique (HTML WordPress).
 * @returns {{ statut: 'reconnue'|'redaction'|'non_reconnue'|'absente', critique: string|null, lue: string|null, fin: string }}
 */
export function lireSignature(html, nomCompte = null) {
  const paras = [...String(html).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)]
    .flatMap(m => texte(m[1]).split('\n')).map(s => s.trim()).filter(s => s && !IGNORE.test(s))
  const fin = paras.slice(-4).filter(s => !NOTES.test(s)).slice(-3)
  const lue = [...fin].reverse().find(estNom) || null
  const derniere = fin[fin.length - 1] || ''
  if (!lue) return { statut: 'absente', critique: null, lue: null, fin: derniere }
  if (plier(lue) === 'la redaction') return { statut: 'redaction', critique: null, lue, fin: derniere }
  const c = critiqueCanonique(lue)
  if (c) return { statut: 'reconnue', critique: c, lue, fin: derniere }
  if (nomCompte && plier(lue.split(',')[0]) === plier(nomCompte)) return { statut: 'reconnue', critique: nomCompte, lue, fin: derniere }
  return { statut: 'non_reconnue', critique: null, lue, fin: derniere }
}
