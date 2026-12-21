// Logique pure du seed (aucune I/O) : transforme data/ et le générateur en lignes à écrire,
// et fait toutes les validations avant la première écriture. Les I/O sont dans seed.ts.
import { generate, normalizeUniversities, type Student } from '@mobility/generator';
import { type Destination, DestinationsError } from './destinations';
import type { campaigns, criteria, destinations, students } from './schema';

/** Graine et scénario des étudiants de démo (reproductibles). */
export const STUDENTS_SEED = 2026;
export const STUDENTS_SCENARIO = 'reference';

export const DEFAULT_CAMPAIGN_NAME = 'Campagne de mobilité internationale';

/** Colonnes de `destinations` fournies par data/ : les seules que le seed met à jour. */
export type DestinationRow = Omit<typeof destinations.$inferInsert, 'id' | 'createdAt' | 'updatedAt'>;

/** Colonnes de `students` fournies par le générateur (ni `attributes` ni `wishes_version`). */
export type StudentRow = Omit<
  typeof students.$inferInsert,
  'id' | 'attributes' | 'wishesVersion' | 'createdAt' | 'updatedAt'
>;

export type CriterionRow = Omit<typeof criteria.$inferInsert, 'id' | 'createdAt' | 'updatedAt'>;
export type CampaignRow = Pick<typeof campaigns.$inferInsert, 'name' | 'state' | 'isActive'>;

/** Vœu initial exprimé avec les clés naturelles (résolues en uuid au moment de l'écriture). */
export interface WishSeed {
  readonly studentExternalId: string;
  readonly destinationSlug: string;
  readonly rank: number;
}

export interface SeedData {
  readonly destinations: readonly DestinationRow[];
  readonly students: readonly StudentRow[];
  readonly wishes: readonly WishSeed[];
  readonly criteria: readonly CriterionRow[];
  readonly campaign: CampaignRow;
}

/** Erreur de cohérence des données du seed (message en français, aucune écriture faite). */
export class SeedError extends Error {
  override name = 'SeedError';
  constructor(readonly problems: readonly string[]) {
    super(`seed impossible :\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  }
}

/** Critères du sujet, lus dans les colonnes de `students` (AD-8). */
export const SYSTEM_CRITERIA: readonly CriterionRow[] = [
  {
    key: 'gpa',
    label: 'Moyenne (GPA)',
    description: 'Moyenne générale sur 4.',
    source: 'column',
    isSystem: true,
  },
  {
    key: 'english_score',
    label: "Score d'anglais",
    description:
      'Score brut au TOEIC (10 à 990) ou à l’IELTS (0 à 9), selon english_test ; converti en niveau CECRL par le moteur.',
    source: 'column',
    isSystem: true,
  },
  {
    key: 'associative_score',
    label: 'Vie associative',
    description: 'Score d’engagement associatif sur 100.',
    source: 'column',
    isSystem: true,
  },
];

export function toDestinationRow(d: Destination): DestinationRow {
  return {
    slug: d.id,
    name: d.name,
    nameLocal: d.name_local,
    city: d.city,
    country: d.country,
    countryCode: d.country_code,
    continent: d.continent,
    latitude: d.latitude,
    longitude: d.longitude,
    wikidataId: d.wikidata_id,
    website: d.website,
    ranking: d.ranking,
    engineeringPrograms: d.engineering_programs,
    sources: d.sources,
    notes: d.notes,
    seats: d.seats,
    minGpa: d.min_gpa,
    minEnglishLevel: d.min_english_level,
    teachingLanguages: d.teaching_languages ?? null,
    durationMonths: d.duration_months,
    period: d.period,
    tuitionFeesEur: d.tuition_fees_eur,
    description: d.description ?? null,
    costOfLiving: d.cost_of_living ?? null,
  };
}

export function toStudentRow(s: Student): StudentRow {
  return {
    externalId: s.id,
    firstName: s.first_name,
    lastName: s.last_name,
    email: s.email,
    gpa: s.gpa,
    englishTest: s.english.test,
    englishScore: s.english.score,
    associativeScore: s.associative_score,
  };
}

/**
 * Construit toutes les lignes du seed à partir des destinations validées (loadDestinations)
 * et du générateur. Lève SeedError si un vœu vise une destination absente de data/.
 */
export function buildSeedData(
  loaded: readonly Destination[],
  seed: number = STUDENTS_SEED,
  scenario: string = STUDENTS_SCENARIO,
): SeedData {
  return assembleSeedData(loaded, generate(normalizeUniversities(loaded), seed, scenario).students);
}

/** Assemble les lignes à partir des destinations et d'étudiants déjà générés (validation des vœux). */
export function assembleSeedData(loaded: readonly Destination[], generated: readonly Student[]): SeedData {
  const slugs = new Set(loaded.map((d) => d.id));
  const problems: string[] = [];
  const wishes: WishSeed[] = [];
  for (const student of generated) {
    student.wishes.forEach((slug, index) => {
      if (!slugs.has(slug)) {
        problems.push(`étudiant ${student.id} : vœu ${index + 1} vers une destination inconnue "${slug}"`);
      }
      wishes.push({ studentExternalId: student.id, destinationSlug: slug, rank: index + 1 });
    });
  }
  if (problems.length > 0) throw new SeedError(problems);

  return {
    destinations: loaded.map(toDestinationRow),
    students: generated.map(toStudentRow),
    wishes,
    criteria: SYSTEM_CRITERIA,
    campaign: { name: DEFAULT_CAMPAIGN_NAME, state: 'draft', isActive: true },
  };
}

/**
 * Le seed ne supprime jamais : une destination présente en base mais absente de data/
 * (des vœux peuvent la viser) arrête le seed avant toute écriture.
 */
export function assertNoRemovedDestinations(existingSlugs: Iterable<string>, rows: readonly DestinationRow[]): void {
  const kept = new Set(rows.map((r) => r.slug));
  const removed = [...existingSlugs].filter((slug) => !kept.has(slug)).sort();
  if (removed.length > 0) {
    throw new DestinationsError(
      removed.map((slug) => `destination "${slug}" présente en base mais absente de data/ (le seed ne supprime rien)`),
    );
  }
}

/**
 * Vœux initiaux à insérer : uniquement pour les étudiants qui n'ont encore aucun vœu et n'ont jamais
 * modifié leur liste (`wishes_version` = 1). `studentsToSkip` contient les autres (calculé par l'appelant).
 * Les clés naturelles sont résolues en uuid ; une clé non résolue est une erreur.
 */
export function initialWishRows(
  wishes: readonly WishSeed[],
  studentIds: ReadonlyMap<string, string>,
  destinationIds: ReadonlyMap<string, string>,
  studentsToSkip: ReadonlySet<string>,
): { studentId: string; destinationId: string; rank: number }[] {
  const problems: string[] = [];
  const rows: { studentId: string; destinationId: string; rank: number }[] = [];
  for (const wish of wishes) {
    const studentId = studentIds.get(wish.studentExternalId);
    const destinationId = destinationIds.get(wish.destinationSlug);
    if (studentId === undefined || destinationId === undefined) {
      problems.push(
        `vœu de ${wish.studentExternalId} vers "${wish.destinationSlug}" : identifiant introuvable en base`,
      );
      continue;
    }
    if (!studentsToSkip.has(studentId)) rows.push({ studentId, destinationId, rank: wish.rank });
  }
  if (problems.length > 0) throw new SeedError(problems);
  return rows;
}
