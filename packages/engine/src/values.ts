// Lecture des valeurs d'un étudiant et normalisation (AD-15). Les clés `gpa`, `english_score`
// et `associative_score` sont des colonnes du catalogue ; toute autre clé est un attribut.
import type { RuleStudent } from '@mobility/shared';
import { cefrRank } from './english';

/** Bornes par défaut des critères système (le rang CECRL va de 1 à 6). */
export const SYSTEM_BOUNDS: Readonly<Record<string, readonly [number, number]>> = {
  gpa: [0, 4],
  english_score: [1, 6],
  associative_score: [0, 100],
};

/** Valeur d'un étudiant pour une clé du catalogue ; `undefined` si elle n'existe pas. */
export function studentValue(student: RuleStudent, key: string): number | boolean | undefined {
  if (key === 'gpa') return student.gpa;
  if (key === 'associative_score') return student.associativeScore;
  if (key === 'english_score') return cefrRank(student.englishTest, student.englishScore);
  return student.attributes[key];
}

/** Ramène `value` dans [0, 1] entre `min` et `max`, en bornant les valeurs hors intervalle. */
export function normalize(value: number, min: number, max: number, direction: 'higher' | 'lower'): number {
  const ratio = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return direction === 'lower' ? 1 - ratio : ratio;
}
