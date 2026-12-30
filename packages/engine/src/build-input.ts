// Pont entre le moteur de règles et les algorithmes : calcule, pour chaque vœu, le score, l'éligibilité
// et les valeurs de départage, et produit l'entrée d'affectation (AD-7, AD-15).
import {
  type AssignmentInput,
  type RuleConfig,
  type RuleDestination,
  type RuleStudent,
  ruleDestinationSchema,
  ruleStudentSchema,
} from '@mobility/shared';
import { eligibility } from './eligibility';
import { compareIds } from './priority';
import { score } from './score';
import { studentValue } from './values';

export interface BuildParams {
  /** Graine du tirage au sort qui départage les égalités totales. */
  readonly seed: number;
  readonly config: RuleConfig;
  readonly destinations: readonly RuleDestination[];
  readonly students: readonly RuleStudent[];
}

/** Valeurs de départage d'un étudiant : la plus grande passe en premier, sens « lower » inversé. */
function tiebreakValues(student: RuleStudent, config: RuleConfig): number[] {
  return config.tiebreakers.map(({ key, direction, missing }) => {
    const raw = studentValue(student, key) ?? missing;
    if (raw === undefined) {
      throw new Error(`Valeur absente pour le départage « ${key} » et aucune valeur « missing » configurée.`);
    }
    return direction === 'lower' ? 0 - Number(raw) : Number(raw);
  });
}

/**
 * Entrée d'affectation canonique : étudiants et destinations triés par identifiant, donc
 * indépendante de l'ordre reçu. Lève une erreur si une entrée est invalide.
 */
export function buildAssignmentInput({ seed, config, destinations, students }: BuildParams): AssignmentInput {
  const parsedDestinations = destinations.map((d) => ruleDestinationSchema.parse(d));
  const parsedStudents = students.map((s) => ruleStudentSchema.parse(s));
  const byId = new Map(parsedDestinations.map((d) => [d.id, d]));

  return {
    seed,
    destinations: parsedDestinations.map(({ id, places }) => ({ id, places })).sort((a, b) => compareIds(a.id, b.id)),
    students: parsedStudents
      .map((student) => {
        const tiebreak = config.tiebreakers.length > 0 ? tiebreakValues(student, config) : undefined;
        return {
          id: student.id,
          wishes: student.wishes.map((destinationId) => {
            const destination = byId.get(destinationId);
            if (destination === undefined) {
              throw new Error(`Le vœu de « ${student.id} » vise la destination inconnue « ${destinationId} ».`);
            }
            return {
              destinationId,
              score: score(student, destination, config),
              ineligibility: eligibility(student, destination, config),
              ...(tiebreak === undefined ? {} : { tiebreak }),
            };
          }),
        };
      })
      .sort((a, b) => compareIds(a.id, b.id)),
  };
}
