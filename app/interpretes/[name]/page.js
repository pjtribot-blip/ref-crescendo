import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { listeCritiquesJsonLd, jsonLdScript } from '@/lib/json-ld'

// Fiche mise en cache une journée : les pages interprètes sont liées depuis /interpretes
// et suivies par les robots. Sans ce cache, chaque passage relançait deux requêtes
// Supabase (dont un .in sur la liste d'albums) ; ISR → un rendu par jour, puis cache.
export const revalidate = 86400

export default async function InterpretePage({ params }) {
  const resolvedParams = await params
  const decodedName = decodeURIComponent(resolvedParams.name)

  const { data: interprete } = await supabase
    .from('interprets')
    .select('name, nb_albums, album_ids')
    .eq('name', decodedName)
    .maybeSingle()

  // Deux sources : la table interprets (historique, alimentée une fois) et la colonne
  // albums.interpretes (relevée dans le cartouche à chaque passage). On réunit les deux.
  const CHAMPS = 'id, title, article_title, label, published_at, critique_url, cover_url'
  const [anciens, recents] = await Promise.all([
    interprete?.album_ids?.length
      ? supabase.from('albums').select(CHAMPS).in('id', interprete.album_ids)
      : Promise.resolve({ data: [] }),
    supabase.from('albums').select(CHAMPS).contains('interpretes', [decodedName]),
  ])
  const parId = new Map()
  for (const a of [...(anciens.data || []), ...(recents.data || [])]) parId.set(a.id, a)
  const albums = [...parId.values()].sort((x, y) => String(y.published_at || '').localeCompare(String(x.published_at || '')))

  if (!albums.length) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-light mb-2 text-stone-800">{decodedName}</h1>
        <p className="text-stone-500 mb-8">Interprète introuvable.</p>
        <Link href="/interpretes" className="text-stone-600 underline">← Retour</Link>
      </main>
    )
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-10">
      <Link href="/interpretes" className="text-sm text-stone-500 underline mb-4 inline-block">← Tous les interprètes</Link>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(listeCritiquesJsonLd({ name: `${decodedName} — critiques Crescendo`, path: `/interpretes/${encodeURIComponent(decodedName)}`, description: `Disques de ${decodedName} chroniqués par Crescendo Magazine.`, albums: albums || [] }))} />
      <h1 className="text-3xl font-light mb-2 text-stone-800">{decodedName}</h1>
      <p className="text-stone-500 mb-8">{albums.length} album{albums.length > 1 ? 's' : ''}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {albums?.map((a) => (
          <a key={a.id} href={a.critique_url} target="_blank" rel="noopener noreferrer" className="block border border-stone-200 rounded-lg overflow-hidden hover:border-stone-400 transition-all">
            {a.cover_url ? (
              <div className="aspect-square bg-stone-100 overflow-hidden">
                <img src={a.cover_url} alt="" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="aspect-square bg-stone-100 flex items-center justify-center">
                <span className="text-stone-300 text-4xl">♪</span>
              </div>
            )}
            <div className="p-3">
              <p className="font-medium text-stone-800 text-sm mb-1">{a.title || a.article_title}</p>
              <p className="text-xs text-stone-400">
                {a.label && `${a.label}`}
                {a.published_at ? ` · ${new Date(a.published_at).getFullYear()}` : ''}
              </p>
            </div>
          </a>
        ))}
      </div>
    </main>
  )
}
