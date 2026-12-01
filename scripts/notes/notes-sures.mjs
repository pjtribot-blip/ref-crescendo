// Contrôles de sécurité des notes (étape 2), partagés par l'import horaire et le rattrapage.
// verifierNotes(html, notes) : notes = résultat de parseNotes(html) (scripts/scraper-crescendo.js).
// Renvoie null (pas de notes publiées), { notes } (lecture sûre) ou { raison, ligne } (au contrôle).
const CRITERES = { son: /\bSon\b/, livret: /\b(Livret|Notice|Textes?)\b/i, 'répertoire': /\bR[ée]pertoire\b/i, 'interprétation': /\bInterpr[ée]tation\b/i }
const VALEUR = /^(?:(?:10|[1-9])(?:\.\d)?|0\.5)(?:-(?:10|[1-9])(?:\.\d)?)?$/
function texte(html) {
  return String(html || '').replace(/&#8211;|&ndash;/g, '–').replace(/&#8212;|&mdash;/g, '—')
    .replace(/&nbsp;|&#160;| /g, ' ').replace(/&amp;/g, '&').replace(/<[^>]+>/g, '\n')
}
/** { notes } si la lecture est sûre, sinon { raison, ligne } ; null si la critique ne publie pas de notes. */
export function verifierNotes(html, notes) {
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

