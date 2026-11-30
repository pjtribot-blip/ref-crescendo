import { supabase } from './supabase'
import { visibleLabel } from './excluded-labels'
import { SITE_URL } from './site'

// Flux RSS 2.0 de Phono (nouvelles critiques, nouveaux Jokers).
// Chaque élément renvoie vers la critique complète sur crescendo-magazine.be.
const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const typeImage = u => /\.png(\?|$)/i.test(u) ? 'image/png' : /\.webp(\?|$)/i.test(u) ? 'image/webp' : 'image/jpeg'

const FIELDS = 'id, title, article_title, composers, label, published_at, critique_url, cover_url, is_joker, millesime_annee, millesime_label'

export async function fluxRss({ titre, description, chemin, jokersSeulement = false, limite = 50 }) {
  let q = supabase.from('albums').select(FIELDS)
    .not('published_at', 'is', null)
    .not('critique_url', 'is', null)
  if (jokersSeulement) q = q.eq('is_joker', true)
  const { data, error } = await q
    .order('published_at', { ascending: false })
    .order('id', { ascending: true })
    .limit(limite)
  if (error) return new Response('Phono indisponible', { status: 502, headers: { 'Cache-Control': 'no-store' } })

  const items = (data || []).map(a => {
    const titreAlbum = (a.title || a.article_title || '').trim()
    const compositeurs = Array.isArray(a.composers) ? a.composers.filter(Boolean) : []
    const label = visibleLabel(a.label)
    const distinctions = [
      a.millesime_annee ? `Millésime ${a.millesime_annee}${a.millesime_label && a.millesime_label !== `Millésime ${a.millesime_annee}` ? ` (${a.millesime_label})` : ''}` : null,
      a.is_joker ? 'Joker Crescendo' : null,
    ].filter(Boolean)
    const resume = [
      compositeurs.length ? compositeurs.join(', ') : null,
      label,
      distinctions.length ? distinctions.join(' · ') : null,
    ].filter(Boolean).join(' — ')
    return `    <item>
      <title>${esc(titreAlbum)}</title>
      <link>${esc(a.critique_url)}</link>
      <guid isPermaLink="true">${esc(a.critique_url)}</guid>
      <pubDate>${new Date(a.published_at).toUTCString()}</pubDate>
      <description>${esc(resume || 'Critique de Crescendo Magazine')}</description>
${compositeurs.map(c => `      <category>${esc(c)}</category>`).join('\n')}${compositeurs.length ? '\n' : ''}${a.is_joker ? '      <category>Joker</category>\n' : ''}${a.cover_url ? `      <enclosure url="${esc(a.cover_url)}" length="0" type="${typeImage(a.cover_url)}" />\n` : ''}    </item>`
  })

  const derniere = data?.[0]?.published_at ? new Date(data[0].published_at).toUTCString() : new Date().toUTCString()
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(titre)}</title>
    <link>${SITE_URL}${chemin.replace(/\/rss\.xml$/, '') || '/'}</link>
    <atom:link href="${SITE_URL}${chemin}" rel="self" type="application/rss+xml" />
    <description>${esc(description)}</description>
    <language>fr-BE</language>
    <copyright>Crescendo Magazine — CC BY-NC-SA 4.0 (métadonnées) ; texte des critiques © Crescendo Magazine</copyright>
    <lastBuildDate>${derniere}</lastBuildDate>
    <ttl>60</ttl>
${items.join('\n')}
  </channel>
</rss>
`
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
