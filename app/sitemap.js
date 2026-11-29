import { supabase } from '@/lib/supabase'

import { SITE_URL as BASE_URL } from '@/lib/site'
import { fetchAllAlbums } from '@/lib/stats-counts'
import { visibleLabel } from '@/lib/excluded-labels'

// Sitemap mis en cache une journée : sans ce cache, chaque requête d'un robot sur
// sitemap.xml relançait un SELECT sur toute la table compositeurs.
export const revalidate = 86400

const ANNEES_MILLESIMES = ['2021', '2022', '2023', '2024', '2025', '2026']

const STATIC_ROUTES = [
  { path: '/', priority: 1.0, changeFrequency: 'daily' },
  { path: '/albums', priority: 0.9, changeFrequency: 'daily' },
  { path: '/compositeurs', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/compositrices', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/interpretes', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/labels', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/millesimes', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/millesimes/matrimoine', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/palmares', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/icma', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/belgique', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/jokers', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/statistiques', priority: 0.7, changeFrequency: 'weekly' },
  { path: '/recherche', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/demander', priority: 0.6, changeFrequency: 'monthly' },
  { path: '/agents', priority: 0.5, changeFrequency: 'monthly' },
]

export default async function sitemap() {
  const now = new Date()

  const { data: compositeurs } = await supabase.from('compositeurs').select('id')
  const albums = await fetchAllAlbums('label').catch(() => [])
  const labels = [...new Set(albums.map(a => a.label).filter(l => l && visibleLabel(l)))].sort()
  const interpretes = await tousLesInterpretes().catch(() => [])

  const staticEntries = STATIC_ROUTES.map(r => ({
    url: `${BASE_URL}${r.path === '/' ? '' : r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }))

  const millesimesEntries = ANNEES_MILLESIMES.map(annee => ({
    url: `${BASE_URL}/millesimes/${annee}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const palmaresEntries = ANNEES_MILLESIMES.map(annee => ({
    url: `${BASE_URL}/palmares/${annee}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const compositeursEntries = (compositeurs || []).map(c => ({
    url: `${BASE_URL}/compositeurs/${encodeURIComponent(c.id)}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const labelsEntries = labels.map(l => ({
    url: `${BASE_URL}/labels/${encodeURIComponent(l)}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.5,
  }))

  const interpretesEntries = interpretes.map(n => ({
    url: `${BASE_URL}/interpretes/${encodeURIComponent(n)}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.4,
  }))

  return [
    ...staticEntries,
    ...millesimesEntries,
    ...palmaresEntries,
    ...compositeursEntries,
    ...labelsEntries,
    ...interpretesEntries,
  ]
}

// Noms de tous les interprètes (la table dépasse la limite de 1 000 lignes par requête)
async function tousLesInterpretes() {
  const noms = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('interprets').select('name').order('name').range(from, from + 999)
    if (error) throw error
    noms.push(...(data || []).map(r => r.name).filter(Boolean))
    if (!data || data.length < 1000) break
  }
  return noms
}
