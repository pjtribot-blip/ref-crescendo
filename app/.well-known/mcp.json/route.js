import { MCP_TOOL_NAMES } from '@/lib/mcp'
import { SITE_URL } from '@/lib/site'

// Déclaration du serveur MCP (« server card ») : un agent qui visite le site
// découvre qu'il peut l'interroger directement via SITE_URL/mcp.
export const dynamic = 'force-static'

export function GET() {
  return Response.json({
    name: 'be.crescendo-magazine.phono/phono-crescendo',
    title: 'Phono.Crescendo — Crescendo Magazine',
    description: 'Critiques de disques de musique classique de Crescendo Magazine (Belgique, depuis 1993) : plus de 5 000 critiques, Millésimes, Jokers et palmarès ICMA. Lecture seule, sans clé.',
    version: '1.0.0',
    websiteUrl: SITE_URL,
    remotes: [{ type: 'streamable-http', url: `${SITE_URL}/mcp` }],
    authentication: { required: false },
    tools: MCP_TOOL_NAMES,
    license: 'CC BY-NC-SA 4.0 (contenus) : citer Crescendo Magazine avec lien',
    documentation: `${SITE_URL}/demander#connecteur`,
  }, { headers: { 'Access-Control-Allow-Origin': '*' } })
}
