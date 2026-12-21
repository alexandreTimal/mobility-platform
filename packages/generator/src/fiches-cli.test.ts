import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { pendingChanges, runFichesCli, withConditions } from './fiches-cli';

const entry = { id: 'demo', name: 'Démo', ranking: { rank: '401-450' }, notes: null };

function rawDir(entries: unknown[]): string {
  const dir = mkdtempSync(join(tmpdir(), 'fiches-'));
  writeFileSync(join(dir, 'europe.json'), `${JSON.stringify(entries, null, 2)}\n`);
  return dir;
}

function run(dir: string, ...args: string[]) {
  let out = '';
  const code = runFichesCli(['--raw', dir, ...args], { cwd: dir, out: (text) => (out += text) });
  return { code, out };
}

describe('withConditions', () => {
  it('ajoute les champs fictifs après les champs existants, sans les réordonner', () => {
    expect(Object.keys(withConditions(entry))).toEqual([
      'id',
      'name',
      'ranking',
      'notes',
      'seats',
      'min_gpa',
      'min_english_level',
      'duration_months',
      'period',
      'tuition_fees_eur',
    ]);
  });

  it('traite une université non classée (rang vide) comme le dernier palier', () => {
    expect(withConditions({ ...entry, ranking: { rank: '' } }).min_gpa).toBe(2.2);
  });

  it('tient compte des langues d’enseignement', () => {
    expect(withConditions({ ...entry, teaching_languages: ['es'] }).min_english_level).toBe('B1');
  });
});

describe('runFichesCli', () => {
  it('écrit les champs, puis ne change plus rien (idempotent)', () => {
    const dir = rawDir([entry]);
    expect(run(dir).out).toBe('1 fichier(s) mis à jour.\n');
    const written = readFileSync(join(dir, 'europe.json'), 'utf8');
    expect(JSON.parse(written)[0].seats).toBeGreaterThanOrEqual(8);
    expect(run(dir).out).toBe('0 fichier(s) mis à jour.\n');
    expect(readFileSync(join(dir, 'europe.json'), 'utf8')).toBe(written);
  });

  it('ignore la mise en forme : un fichier reformaté (Biome) reste à jour', () => {
    const dir = rawDir([entry]);
    run(dir);
    const compact = JSON.stringify(JSON.parse(readFileSync(join(dir, 'europe.json'), 'utf8')));
    writeFileSync(join(dir, 'europe.json'), compact);
    expect(run(dir, '--check').code).toBe(0);
  });

  it('--check échoue sans rien écrire quand data/raw n’est pas à jour', () => {
    const dir = rawDir([entry]);
    const before = readFileSync(join(dir, 'europe.json'), 'utf8');
    expect(run(dir, '--check').code).toBe(1);
    expect(readFileSync(join(dir, 'europe.json'), 'utf8')).toBe(before);
    run(dir);
    expect(run(dir, '--check').code).toBe(0);
  });
});

describe('data/raw', () => {
  it('est à jour avec la règle des champs fictifs (sinon : pnpm data:fiches)', () => {
    const raw = fileURLToPath(new URL('../../../data/raw', import.meta.url));
    expect(pendingChanges(raw).map((c) => c.file)).toEqual([]);
  });
});
