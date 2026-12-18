import { z } from 'zod';

/**
 * Configuration du moteur de règles (AD-8) : un document JSON, jamais modifié une fois
 * enregistré. Les clés (`key`) référencent le catalogue de critères (table `criteria`) :
 * ajouter un critère = une ligne de catalogue et une entrée ici, sans modifier de code.
 */

const direction = z.enum(['higher', 'lower']);

const criterionSchema = z
  .object({
    key: z.string().min(1),
    /** Poids relatif : seuls les rapports entre poids comptent. */
    weight: z.number().positive({ message: 'le poids doit être strictement positif' }),
    min: z.number().optional(),
    max: z.number().optional(),
    /** `lower` : plus la valeur est basse, meilleur est le score (ex. absences). */
    direction: direction.default('higher'),
    /** Valeur utilisée quand l'étudiant n'en a pas pour ce critère. */
    missing: z.number().optional(),
  })
  .refine((c) => c.min === undefined || c.max === undefined || c.min < c.max, {
    message: 'min doit être inférieur à max',
    path: ['min'],
  });

const thresholdSchema = z.object({
  key: z.string().min(1),
  /** Valeur minimale exigée : en dessous, l'étudiant est inéligible. */
  min: z.number(),
  missing: z.number().optional(),
});

const bonusSchema = z.object({
  key: z.string().min(1),
  equals: z.union([z.number(), z.boolean()]),
  points: z.number(),
});

const tiebreakerSchema = z.object({
  key: z.string().min(1),
  direction,
  missing: z.number().optional(),
});

export const ruleConfigSchema = z
  .object({
    criteria: z.array(criterionSchema).min(1, { message: 'au moins un critère est requis' }),
    thresholds: z.array(thresholdSchema).default([]),
    bonuses: z.array(bonusSchema).default([]),
    tiebreakers: z.array(tiebreakerSchema).default([]),
  })
  .refine((config) => new Set(config.criteria.map((c) => c.key)).size === config.criteria.length, {
    message: 'critère en double',
    path: ['criteria'],
  });
export type RuleConfig = z.infer<typeof ruleConfigSchema>;
export type Criterion = RuleConfig['criteria'][number];
export type Threshold = RuleConfig['thresholds'][number];
export type Bonus = RuleConfig['bonuses'][number];
export type Tiebreaker = RuleConfig['tiebreakers'][number];

/** Extrait du catalogue de critères (table `criteria`) dont le moteur a besoin. */
export const criterionCatalogSchema = z.array(
  z.object({ key: z.string().min(1), source: z.enum(['column', 'attribute']) }),
);
export type CriterionCatalog = z.infer<typeof criterionCatalogSchema>;

export const CEFR_LEVELS = ['A2', 'B1', 'B2', 'C1', 'C2'] as const;
export const cefrLevelSchema = z.enum(CEFR_LEVELS);
export type CefrLevel = z.infer<typeof cefrLevelSchema>;

/** Étudiant vu par le moteur de règles. `id` est l'identifiant externe stable (AD-15). */
export const ruleStudentSchema = z.object({
  id: z.string().min(1),
  gpa: z.number().min(0).max(4),
  englishTest: z.enum(['TOEIC', 'IELTS']),
  englishScore: z.number().min(0),
  associativeScore: z.number().min(0).max(100),
  /** Valeurs des critères ajoutés par l'administrateur, indexées par clé du catalogue. */
  attributes: z.record(z.string(), z.union([z.number(), z.boolean()])),
  /** Identifiants des destinations, dans l'ordre de préférence. */
  wishes: z
    .array(z.string().min(1))
    .max(5, { message: '5 vœux au plus' })
    .refine((wishes) => new Set(wishes).size === wishes.length, { message: 'vœux en double' }),
});
export type RuleStudent = z.infer<typeof ruleStudentSchema>;

/** Destination vue par le moteur de règles : `null` = pas de seuil. */
export const ruleDestinationSchema = z.object({
  id: z.string().min(1),
  places: z.int().min(0),
  minGpa: z.number().min(0).max(4).nullable(),
  minEnglishLevel: cefrLevelSchema.nullable(),
});
export type RuleDestination = z.infer<typeof ruleDestinationSchema>;
