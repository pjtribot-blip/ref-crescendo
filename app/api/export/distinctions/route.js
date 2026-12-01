import { supabase } from '@/lib/supabase'
import { visibleLabel } from '@/lib/excluded-labels'

// Export public des distinctions Crescendo (Millésimes et Jokers), pour le dépôt
// de données ouvertes github.com/pjtribot-blip/crescendo-open-data (mis à jour chaque semaine).
// Licence CC BY-NC-SA 4.0 : citer Crescendo Magazine avec le lien vers la critique.
export const revalidate = 86400

const COLONNES = 'id, title, article_title, composers, label, published_at, critique_url, millesime_annee, millesime_categorie, millesime_label, is_joker, notes'

// Les quatre notes de la critique (Son, Livret, Répertoire, Interprétation) sont stockées
// dans albums.notes sous des clés en minuscules, parfois tronquées par l'ancien analyseur
// (« pertoire », « tation ») : on les ramène à quatre champs stables.
const CLES_NOTES = [
  ['note_son', /^son$/],
  ['note_livret', /^livret$/],
  ['note_repertoire', /pertoire$/],
  ['note_interpretation', /tation$/],
]
function lireNotes(notes) {
  const out = { note_son: null, note_livret: null, note_repertoire: null, note_interpretation: null }
  if (!notes || typeof notes !== 'object') return out
  for (const [cle, valeur] of Object.entries(notes)) {
    const k = String(cle).trim().toLowerCase()
    const champ = CLES_NOTES.find(([, re]) => re.test(k))?.[0]
    if (!champ || valeur == null || valeur === '') continue
    const v = String(valeur).trim().replace('–', '-')
    out[champ] = /^\d+(\.\d+)?$/.test(v) ? Number(v) : v
  }
  return out
}

// Interprètes : la table interprets donne, par nom, la liste des albums ; on l'inverse.
async function interpretesParAlbum() {
  const parAlbum = new Map()
  for (let from = 0; ; from += 1000) {
    const { data: page, error } = await supabase
      .from('interprets')
      .select('name, album_ids')
      .order('name')
      .range(from, from + 999)
    if (error || !page) break
    for (const i of page) {
      for (const id of i.album_ids || []) {
        if (!parAlbum.has(id)) parAlbum.set(id, [])
        parAlbum.get(id).push(i.name)
      }
    }
    if (page.length < 1000) break
  }
  return parAlbum
}

export async function GET() {
  // Lecture par pages de 1 000 (limite de Supabase par requête)
  // albums.interpretes (relevé du cartouche) est préféré ; la colonne peut ne pas encore exister
  const essai = await supabase.from('albums').select('interpretes').limit(1)
  const colonnes = essai.error ? COLONNES : `${COLONNES}, interpretes`
  const data = []
  for (let from = 0; ; from += 1000) {
    const { data: page, error } = await supabase
      .from('albums')
      .select(colonnes)
      .or('millesime_annee.not.is.null,is_joker.eq.true')
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('id')
      .range(from, from + 999)
    if (error) return Response.json({ error: error.message }, { status: 500 })
    data.push(...(page || []))
    if (!page || page.length < 1000) break
  }
  const interpretes = await interpretesParAlbum()
  const albums = data.map(a => ({
    id: a.id,
    titre: (a.title || a.article_title || '').trim(),
    titre_critique: a.article_title || null,
    compositeurs: a.composers || [],
    interpretes: a.interpretes?.length ? a.interpretes : (interpretes.get(a.id) || []),
    label: visibleLabel(a.label) || null,
    date_critique: a.published_at ? String(a.published_at).slice(0, 10) : null,
    critique_url: a.critique_url,
    millesime_annee: a.millesime_annee || null,
    millesime_categorie: a.millesime_categorie || null,
    millesime_libelle: a.millesime_label || null,
    joker: !!a.is_joker,
    ...lireNotes(a.notes),
  }))
  return Response.json({
    source: 'Crescendo Magazine — Phono.Crescendo (https://phono.crescendo-magazine.be)',
    licence: 'CC BY-NC-SA 4.0',
    genere_le: new Date().toISOString(),
    total: albums.length,
    albums,
  }, { headers: { 'Access-Control-Allow-Origin': '*' } })
}
