// Mesure du temps de calcul (AD-7), lancée à la demande : `pnpm --filter @mobility/engine bench`.
import { cpus } from 'node:os';
import { boston } from './boston';
import { galeShapley } from './gale-shapley';
import { syntheticInput } from './synthetic-input';

const RUNS = 100;
const input = syntheticInput(2026);
const algorithms = [
  ['Gale-Shapley', galeShapley],
  ['Boston', boston],
] as const;

console.log(`${input.students.length} étudiants, ${input.destinations.length} destinations`);
for (const [name, algorithm] of algorithms) {
  for (let i = 0; i < 10; i++) algorithm(input); // échauffement
  const times = Array.from({ length: RUNS }, () => {
    const start = performance.now();
    algorithm(input);
    return performance.now() - start;
  }).sort((a, b) => a - b);
  const at = (q: number): string => (times[Math.floor(q * (RUNS - 1))] as number).toFixed(1);
  console.log(`${name}, ${RUNS} exécutions : médiane ${at(0.5)} ms, 95e centile ${at(0.95)} ms, maximum ${at(1)} ms`);
}
console.log(`Node ${process.version}, ${cpus()[0]?.model}`);
