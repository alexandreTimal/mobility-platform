import { z } from 'zod';

/**
 * Contrat commun à tous les algorithmes d'affectation (AD-7) : une entrée, un résultat.
 * Les identifiants sont stables (AD-15) : `slug` des destinations et identifiant externe
 * des étudiants, jamais un uuid de base.
 */

/** Seuil éliminatoire non atteint : le critère (clé du catalogue) et la valeur exigée. */
export const ineligibilitySchema = z.object({
  criterion: z.string().min(1),
  threshold: z.number(),
});
export type Ineligibility = z.infer<typeof ineligibilitySchema>;

const wishSchema = z.object({
  destinationId: z.string().min(1),
  /** Score de l'étudiant pour cette destination : le plus haut passe en premier. */
  score: z.number(),
  /** `null` si l'étudiant est éligible à cette destination. */
  ineligibility: ineligibilitySchema.nullable(),
  /**
   * Valeurs de départage à score égal, dans l'ordre de la configuration : la plus grande
   * passe en premier (le sens « plus bas = mieux » est déjà inversé par l'appelant).
   * Absent : aucun départage, le tirage au sort seedé tranche.
   */
  tiebreak: z.array(z.number()).optional(),
});

const unique = <T>(items: readonly T[], key: (item: T) => string): boolean =>
  new Set(items.map(key)).size === items.length;

export const assignmentInputSchema = z
  .object({
    /** Graine du tirage au sort qui départage les égalités de score. */
    seed: z.int(),
    destinations: z.array(z.object({ id: z.string().min(1), places: z.int().min(0) })),
    students: z.array(
      z.object({
        id: z.string().min(1),
        /** Vœux dans l'ordre de préférence. */
        wishes: z
          .array(wishSchema)
          .max(5)
          .refine((wishes) => unique(wishes, (w) => w.destinationId), { message: 'vœux en double' }),
      }),
    ),
  })
  .refine((input) => unique(input.destinations, (d) => d.id), { message: 'destinations en double' })
  .refine((input) => unique(input.students, (s) => s.id), { message: 'étudiants en double' })
  .refine(
    (input) => {
      const known = new Set(input.destinations.map((d) => d.id));
      return input.students.every((s) => s.wishes.every((w) => known.has(w.destinationId)));
    },
    { message: 'un vœu vise une destination inconnue' },
  );
export type AssignmentInput = z.infer<typeof assignmentInputSchema>;

/** Pourquoi un vœu mieux classé que la destination obtenue n'a pas été accordé. */
export const explanationSchema = z.discriminatedUnion('reason', [
  z.object({
    reason: z.literal('ineligible'),
    destinationId: z.string(),
    ...ineligibilitySchema.shape,
  }),
  z.object({
    reason: z.literal('outranked'),
    destinationId: z.string(),
    /** Score du dernier admis ; `null` si la destination n'offre aucune place. */
    lastAdmittedScore: z.number().nullable(),
  }),
  z.object({
    /** Algorithmes non stables (Boston) : la destination était déjà pleine au tour examiné. */
    reason: z.literal('full'),
    destinationId: z.string(),
    /** Tour (à partir de 1) où le vœu a été examiné : le rang du vœu. */
    round: z.int().min(1),
  }),
]);
export type Explanation = z.infer<typeof explanationSchema>;

export const assignmentResultSchema = z.object({
  /** Un élément par étudiant, trié par identifiant. */
  assignments: z.array(
    z.object({
      studentId: z.string(),
      /** `null` : étudiant non affecté. */
      destinationId: z.string().nullable(),
      /** Une explication par vœu mieux classé, dans l'ordre des vœux. */
      explanations: z.array(explanationSchema),
    }),
  ),
});
export type AssignmentResult = z.infer<typeof assignmentResultSchema>;
