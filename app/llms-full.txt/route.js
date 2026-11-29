import { supabase } from '@/lib/supabase'
import { SITE_URL } from '@/lib/site'
import { fetchAllAlbums } from '@/lib/stats-counts'
import { visibleLabel } from '@/lib/excluded-labels'

// Version texte intégrale pour les agents IA : tous les compositeurs (avec nombre de
// critiques, Millésimes et Jokers), puis tous les Millésimes et Jokers avec leurs liens.
export const revalidate = 86400

const annee = a => (a.published_at ? String(a.published_at).slice(0, 4) : '')
const ligne = a => `- [${(a.title || a.article_title || '').trim()}](${a.critique_url})` +
  [(a.composers || []).join(', '), visibleLabel(a.label), annee(a)].filter(Boolean).map(x => ` — ${x}`).join('')

export async function GET() {
  const [{ data: comps }, albums] = await Promise.all([
    supabase.from('compositeurs').select('id, name, born, died').order('name'),
    fetchAllAlbums('title, article_title, composers, label, published_at, critique_url, millesime_annee, millesime_label, is_joker'),
  ])
  const stats = new Map()
  for (const a of albums) for (const c of a.composers || []) {
    const s = stats.get(c) || { n: 0, m: 0, j: 0 }
    s.n++; if (a.millesime_annee) s.m++; if (a.is_joker) s.j++
    stats.set(c, s)
  }
  const out = [
    '# Phono.Crescendo — version intégrale',
    '',
    `> Base des critiques de disques de musique classique de Crescendo Magazine (Bruxelles, depuis 1993) : ${albums.length} critiques. Résumé et règles d'usage : ${SITE_URL}/llms.txt. Interrogation directe : serveur MCP ${SITE_URL}/mcp.`,
    '',
    'Citer « Crescendo Magazine » avec le lien vers la critique. Licence CC BY-NC-SA 4.0.',
    '',
    '## Compositeurs',
    '',
    'Nom (dates) : nombre de critiques Crescendo, Millésimes, Jokers — lien vers la fiche (toutes les critiques).',
    '',
  ]
  for (const c of comps || []) {
    const s = stats.get(c.name) || { n: 0, m: 0, j: 0 }
    if (!s.n) continue
    out.push(`- [${c.name}](${SITE_URL}/compositeurs/${encodeURIComponent(c.id)})` +
      (c.born ? ` (${c.born}–${c.died || ''})` : '') +
      ` : ${s.n} critique${s.n > 1 ? 's' : ''}` + (s.m ? `, ${s.m} Millésime${s.m > 1 ? 's' : ''}` : '') + (s.j ? `, ${s.j} Joker${s.j > 1 ? 's' : ''}` : ''))
  }
  const parAnnee = (liste, cle) => {
    const g = {}
    for (const a of liste) (g[cle(a)] ||= []).push(a)
    return Object.keys(g).filter(Boolean).sort().reverse().map(k => [k, g[k]])
  }
  out.push('', '## Millésimes (sélection annuelle des meilleurs enregistrements selon la rédaction)', '')
  for (const [y, l] of parAnnee(albums.filter(a => a.millesime_annee && a.critique_url), a => String(a.millesime_annee))) {
    out.push(`### Millésimes ${y}`, '', ...l.map(a => ligne(a) + (a.millesime_label ? ` — ${a.millesime_label}` : '')), '')
  }
  out.push('## Jokers (coups de cœur de la rédaction)', '')
  for (const [y, l] of parAnnee(albums.filter(a => a.is_joker && a.critique_url), annee)) {
    out.push(`### Jokers ${y}`, '', ...l.map(ligne), '')
  }
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}
