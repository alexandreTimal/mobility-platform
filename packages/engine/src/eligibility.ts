// Éligibilité d'un étudiant à une destination (AD-15) : une seule définition pour tous les
// algorithmes. Les seuils de la destination passent avant ceux de la configuration.
import type { Ineligibility, RuleConfig, RuleDestination, RuleStudent } from '@mobility/shared';
import { CEFR_RANK } from './english';
import { studentValue } from './values';

/** Le premier seuil non atteint, ou `null` si l'étudiant est éligible. */
export function eligibility(
  student: RuleStudent,
  destination: RuleDestination,
  config: RuleConfig,
): Ineligibility | null {
  if (destination.minGpa !== null && student.gpa < destination.minGpa) {
    return { criterion: 'gpa', threshold: destination.minGpa };
  }
  if (destination.minEnglishLevel !== null) {
    const required = CEFR_RANK[destination.minEnglishLevel];
    if ((studentValue(student, 'english_score') as number) < required) {
      return { criterion: 'english_score', threshold: required };
    }
  }
  for (const { key, min, missing } of config.thresholds) {
    const value = studentValue(student, key) ?? missing;
    if (value === undefined || Number(value) < min) return { criterion: key, threshold: min };
  }
  return null;
}
