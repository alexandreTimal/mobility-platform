// Garde-fou d'AD-6 et AD-1 : le cœur du moteur n'a ni I/O, ni horloge, ni hasard non
// seedé, et n'importe que ses propres modules et `@mobility/shared`.
// Seuls bench.ts (la mesure) et les fichiers de test en sont exemptés.

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = fileURLToPath(new URL('.', import.meta.url));
const coreFiles = readdirSync(SRC).filter(
  (name) => name.endsWith('.ts') && name !== 'bench.ts' && !name.endsWith('.test.ts'),
);

describe('cœur pur', () => {
  it.each(coreFiles)('%s ne fait ni I/O, ni appel à l’horloge ou au hasard global', (name) => {
    const source = readFileSync(`${SRC}${name}`, 'utf8');
    for (const [, specifier] of source.matchAll(/from\s+'([^']+)'/g)) {
      expect(specifier, `${name} importe ${specifier}`).toMatch(/^(\.\/[a-z0-9-]+|@mobility\/shared)$/);
    }
    expect(source).not.toMatch(/\bMath\.random\b|\bDate\b|\bprocess\b|\bperformance\.now\b|\brequire\(|\bimport\(/);
  });
});
