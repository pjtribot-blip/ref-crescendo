import { fluxRss } from '@/lib/rss'

// Flux RSS : les 50 dernières critiques de disques de Crescendo Magazine.
export const revalidate = 3600

export function GET() {
  return fluxRss({
    titre: 'Phono.Crescendo — Nouvelles critiques',
    description: 'Les dernières critiques de disques de musique classique publiées par Crescendo Magazine (Bruxelles, depuis 1993).',
    chemin: '/rss.xml',
  })
}
