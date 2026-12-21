// Générateur seedé d'étudiants fictifs : cœur pur (aucune I/O, AD-6).
// Les seules I/O sont dans cli.ts et fiches-cli.ts, qui ne sont pas exportés ici.

export { canonicalJson, type Json } from './canonical-json';
export {
  CEFR_LEVELS,
  type CefrLevel,
  type DestinationConditions,
  destinationConditions,
  type ExchangePeriod,
  TIERS,
  type Tier,
  tierOf,
} from './conditions';
export {
  type Dataset,
  DEFAULT_PARAMS,
  type EnglishScore,
  FIRST_NAMES,
  GENERATOR_VERSION,
  generate,
  generateStudent,
  isScenario,
  LAST_NAMES,
  type Params,
  paramsFor,
  SCENARIO_NAMES,
  SCENARIOS,
  type Scenario,
  type Student,
  serializeDataset,
} from './generate';
export { createRandom, type Random } from './random';
export { sha256Hex } from './sha256';
export {
  CONTINENTS,
  type Continent,
  GeneratorInputError,
  normalizeUniversities,
  parseRank,
  prestige,
  UNRANKED_RANK,
  type University,
  universitiesFingerprint,
  WISHES_PER_STUDENT,
} from './universities';
