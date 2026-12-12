// Moteur d'affectation : cœur pur (aucune I/O, AD-6).
import type { AssignmentInput, AssignmentResult } from '@mobility/shared';

/** Interface commune à tous les algorithmes (AD-7). */
export type AssignmentAlgorithm = (input: AssignmentInput) => AssignmentResult;

export { galeShapley } from './gale-shapley';
export { type BlockingPair, findBlockingPairs } from './stability';
