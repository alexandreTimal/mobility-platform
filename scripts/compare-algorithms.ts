// Comparatif chiffré des algorithmes d'affectation sur les étudiants du générateur (#23).
//   pnpm data:compare [--seed 2026]
// Outil du dépôt, pas un package : il est le seul à importer à la fois le moteur et le générateur (AD-1).
import { readdirSync, readFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { type AssignmentAlgorithm, boston, buildAssignmentInput, computeMetrics, galeShapley } from '@mobility/engine';
import { generate, normalizeUniversities, prestige, SCENARIO_NAMES, type University } from '@mobility/generator';
import type { CefrLevel, RuleConfig, RuleDestination, RuleStudent } from '@mobility/shared';

const RUNS = 30;

const seedFlag = process.argv.indexOf('--seed');
const SEED = seedFlag === -1 ? 2026 : Number(process.argv[seedFlag + 1]);
if (!Number.isSafeInteger(SEED)) throw new Error('--seed attend un entier');

const dataDir = new URL('../data/raw/', import.meta.url).pathname;
const universities = normalizeUniversities(
  readdirSync(dataDir)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .flatMap((name) => JSON.parse(readFileSync(join(dataDir, name), 'utf8')) as unknown[]),
);

// Les places et les seuils des destinations ne sont pas encore dans data/ (issue #12) : le protocole
// les déduit du prestige de l'université (rang THE). Ce sont des hypothèses fictives de comparaison,
// pas des données réelles : une université sélective a peu de places et des seuils élevés.
function destinationFor(university: University): RuleDestination {
  const p = prestige(university.rank);
  const minEnglishLevel: CefrLevel | null = p > 0.6 ? 'B2' : p > 0.3 ? 'B1' : null;
  return {
    id: university.id,
    places: Math.max(2, Math.round(16 - 12 * p)),
    minGpa: Math.round((2 + 1.5 * p) * 10) / 10,
    minEnglishLevel,
  };
}

// Même pondération pour tous les algorithmes et tous les scénarios.
const config: RuleConfig = {
  criteria: [
    { key: 'gpa', weight: 60, min: 0, max: 4, direction: 'higher' },
    { key: 'english_score', weight: 25, direction: 'higher' },
    { key: 'associative_score', weight: 15, min: 0, max: 100, direction: 'higher' },
  ],
  thresholds: [],
  bonuses: [],
  tiebreakers: [{ key: 'gpa', direction: 'higher' }],
};

const algorithms: ReadonlyArray<readonly [string, AssignmentAlgorithm]> = [
  ['Gale-Shapley', galeShapley],
  ['Boston', boston],
];

const median = (values: number[]): number => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] as number;
const fixed = (value: number | null, digits: number): string =>
  value === null ? '—' : value.toFixed(digits).replace('.', ',');

const destinations = universities.map(destinationFor);
const totalPlaces = destinations.reduce((sum, d) => sum + d.places, 0);
console.log(`Graine ${SEED}, ${destinations.length} destinations, ${totalPlaces} places (hypothèses du protocole).`);
console.log(`Node ${process.version}, ${cpus()[0]?.model}\n`);
console.log(
  '| Scénario | Algorithme | Premiers vœux (%) | Non-affectés (%) | Rang moyen | Paires bloquantes | Temps (ms) |',
);
console.log('|---|---|---|---|---|---|---|');

for (const scenario of SCENARIO_NAMES) {
  const { students } = generate(universities, SEED, scenario);
  const ruleStudents: RuleStudent[] = students.map((s) => ({
    id: s.id,
    gpa: s.gpa,
    englishTest: s.english.test,
    englishScore: s.english.score,
    associativeScore: s.associative_score,
    attributes: {},
    wishes: [...s.wishes],
  }));
  const input = buildAssignmentInput({ seed: SEED, config, destinations, students: ruleStudents });
  for (const [name, algorithm] of algorithms) {
    algorithm(input); // échauffement
    const times = Array.from({ length: RUNS }, () => {
      const start = performance.now();
      algorithm(input);
      return performance.now() - start;
    });
    const m = computeMetrics(input, algorithm(input));
    console.log(
      `| ${scenario} | ${name} | ${fixed(m.firstChoicePercent, 1)} | ${fixed(m.unassignedPercent, 1)} | ${fixed(m.averageRank, 2)} | ${m.blockingPairs} | ${fixed(median(times), 1)} |`,
    );
  }
}
