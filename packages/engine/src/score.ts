// Score d'un étudiant pour une destination (AD-15) : somme pondérée des critères normalisés,
// sur 100, plus les points des bonus. Une seule définition, utilisée par tous les algorithmes.
import type { RuleConfig, RuleDestination, RuleStudent } from '@mobility/shared';
import { normalize, SYSTEM_BOUNDS, studentValue } from './values';

export function score(student: RuleStudent, _destination: RuleDestination, config: RuleConfig): number {
  let weighted = 0;
  let totalWeight = 0;
  for (const criterion of config.criteria) {
    const found = studentValue(student, criterion.key);
    const raw = found ?? criterion.missing;
    if (raw === undefined) {
      throw new Error(`Valeur absente pour le critère « ${criterion.key} » et aucune valeur « missing » configurée.`);
    }
    const [defaultMin, defaultMax] = SYSTEM_BOUNDS[criterion.key] ?? [undefined, undefined];
    const min = criterion.min ?? defaultMin;
    const max = criterion.max ?? defaultMax;
    if (min === undefined || max === undefined) {
      throw new Error(`Le critère « ${criterion.key} » n'a ni « min » ni « max ».`);
    }
    weighted += criterion.weight * normalize(Number(raw), min, max, criterion.direction);
    totalWeight += criterion.weight;
  }

  let bonus = 0;
  for (const { key, equals, points } of config.bonuses) {
    if (studentValue(student, key) === equals) bonus += points;
  }
  return (100 * weighted) / totalWeight + bonus;
}
