import { fluxRss } from '@/lib/rss'

// Flux RSS : les 50 derniers Jokers (coups de cœur) de la rédaction de Crescendo Magazine.
export const revalidate = 3600

export function GET() {
  return fluxRss({
    titre: 'Phono.Crescendo — Jokers Crescendo',
    description: 'Les derniers Jokers de Crescendo Magazine : les coups de cœur discographiques de la rédaction.',
    chemin: '/jokers/rss.xml',
    jokersSeulement: true,
  })
}
