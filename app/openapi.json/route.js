import { SITE_URL } from '@/lib/site'

// Description OpenAPI 3.1 de l'API publique de Phono (lecture seule, sans clé).
// Les outils pour développeurs et les agents IA la lisent pour savoir comment interroger Phono.
export const dynamic = 'force-static'

const str = (description, extra = {}) => ({ type: 'string', description, ...extra })
const nullable = t => ({ type: [t, 'null'] })

const Millesime = {
  type: ['object', 'null'],
  properties: { annee: { type: 'integer' }, label: nullable('string') },
}

const spec = {
  openapi: '3.1.0',
  info: {
    title: 'Phono.Crescendo — API publique',
    version: '1.0.0',
    description: 'API en lecture seule, sans clé, des critiques de disques de Crescendo Magazine (Bruxelles, depuis 1993), de ses Millésimes et de ses Jokers. Les métadonnées sont sous licence CC BY-NC-SA 4.0 : citer « Crescendo Magazine » avec le lien vers la critique. Le texte des critiques n’est pas diffusé ; il se lit sur crescendo-magazine.be.\n\nRead-only, keyless API for the classical record reviews of Crescendo Magazine (Brussels, since 1993), with its Millésimes and Jokers awards. Metadata licensed CC BY-NC-SA 4.0: credit “Crescendo Magazine” with a link to the review.',
    contact: { name: 'Crescendo Magazine', url: `${SITE_URL}/agents` },
    license: { name: 'CC BY-NC-SA 4.0', url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/' },
  },
  externalDocs: { description: 'Pour les agents / For agents', url: `${SITE_URL}/agents` },
  servers: [{ url: SITE_URL }],
  paths: {
    '/api/search': {
      get: {
        operationId: 'rechercher',
        summary: 'Recherche rapide / Quick search',
        description: 'Cherche dans les noms de compositeurs, les labels et les titres de disques (insensible aux accents). Cinq résultats au plus par catégorie.',
        parameters: [{ name: 'q', in: 'query', required: true, schema: str('Texte recherché (2 caractères au moins)', { minLength: 2 }), example: 'Beethoven' }],
        responses: {
          200: {
            description: 'Résultats par catégorie',
            content: { 'application/json': { schema: {
              type: 'object',
              properties: {
                compositeurs: { type: 'array', items: { type: 'object', properties: {
                  id: str('Identifiant, à réutiliser dans /api/compositeurs/{id}'), name: { type: 'string' },
                  nationality: nullable('string'), born: nullable('integer'), died: nullable('integer'), period: nullable('string'),
                } } },
                labels: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, count: { type: 'integer' } } } },
                albums: { type: 'array', items: { type: 'object', properties: {
                  id: { type: 'string' }, title: { type: 'string' }, composer: nullable('string'), label: nullable('string'),
                  year: nullable('integer'), critique_url: { type: 'string', format: 'uri' }, cover_url: nullable('string'),
                } } },
              },
            } } },
          },
        },
      },
    },
    '/api/compositeurs/{id}': {
      get: {
        operationId: 'ficheCompositeur',
        summary: 'Disques critiqués pour un compositeur / Reviewed recordings for one composer',
        description: 'Millésimes d’abord, puis Jokers, puis les critiques les plus récentes.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: str('Identifiant du compositeur (voir /api/search)'), example: 'johann-sebastian-bach' },
          { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 50, default: 6 } },
        ],
        responses: {
          200: {
            description: 'Fiche du compositeur',
            content: { 'application/json': { schema: {
              type: 'object',
              properties: {
                id: { type: 'string' }, name: { type: 'string' }, url: { type: 'string', format: 'uri' },
                count: { type: 'integer', description: 'Nombre total de critiques' },
                jokers: { type: 'integer' }, millesimes: { type: 'integer' },
                albums: { type: 'array', items: { type: 'object', properties: {
                  title: { type: 'string' }, label: nullable('string'), year: nullable('integer'),
                  critique_url: { type: 'string', format: 'uri' }, cover_url: nullable('string'),
                  joker: { type: 'boolean' }, millesime: Millesime,
                } } },
              },
            } } },
          },
          404: { description: 'Compositeur inconnu' },
        },
      },
    },
    '/api/jokers': {
      get: {
        operationId: 'derniersJokers',
        summary: 'Derniers Jokers / Latest Jokers',
        parameters: [{ name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 20, default: 5 } }],
        responses: {
          200: {
            description: 'Les Jokers les plus récents',
            content: { 'application/json': { schema: {
              type: 'object',
              properties: {
                url: { type: 'string', format: 'uri' },
                jokers: { type: 'array', items: { type: 'object', properties: {
                  title: { type: 'string' }, label: nullable('string'), composers: { type: 'array', items: { type: 'string' } },
                  date: nullable('string'), critique_url: { type: 'string', format: 'uri' }, cover_url: nullable('string'),
                } } },
              },
            } } },
          },
        },
      },
    },
    '/api/export/distinctions': {
      get: {
        operationId: 'exportDistinctions',
        summary: 'Tous les Millésimes et Jokers / Every Millésime and Joker',
        description: 'Export complet, mis à jour chaque jour. Également publié chaque semaine en CSV sur github.com/pjtribot-blip/crescendo-open-data.',
        responses: {
          200: {
            description: 'Export complet',
            content: { 'application/json': { schema: {
              type: 'object',
              properties: {
                source: { type: 'string' }, licence: { type: 'string' }, genere_le: { type: 'string', format: 'date-time' }, total: { type: 'integer' },
                albums: { type: 'array', items: { type: 'object', properties: {
                  id: { type: 'string' }, titre: { type: 'string' }, titre_critique: nullable('string'),
                  compositeurs: { type: 'array', items: { type: 'string' } }, label: nullable('string'),
                  date_critique: nullable('string'), critique_url: { type: 'string', format: 'uri' },
                  millesime_annee: nullable('integer'), millesime_categorie: nullable('string'), millesime_libelle: nullable('string'),
                  joker: { type: 'boolean' },
                } } },
              },
            } } },
          },
        },
      },
    },
  },
}

export function GET() {
  return Response.json(spec, {
    headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'public, s-maxage=86400' },
  })
}
