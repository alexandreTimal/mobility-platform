// La configuration d'exemple de la documentation doit rester valide : ce test empêche la doc de dériver.
import { readFileSync } from 'node:fs';
import { type CriterionCatalog, ruleConfigSchema } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { validateConfig } from './validate-config';

const catalog: CriterionCatalog = [
  { key: 'gpa', source: 'column' },
  { key: 'english_score', source: 'column' },
  { key: 'associative_score', source: 'column' },
  { key: 'absences', source: 'attribute' },
  { key: 'personal_project', source: 'attribute' },
];

describe('configuration d’exemple de docs/technique/moteur.md', () => {
  const file = new URL('../../../docs/technique/exemples/regles-exemple.json', import.meta.url);

  it('respecte le schéma et le catalogue', () => {
    const config = ruleConfigSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
    expect(validateConfig(config, catalog)).toEqual([]);
  });
});
