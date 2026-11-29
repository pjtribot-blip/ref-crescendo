import { supabase } from '@/lib/supabase'
import { visibleLabel } from '@/lib/excluded-labels'

// Export public des distinctions Crescendo (Millésimes et Jokers), pour le dépôt
// de données ouvertes github.com/pjtribot-blip/crescendo-open-data (mis à jour chaque semaine).
// Licence CC BY-NC-SA 4.0 : citer Crescendo Magazine avec le lien vers la critique.
export const revalidate = 86400

const COLONNES = 'id, title, article_title, composers, label, published_at, critique_url, millesime_annee, millesime_categorie, millesime_label, is_joker'

export async function GET() {
  // Lecture par pages de 1 000 (limite de Supabase par requête)
  const data = []
  for (let from = 0; ; from += 1000) {
    const { data: page, error } = await supabase
      .from('albums')
      .select(COLONNES)
      .or('millesime_annee.not.is.null,is_joker.eq.true')
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('id')
      .range(from, from + 999)
    if (error) return Response.json({ error: error.message }, { status: 500 })
    data.push(...(page || []))
    if (!page || page.length < 1000) break
  }
  const albums = data.map(a => ({
    id: a.id,
    titre: (a.title || a.article_title || '').trim(),
    titre_critique: a.article_title || null,
    compositeurs: a.composers || [],
    label: visibleLabel(a.label) || null,
    date_critique: a.published_at ? String(a.published_at).slice(0, 10) : null,
    critique_url: a.critique_url,
    millesime_annee: a.millesime_annee || null,
    millesime_categorie: a.millesime_categorie || null,
    millesime_libelle: a.millesime_label || null,
    joker: !!a.is_joker,
  }))
  return Response.json({
    source: 'Crescendo Magazine — Phono.Crescendo (https://phono.crescendo-magazine.be)',
    licence: 'CC BY-NC-SA 4.0',
    genere_le: new Date().toISOString(),
    total: albums.length,
    albums,
  }, { headers: { 'Access-Control-Allow-Origin': '*' } })
}
