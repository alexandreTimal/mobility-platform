// Moteur d'affectation : cœur pur (aucune I/O, AD-6).
import type { AssignmentInput, AssignmentResult } from '@mobility/shared';

/** Interface commune à tous les algorithmes (AD-7). */
export type AssignmentAlgorithm = (input: AssignmentInput) => AssignmentResult;

export { boston } from './boston';
export { type BuildParams, buildAssignmentInput } from './build-input';
export { eligibility } from './eligibility';
export { CEFR_RANK, cefrRank } from './english';
export { galeShapley } from './gale-shapley';
export { type AssignmentMetrics, computeMetrics } from './metrics';
export { score } from './score';
export { type BlockingPair, findBlockingPairs } from './stability';
export { validateConfig } from './validate-config';
