// Ligne de commande des champs fictifs des fiches (#12) : seule partie qui fait des
// I/O. Elle relit data/raw/*.json et y écrit, pour chaque université, les champs
// calculés par destinationConditions (cœur pur). Idempotente : à relancer après
// chaque lot de collecte, car l'exigence d'anglais dépend de `teaching_languages`.
//
//   pnpm data:fiches            écrit les champs dans data/raw
//   pnpm data:fiches --check    échoue si data/raw n'est pas à jour (rien n'est écrit)

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { destinationConditions } from './conditions';
import { GeneratorInputError, parseRank } from './universities';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const DEFAULT_RAW = join(REPO_ROOT, 'data', 'raw');

type Entry = Record<string, unknown>;

/** Entrée complétée par ses champs fictifs ; les autres champs et leur ordre sont conservés. */
export function withConditions(entry: Entry): Entry {
  const ranking = (entry.ranking ?? {}) as { rank?: string | number | null };
  const languages = Array.isArray(entry.teaching_languages) ? (entry.teaching_languages as string[]) : null;
  return {
    ...entry,
    ...destinationConditions({ id: String(entry.id), rank: parseRank(ranking.rank || null) }, languages),
  };
}

const serialize = (data: unknown) => `${JSON.stringify(data, null, 2)}\n`;

/** Fichiers à réécrire : chemin et nouveau contenu (vide si tout est à jour). */
export function pendingChanges(dir: string): { file: string; text: string }[] {
  const files = readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => join(dir, name));
  if (files.length === 0) throw new GeneratorInputError(`aucun fichier JSON dans ${dir}`);
  return files.flatMap((file) => {
    const data: unknown = JSON.parse(readFileSync(file, 'utf8'));
    if (!Array.isArray(data)) throw new GeneratorInputError(`${file} : un tableau d'universités est attendu`);
    const updated = data.map((entry: Entry) => withConditions(entry));
    // Comparaison des données, pas du texte : Biome reformate les JSON au commit.
    return JSON.stringify(updated) === JSON.stringify(data) ? [] : [{ file, text: serialize(updated) }];
  });
}

export function runFichesCli(argv: readonly string[], io: { cwd: string; out: (text: string) => void }): number {
  const { values } = parseArgs({
    args: argv[0] === '--' ? argv.slice(1) : [...argv],
    options: { raw: { type: 'string' }, check: { type: 'boolean' } },
    strict: true,
  });
  const dir = values.raw === undefined ? DEFAULT_RAW : resolve(io.cwd, values.raw);
  try {
    const changes = pendingChanges(dir);
    if (values.check) {
      for (const { file } of changes) io.out(`À mettre à jour : ${file} (lancer pnpm data:fiches)\n`);
      return changes.length === 0 ? 0 : 1;
    }
    for (const { file, text } of changes) writeFileSync(file, text, 'utf8');
    io.out(`${changes.length} fichier(s) mis à jour.\n`);
    return 0;
  } catch (error) {
    if (error instanceof GeneratorInputError) {
      io.out(`Erreur : ${error.message}\n`);
      return 2;
    }
    throw error;
  }
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = runFichesCli(process.argv.slice(2), {
    cwd: process.env.INIT_CWD ?? process.cwd(),
    out: (text) => process.stdout.write(text),
  });
}
