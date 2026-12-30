// Vérifie qu'une configuration est utilisable avec le catalogue de critères (AD-8) : c'est ce
// qui permet d'ajouter un critère sans toucher au code, sans accepter une configuration
// dont le calcul échouerait pour certains étudiants.
import type { CriterionCatalog, RuleConfig } from '@mobility/shared';
import { SYSTEM_BOUNDS } from './values';

/** Messages en français, dans l'ordre de la configuration ; liste vide si tout est valide. */
export function validateConfig(config: RuleConfig, catalog: CriterionCatalog): string[] {
  const sources = new Map(catalog.map((entry) => [entry.key, entry.source]));
  const problems = new Set<string>();

  /** Vérifie la clé ; renvoie `true` si c'est un attribut (valeur potentiellement absente). */
  const checkKey = (key: string): boolean => {
    const source = sources.get(key);
    if (source === undefined) {
      problems.add(`Le critère « ${key} » n’existe pas dans le catalogue.`);
      return false;
    }
    if (source === 'column' && SYSTEM_BOUNDS[key] === undefined) {
      problems.add(`Le critère « ${key} » est une colonne que le moteur ne sait pas lire.`);
      return false;
    }
    return source === 'attribute';
  };
  const needMissing = (what: string, key: string, missing: number | undefined): void => {
    if (missing === undefined) problems.add(`Le ${what} « ${key} » est un attribut : « missing » est obligatoire.`);
  };

  for (const { key, min, max, missing } of config.criteria) {
    if (!checkKey(key)) continue;
    needMissing('critère', key, missing);
    if (min === undefined || max === undefined) {
      problems.add(`Le critère « ${key} » est un attribut : « min » et « max » sont obligatoires.`);
    }
  }
  for (const { key, missing } of config.thresholds) {
    if (checkKey(key)) needMissing('seuil', key, missing);
  }
  for (const { key } of config.bonuses) checkKey(key);
  for (const { key, missing } of config.tiebreakers) {
    if (checkKey(key)) needMissing('départage', key, missing);
  }
  return [...problems];
}
