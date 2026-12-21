import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { loadUniversities } from './cli';
import { CEFR_LEVELS, type CefrLevel, destinationConditions, TIERS, tierOf } from './conditions';
import { type EnglishScore, generate } from './generate';

const RAW = fileURLToPath(new URL('../../../data/raw', import.meta.url));
const universities = loadUniversities(RAW);

// Grilles officielles, pour calibrer les seuils fictifs (la conversion utilisée par
// l'affectation relève du moteur, #21) :
// TOEIC Listening & Reading : https://www.etsglobal.org/fr/en/content/toeic-and-cefr (A2 225, B1 550, B2 785, C1 945)
// IELTS : https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail (B1 4,0, B2 5,5, C1 7,0, C2 8,5)
function cefrOf(english: EnglishScore): CefrLevel | null {
  const steps: [CefrLevel, number][] =
    english.test === 'TOEIC'
      ? [
          ['C1', 945],
          ['B2', 785],
          ['B1', 550],
          ['A2', 225],
        ]
      : [
          ['C2', 8.5],
          ['C1', 7],
          ['B2', 5.5],
          ['B1', 4],
        ];
  return steps.find(([, min]) => english.score >= min)?.[0] ?? null;
}
const atLeast = (level: CefrLevel | null, min: CefrLevel) =>
  level !== null && CEFR_LEVELS.indexOf(level) >= CEFR_LEVELS.indexOf(min);

describe('tierOf', () => {
  it('range les rangs dans les paliers A à D', () => {
    expect([1, 100, 101, 300, 301, 800, 801, 1500, 2001].map((rank) => tierOf(rank).name)).toEqual([
      'A',
      'A',
      'B',
      'B',
      'C',
      'C',
      'D',
      'D',
      'D',
    ]);
  });
});

describe('destinationConditions', () => {
  const imperial = { id: 'imperial-college-london', rank: 8 };

  it('est déterministe et ne dépend que de l’id, du rang et des langues', () => {
    expect(destinationConditions(imperial, ['en'])).toEqual(destinationConditions(imperial, ['en']));
  });

  it('applique les seuils du palier et des frais exonérés', () => {
    const c = destinationConditions(imperial, ['en']);
    expect(c.min_gpa).toBe(3.4);
    expect(c.min_english_level).toBe('C1');
    expect(c.seats).toBeGreaterThanOrEqual(2);
    expect(c.seats).toBeLessThanOrEqual(4);
    expect(c.tuition_fees_eur).toBe(0);
  });

  it('baisse l’anglais d’un cran quand l’anglais n’est pas langue d’enseignement, sans descendre sous B1', () => {
    expect(destinationConditions(imperial, ['fr']).min_english_level).toBe('B2');
    expect(destinationConditions({ id: 'x', rank: 1500 }, ['es']).min_english_level).toBe('B1');
    expect(destinationConditions(imperial, null).min_english_level).toBe('C1');
  });

  it('associe une durée cohérente à la période', () => {
    for (const u of universities) {
      const c = destinationConditions(u, null);
      expect(c.duration_months).toBe(c.period === 'year' ? 10 : 5);
    }
  });

  it('est monotone : un meilleur palier n’a jamais plus de places ni des seuils plus bas', () => {
    for (const [better, worse] of TIERS.slice(0, -1).map((t, i) => [t, TIERS[i + 1]] as const)) {
      if (worse === undefined) continue;
      expect(better.seats[1]).toBeLessThan(worse.seats[0]);
      expect(better.minGpa).toBeGreaterThan(worse.minGpa);
      expect(CEFR_LEVELS.indexOf(better.minEnglish)).toBeGreaterThanOrEqual(CEFR_LEVELS.indexOf(worse.minEnglish));
    }
  });
});

describe('sur les 100 universités de data/raw', () => {
  const conditions = universities.map((u) => destinationConditions(u, null));

  it('offre entre 850 et 950 places au total', () => {
    const total = conditions.reduce((sum, c) => sum + c.seats, 0);
    expect(total).toBeGreaterThanOrEqual(850);
    expect(total).toBeLessThanOrEqual(950);
  });

  it('couvre les trois périodes', () => {
    expect(new Set(conditions.map((c) => c.period))).toEqual(new Set(['S1', 'S2', 'year']));
  });

  it('laisse au moins 90 % de la cohorte de référence admissible dans une destination', () => {
    const { students } = generate(universities, 42, 'reference');
    const eligible = students.filter((s) =>
      conditions.some((c) => s.gpa >= c.min_gpa && atLeast(cefrOf(s.english), c.min_english_level)),
    );
    expect(eligible.length / students.length).toBeGreaterThanOrEqual(0.9);
  });
});
