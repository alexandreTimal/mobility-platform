/**
 * Contrat des endpoints catalogue / fiche (AD-2) : `GET /api/v1/destinations`
 * (liste + filtres) et `GET /api/v1/destinations/{slug}` (fiche détaillée).
 *
 * Les colonnes de fiche (`seats`, `minGpa`, `minEnglishLevel`, `teachingLanguages`,
 * `durationMonths`, `period`, `tuitionFeesEur`, `description`, `costOfLiving`) sont
 * `null` tant que l'issue #12 ne remplit pas `data/` ; elles sont donc nullable ici
 * et le rendu web gère le manque. Le contenu réel sourcé (`ranking`, `sources`,
 * `engineeringPrograms`) est toujours présent (seed).
 */
import { z } from 'zod';

export const CONTINENT_VALUES = ['europe', 'asia', 'north-america', 'africa', 'south-america', 'oceania'] as const;

export const continentSchema = z.enum(CONTINENT_VALUES);
export type Continent = z.infer<typeof continentSchema>;

/** Niveaux CECRL retenus pour `minEnglishLevel` (cohérent avec la base). */
export const CEFR_LEVEL_VALUES = ['A2', 'B1', 'B2', 'C1', 'C2'] as const;
export const cefrLevelSchema = z.enum(CEFR_LEVEL_VALUES);
export type CefrLevel = z.infer<typeof cefrLevelSchema>;

/** Classement THE 2027 tel que stocké/renvoyé (`the_name` → `theName` en JSON). */
export const rankingSchema = z.object({
  name: z.string(),
  rank: z.string().nullable(),
  tied: z.boolean(),
  status: z.enum(['ranked', 'reporter']),
  theName: z.string().nullable(),
  source: z.string().url(),
});
export type Ranking = z.infer<typeof rankingSchema>;

/** Sources des données réelles (identiques à celles de `data/raw`, clés en camelCase). */
export const destinationSourcesSchema = z.object({
  identity: z.string().url(),
  coordinates: z.string().url(),
  website: z.string().url(),
  engineeringPrograms: z.string().url(),
});
export type DestinationSources = z.infer<typeof destinationSourcesSchema>;

/** Coût de la vie mensuel (montants en €) — nullable tant que #12 n'a pas rempli `data/`. */
export const costOfLivingSchema = z.object({
  housingEur: z.number().int().nonnegative(),
  foodEur: z.number().int().nonnegative(),
  transportEur: z.number().int().nonnegative(),
  totalMonthlyEur: z.number().int().nonnegative(),
  source: z.string(),
});
export type CostOfLiving = z.infer<typeof costOfLivingSchema>;

/** Ligne résumée renvoyée par le catalogue (champs utiles au tri/filtre/affichage rapide). */
export const destinationSummarySchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  nameLocal: z.string().nullable(),
  city: z.string(),
  country: z.string(),
  countryCode: z.string().regex(/^[A-Z]{2}$/, 'code ISO 3166-1 alpha-2 attendu'),
  continent: continentSchema,
  website: z.string().url(),
  engineeringPrograms: z.string(),
  ranking: rankingSchema,
  // Champs utiles à la carte (#27) et à la vue liste : coordonnées, langues, niveau
  // d'anglais et coût de la vie. `costOfLiving` reste nullable tant que #12 n'a pas
  // rempli `data/` ; les autres sont présents dans la table (latitude/longitude non null,
  // teachingLanguages/minEnglishLevel nullables).
  latitude: z.number(),
  longitude: z.number(),
  teachingLanguages: z.array(z.string()).nullable(),
  minEnglishLevel: cefrLevelSchema.nullable(),
  costOfLiving: costOfLivingSchema.nullable(),
});
export type DestinationSummary = z.infer<typeof destinationSummarySchema>;

/**
 * Filtres du catalogue (requête `GET /api/v1/destinations`). Tous optionnels.
 * - `englishLevel` : destinations accessibles avec ce niveau CECRL, soit
 *   `minEnglishLevel` nul (#12 non fait) ou ≤ au niveau demandé.
 * - `maxCostOfLiving` : coût de la vie mensuel ≤ valeur ; exclut les destinations
 *   sans coût de la vie connu (null) quand le filtre est appliqué.
 */
export const destinationFiltersSchema = z.object({
  continent: continentSchema.optional(),
  country: z.string().trim().min(1).optional(),
  countryCode: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional(),
  language: z.string().trim().min(1).optional(),
  englishLevel: cefrLevelSchema.optional(),
  maxCostOfLiving: z.number().int().min(0).optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0),
});
export type DestinationFilters = z.infer<typeof destinationFiltersSchema>;

export const destinationListResponseSchema = z.object({
  items: z.array(destinationSummarySchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int(),
  offset: z.number().int(),
});
export type DestinationListResponse = z.infer<typeof destinationListResponseSchema>;

/** Fiche détaillée : identité réelle + colonnes de fiche (nullable avant #12). */
export const destinationDetailSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  name: z.string(),
  nameLocal: z.string().nullable(),
  city: z.string(),
  country: z.string(),
  countryCode: z.string().regex(/^[A-Z]{2}$/),
  continent: continentSchema,
  latitude: z.number(),
  longitude: z.number(),
  wikidataId: z.string(),
  website: z.string().url(),
  ranking: rankingSchema,
  engineeringPrograms: z.string(),
  sources: destinationSourcesSchema,
  notes: z.string().nullable(),
  // Conditions d'accès / infos pratiques (fictives, null tant que #12 n'a pas fourni `data/`).
  seats: z.number().int().positive().nullable(),
  minGpa: z.number().min(0).max(4).nullable(),
  minEnglishLevel: cefrLevelSchema.nullable(),
  teachingLanguages: z.array(z.string()).nullable(),
  durationMonths: z.number().int().positive().nullable(),
  period: z.enum(['S1', 'S2', 'year']).nullable(),
  tuitionFeesEur: z.number().int().min(0).nullable(),
  description: z.string().nullable(),
  costOfLiving: costOfLivingSchema.nullable(),
});
export type DestinationDetail = z.infer<typeof destinationDetailSchema>;
