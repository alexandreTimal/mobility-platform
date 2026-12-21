import { fileURLToPath } from 'node:url';
import { generate, normalizeUniversities } from '@mobility/generator';
import { describe, expect, it } from 'vitest';
import { type Destination, DestinationsError, loadDestinations } from './destinations';
import {
  assembleSeedData,
  assertNoRemovedDestinations,
  buildSeedData,
  DEFAULT_CAMPAIGN_NAME,
  initialWishRows,
  SeedError,
  STUDENTS_SEED,
  SYSTEM_CRITERIA,
  toDestinationRow,
  type WishSeed,
} from './seed-data';

const RAW_DIR = fileURLToPath(new URL('../../../data/raw', import.meta.url));
const loaded = loadDestinations(RAW_DIR);
const data = buildSeedData(loaded);

describe('buildSeedData', () => {
  it('produit 100 destinations, 1000 étudiants et 5000 vœux', () => {
    expect(data.destinations).toHaveLength(100);
    expect(data.students).toHaveLength(1000);
    expect(data.wishes).toHaveLength(5000);
  });

  it('donne à chaque étudiant 5 vœux de rangs 1 à 5, vers des destinations distinctes et connues', () => {
    const slugs = new Set(data.destinations.map((d) => d.slug));
    const byStudent = new Map<string, WishSeed[]>();
    for (const w of data.wishes) byStudent.set(w.studentExternalId, [...(byStudent.get(w.studentExternalId) ?? []), w]);
    expect(byStudent.size).toBe(1000);
    for (const list of byStudent.values()) {
      expect(list.map((w) => w.rank)).toEqual([1, 2, 3, 4, 5]);
      expect(new Set(list.map((w) => w.destinationSlug)).size).toBe(5);
      for (const w of list) expect(slugs.has(w.destinationSlug)).toBe(true);
    }
  });

  it('a des clés naturelles uniques et stables d’un passage à l’autre (idempotence)', () => {
    const again = buildSeedData(loaded);
    expect(again).toEqual(data);
    expect(new Set(data.destinations.map((d) => d.slug)).size).toBe(100);
    expect(new Set(data.students.map((s) => s.externalId)).size).toBe(1000);
    expect(new Set(data.students.map((s) => s.email)).size).toBe(1000);
    expect(new Set(data.criteria.map((c) => c.key)).size).toBe(data.criteria.length);
  });

  it('respecte les bornes imposées par la base', () => {
    for (const s of data.students) {
      expect(s.gpa).toBeGreaterThanOrEqual(0);
      expect(s.gpa).toBeLessThanOrEqual(4);
      expect(s.associativeScore).toBeGreaterThanOrEqual(0);
      expect(s.associativeScore).toBeLessThanOrEqual(100);
      if (s.englishTest === 'TOEIC') {
        expect(Number.isInteger(s.englishScore)).toBe(true);
        expect(s.englishScore).toBeGreaterThanOrEqual(10);
        expect(s.englishScore).toBeLessThanOrEqual(990);
      } else {
        expect(Number.isInteger(s.englishScore * 2)).toBe(true);
        expect(s.englishScore).toBeGreaterThanOrEqual(0);
        expect(s.englishScore).toBeLessThanOrEqual(9);
      }
    }
  });

  it('ne fournit ni attributes ni wishes_version (renseignés seulement à l’insertion)', () => {
    for (const s of data.students) {
      expect(s).not.toHaveProperty('attributes');
      expect(s).not.toHaveProperty('wishesVersion');
    }
  });

  it('mappe les colonnes de fiche, à null tant que la collecte (#12) ne les a pas fournies', () => {
    const destination = loaded[0] as Destination;
    const row = toDestinationRow({ ...destination, description: undefined, cost_of_living: undefined });
    expect(row.slug).toBe(destination.id);
    expect(row.seats).toBe(destination.seats);
    expect(row.minGpa).toBe(destination.min_gpa);
    expect(row.minEnglishLevel).toBe(destination.min_english_level);
    expect(row.period).toBe(destination.period);
    expect(row.description).toBeNull();
    expect(row.costOfLiving).toBeNull();
  });

  it('déclare les critères système et une campagne draft active', () => {
    expect(data.criteria).toBe(SYSTEM_CRITERIA);
    expect(SYSTEM_CRITERIA.map((c) => c.key)).toEqual(['gpa', 'english_score', 'associative_score']);
    expect(SYSTEM_CRITERIA.every((c) => c.source === 'column' && c.isSystem)).toBe(true);
    expect(data.campaign).toEqual({ name: DEFAULT_CAMPAIGN_NAME, state: 'draft', isActive: true });
  });

  it('refuse un vœu vers une destination absente de data/, en nommant l’étudiant et le slug', () => {
    const student = generate(normalizeUniversities(loaded), STUDENTS_SEED).students[0];
    if (!student) throw new Error('aucun étudiant');
    const unknown = { ...student, wishes: [...student.wishes.slice(0, 4), 'universite-inconnue'] };
    expect(() => assembleSeedData(loaded, [unknown])).toThrow(SeedError);
    expect(() => assembleSeedData(loaded, [unknown])).toThrow(
      `étudiant ${student.id} : vœu 5 vers une destination inconnue "universite-inconnue"`,
    );
  });
});

describe('assertNoRemovedDestinations', () => {
  it('accepte une base vide ou identique', () => {
    expect(() => assertNoRemovedDestinations([], data.destinations)).not.toThrow();
    expect(() =>
      assertNoRemovedDestinations(
        data.destinations.map((d) => d.slug),
        data.destinations,
      ),
    ).not.toThrow();
  });

  it('refuse une destination présente en base mais retirée de data/, en la nommant', () => {
    const existing = [...data.destinations.map((d) => d.slug), 'universite-retiree'];
    expect(() => assertNoRemovedDestinations(existing, data.destinations)).toThrow(DestinationsError);
    expect(() => assertNoRemovedDestinations(existing, data.destinations)).toThrow(/universite-retiree/);
  });
});

describe('initialWishRows', () => {
  const studentIds = new Map(data.students.map((s, i) => [s.externalId, `student-${i}`]));
  const destinationIds = new Map(data.destinations.map((d, i) => [d.slug, `destination-${i}`]));

  it('insère tous les vœux sur une base sans vœu', () => {
    const rows = initialWishRows(data.wishes, studentIds, destinationIds, new Set());
    expect(rows).toHaveLength(5000);
    expect(rows[0]).toEqual({
      studentId: studentIds.get(data.wishes[0]?.studentExternalId ?? ''),
      destinationId: destinationIds.get(data.wishes[0]?.destinationSlug ?? ''),
      rank: 1,
    });
  });

  it('ne touche pas aux étudiants qui ont déjà des vœux', () => {
    const rows = initialWishRows(data.wishes, studentIds, destinationIds, new Set(['student-0', 'student-1']));
    expect(rows).toHaveLength(4990);
    expect(rows.some((r) => r.studentId === 'student-0' || r.studentId === 'student-1')).toBe(false);
    expect(initialWishRows(data.wishes, studentIds, destinationIds, new Set(studentIds.values()))).toEqual([]);
  });

  it('refuse un vœu vers un slug inconnu, en nommant l’étudiant et le slug', () => {
    const wishes = [{ studentExternalId: 'etu-0001', destinationSlug: 'inconnue', rank: 1 }];
    expect(() => initialWishRows(wishes, studentIds, destinationIds, new Set())).toThrow(SeedError);
    expect(() => initialWishRows(wishes, studentIds, destinationIds, new Set())).toThrow(/etu-0001.*inconnue/);
  });
});
