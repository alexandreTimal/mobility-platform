import { z } from 'zod';
import { apiErrorSchema } from '../errors';
import {
  CEFR_LEVEL_VALUES,
  CONTINENT_VALUES,
  destinationDetailSchema,
  destinationListResponseSchema,
  destinationSummarySchema,
} from './destinations';
import { replaceWishesSchema, wishesResponseSchema } from './wishes';

/**
 * Génération de la spécification OpenAPI 3.1 à partir des schémas Zod (AD-2) :
 * le document est **produit** par ce module (jamais écrit à la main). Les exemples
 * sont décrits ici au niveau des opérations ; les structures viennent des schémas.
 */

type JsonSchema = Record<string, unknown>;

const components = new Map<string, JsonSchema>();

function jsonSchemaOf(schema: z.ZodType): JsonSchema {
  return z.toJSONSchema(schema) as unknown as JsonSchema;
}

function register(name: string, schema: z.ZodType): string {
  if (!components.has(name)) components.set(name, jsonSchemaOf(schema));
  return name;
}

function ref(name: string): JsonSchema {
  return { $ref: `#/components/schemas/${name}` };
}

const errorSchemaName = register('error', apiErrorSchema);
register('destinationSummary', destinationSummarySchema);
const detailName = register('destinationDetail', destinationDetailSchema);
const listName = register('destinationList', destinationListResponseSchema);
const wishesName = register('wishesResponse', wishesResponseSchema);
const replaceWishesName = register('replaceWishes', replaceWishesSchema);

const querySchema = (schema: z.ZodType): JsonSchema => jsonSchemaOf(schema);

function jsonBody(description: string, schemaRef: JsonSchema, example?: unknown): JsonSchema {
  return {
    description,
    required: true,
    content: { 'application/json': { schema: schemaRef, ...(example !== undefined ? { example } : {}) } },
  };
}

function jsonResponse(_status: number, description: string, schemaRef: JsonSchema, example?: unknown): JsonSchema {
  return {
    description,
    content: { 'application/json': { schema: schemaRef, ...(example !== undefined ? { example } : {}) } },
  };
}

function errorResponse(_status: number, description: string): JsonSchema {
  return {
    description,
    content: { 'application/json': { schema: ref(errorSchemaName) } },
  };
}

const filterParameters = [
  { name: 'continent', in: 'query', required: false, schema: querySchema(z.enum(CONTINENT_VALUES)) },
  { name: 'country', in: 'query', required: false, schema: querySchema(z.string().min(1)) },
  { name: 'countryCode', in: 'query', required: false, schema: querySchema(z.string().regex(/^[A-Z]{2}$/)) },
  { name: 'language', in: 'query', required: false, schema: querySchema(z.string().min(1)) },
  { name: 'englishLevel', in: 'query', required: false, schema: querySchema(z.enum(CEFR_LEVEL_VALUES)) },
  { name: 'maxCostOfLiving', in: 'query', required: false, schema: querySchema(z.number().int().min(0)) },
  { name: 'limit', in: 'query', required: false, schema: querySchema(z.number().int().min(1).max(100)) },
  { name: 'offset', in: 'query', required: false, schema: querySchema(z.number().int().min(0)) },
];

export function buildOpenApiDocument(): Record<string, unknown> {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Isthme · API Mobilité',
      version: '1.0.0',
      description:
        'Plateforme de mobilité internationale (partenariats fictifs). Contrat généré depuis les schémas Zod (AD-2).',
    },
    servers: [{ url: '/api/v1' }],
    tags: [{ name: 'catalogue' }, { name: 'vœux' }, { name: 'meta' }],
    paths: {
      '/destinations': {
        get: {
          tags: ['catalogue'],
          summary: 'Catalogue des destinations',
          description: 'Liste paginée et filtrable (continent, pays, langue, niveau d’anglais, coût de la vie).',
          parameters: filterParameters,
          responses: {
            200: jsonResponse(200, 'Liste filtrée et paginée.', ref(listName), {
              items: [],
              total: 0,
              limit: 50,
              offset: 0,
            }),
            422: errorResponse(422, 'Filtres invalides.'),
          },
        },
      },
      '/destinations/{slug}': {
        get: {
          tags: ['catalogue'],
          summary: 'Fiche d’une destination',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: querySchema(z.string()) }],
          responses: {
            200: jsonResponse(
              200,
              'Fiche complète (colonnes de fiche nulles tant que #12 non fait).',
              ref(detailName),
              {
                slug: 'example-university',
              },
            ),
            404: errorResponse(404, 'Destination introuvable.'),
          },
        },
      },
      '/me/wishes': {
        get: {
          tags: ['vœux'],
          summary: 'Liste des vœux de l’étudiant connecté',
          security: [{ cookieAuth: [] }, { bearerAuth: [] }],
          responses: {
            200: jsonResponse(200, 'Vœux ordonnés + version courante.', ref(wishesName), { version: 1, wishes: [] }),
            401: errorResponse(401, 'Authentification requise.'),
            403: errorResponse(403, 'Accès refusé (rôle non étudiant).'),
            404: errorResponse(404, 'Aucun profil étudiant.'),
          },
        },
        put: {
          tags: ['vœux'],
          summary: 'Remplace la liste des vœux',
          description:
            'Remplace la liste entière (1..5 slugs ordonnés). En-tête `If-Match` = version courante ; ' +
            '409 WISH_VERSION_CONFLICT si divergente, 409 WISHES_CLOSED si la campagne n’est pas `open`.',
          security: [{ cookieAuth: [] }, { bearerAuth: [] }],
          parameters: [
            {
              name: 'If-Match',
              in: 'header',
              required: true,
              description: 'Version courante des vœux (`wishes_version`).',
              schema: querySchema(z.number().int().min(1)),
            },
          ],
          requestBody: jsonBody('Liste ordonnée de slugs d’universités (ordre = rangs 1..n).', ref(replaceWishesName), {
            destinationSlugs: ['example-university', 'example-other'],
          }),
          responses: {
            200: jsonResponse(200, 'Vœux remplacés (nouvelle version).', ref(wishesName), {
              version: 2,
              wishes: [],
            }),
            401: errorResponse(401, 'Authentification requise.'),
            403: errorResponse(403, 'Accès refusé (rôle non étudiant) ou origine CSRF invalide.'),
            409: jsonResponse(409, 'Conflit de version ou campagne fermée.', ref(errorSchemaName), {
              error: { code: 'WISH_VERSION_CONFLICT', message: 'La liste a changé.', details: { currentVersion: 2 } },
            }),
            422: jsonResponse(422, 'Liste invalide (0..>5, doublon, slug inconnu).', ref(errorSchemaName), {
              error: { code: 'VALIDATION_ERROR', message: 'Liste invalide.' },
            }),
          },
        },
      },
      '/openapi.json': {
        get: {
          tags: ['meta'],
          summary: 'Spécification OpenAPI',
          description: 'Document généré depuis les schémas Zod.',
          responses: {
            200: {
              description: 'Document OpenAPI 3.1.',
              content: { 'application/json': { schema: querySchema(z.object({}).passthrough()) } },
            },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        cookieAuth: { type: 'apiKey', in: 'cookie', name: 'session' },
        bearerAuth: { type: 'http', scheme: 'bearer' },
      },
      schemas: Object.fromEntries(components),
    },
  };
}
