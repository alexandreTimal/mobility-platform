// Conditions d'accès et infos pratiques **fictives** d'une destination (#12) :
// places, GPA minimum, anglais minimum, période, durée et frais. Elles sont
// déduites du rang THE par une règle déterministe, pour qu'une université
// sélective ait peu de places et des seuils élevés. Règle et calibrage :
// docs/plans/2026-12-21-fiches-universites-plan.md (§3).

import { sha256Hex } from './sha256';

export const CEFR_LEVELS = ['A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];
export type ExchangePeriod = 'S1' | 'S2' | 'year';

export interface Tier {
  readonly name: 'A' | 'B' | 'C' | 'D';
  /** Rang maximal du palier (inclus). */
  readonly maxRank: number;
  /** Places : [min, max], inclus. */
  readonly seats: readonly [number, number];
  readonly minGpa: number;
  readonly minEnglish: CefrLevel;
  /** Part des destinations du palier proposées sur une année complète. */
  readonly yearShare: number;
}

/** Paliers du plus sélectif au moins sélectif ; les intervalles de places ne se chevauchent pas. */
export const TIERS: readonly Tier[] = [
  { name: 'A', maxRank: 100, seats: [2, 4], minGpa: 3.4, minEnglish: 'C1', yearShare: 0 },
  { name: 'B', maxRank: 300, seats: [5, 7], minGpa: 3.0, minEnglish: 'B2', yearShare: 0 },
  { name: 'C', maxRank: 800, seats: [8, 11], minGpa: 2.6, minEnglish: 'B2', yearShare: 0 },
  { name: 'D', maxRank: Number.POSITIVE_INFINITY, seats: [12, 14], minGpa: 2.2, minEnglish: 'B1', yearShare: 1 / 3 },
];

/** Plancher de l'exigence d'anglais quand l'anglais n'est pas langue d'enseignement. */
const ENGLISH_FLOOR: CefrLevel = 'B1';

export interface DestinationConditions {
  readonly seats: number;
  readonly min_gpa: number;
  readonly min_english_level: CefrLevel;
  readonly duration_months: number;
  readonly period: ExchangePeriod;
  /** Toujours 0 : en échange, l'étudiant reste inscrit (et paie) dans son école. */
  readonly tuition_fees_eur: number;
}

/** Palier d'un rang numérique (voir parseRank ; une université non classée vaut 1500). */
export function tierOf(rank: number): Tier {
  const tier = TIERS.find((t) => rank <= t.maxRank);
  if (tier === undefined) throw new RangeError(`rang invalide : ${rank}`);
  return tier;
}

/** Entier pseudo-aléatoire stable dans [0, 2^32[ tiré de l'id et d'un libellé. */
function stableHash(id: string, label: string): number {
  return Number.parseInt(sha256Hex(`${id}:${label}`).slice(0, 8), 16);
}

/**
 * Conditions fictives d'une destination. `teachingLanguages` (codes ISO 639-1) est
 * réel et collecté à part : tant qu'il est inconnu (`null`), l'exigence d'anglais
 * reste celle du palier.
 */
export function destinationConditions(
  university: { readonly id: string; readonly rank: number },
  teachingLanguages: readonly string[] | null,
): DestinationConditions {
  const tier = tierOf(university.rank);
  const [minSeats, maxSeats] = tier.seats;
  const seats = minSeats + (stableHash(university.id, 'seats') % (maxSeats - minSeats + 1));

  let english = CEFR_LEVELS.indexOf(tier.minEnglish);
  if (teachingLanguages !== null && !teachingLanguages.includes('en')) {
    english = Math.max(CEFR_LEVELS.indexOf(ENGLISH_FLOOR), english - 1);
  }

  const isYear = stableHash(university.id, 'year') / 2 ** 32 < tier.yearShare;
  const semester = stableHash(university.id, 'semester') % 2 === 0 ? 'S1' : 'S2';
  const period: ExchangePeriod = isYear ? 'year' : semester;

  return {
    seats,
    min_gpa: tier.minGpa,
    min_english_level: CEFR_LEVELS[english] ?? tier.minEnglish,
    duration_months: period === 'year' ? 10 : 5,
    period,
    tuition_fees_eur: 0,
  };
}
