import type { DestinationFilters } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import {
  buildCatalogue,
  type CatalogueRow,
  filterDestinationRows,
  sortBySlug,
  toDetail,
  toSummary,
} from './destinationMappers';

function row(overrides: Partial<CatalogueRow>): CatalogueRow {
  return {
    id: '11111111-1111-4111-8111-111111111111',
    slug: 'example-university',
    name: 'Example University',
    nameLocal: null,
    city: 'Paris',
    country: 'France',
    countryCode: 'FR',
    continent: 'europe',
    latitude: 48.85,
    longitude: 2.35,
    wikidataId: 'Q123',
    website: 'https://example.edu',
    ranking: {
      name: 'THE World University Rankings 2027',
      rank: '100',
      tied: false,
      status: 'ranked',
      the_name: 'Example University',
      source: 'https://example.edu/ranking',
    },
    engineeringPrograms: 'Informatique',
    sources: {
      identity: 'https://wikidata.org/Q123',
      coordinates: 'https://wikidata.org/Q123#P625',
      website: 'https://example.edu',
      engineering_programs: 'https://example.edu/programs',
    },
    notes: null,
    seats: null,
    minGpa: null,
    minEnglishLevel: null,
    teachingLanguages: null,
    durationMonths: null,
    period: null,
    tuitionFeesEur: null,
    description: null,
    costOfLiving: null,
    ...overrides,
  };
}

const baseFilters: DestinationFilters = { limit: 50, offset: 0 };

describe('toSummary / toDetail', () => {
  it('mapping JSONB snake_case → camelCase (ranking.the_name, sources, costOfLiving)', () => {
    const r = toSummary(
      row({
        ranking: {
          name: 'THE World University Rankings 2027',
          rank: '150',
          tied: true,
          status: 'ranked',
          the_name: 'Example',
          source: 'https://example.edu/ranking',
        },
      }),
    );
    expect(r.ranking.theName).toBe('Example');
    expect(r.ranking.rank).toBe('150');
    expect(r.ranking.tied).toBe(true);
  });

  it('toDetail mappe costOfLiving et les champs de fiche', () => {
    const d = toDetail(
      row({
        seats: 20,
        minGpa: 3.5,
        minEnglishLevel: 'B2',
        teachingLanguages: ['Français', 'Anglais'],
        durationMonths: 12,
        period: 'year',
        tuitionFeesEur: 0,
        description: 'Une fiche.',
        costOfLiving: {
          housing_eur: 600,
          food_eur: 300,
          transport_eur: 100,
          total_monthly_eur: 1000,
          source: 'https://example.edu/cost',
        },
      }),
    );
    expect(d.seats).toBe(20);
    expect(d.minGpa).toBe(3.5);
    expect(d.minEnglishLevel).toBe('B2');
    expect(d.teachingLanguages).toEqual(['Français', 'Anglais']);
    expect(d.costOfLiving).toEqual({
      housingEur: 600,
      foodEur: 300,
      transportEur: 100,
      totalMonthlyEur: 1000,
      source: 'https://example.edu/cost',
    });
    expect(d.sources.engineeringPrograms).toBe('https://example.edu/programs');
  });

  it('toDetail renvoie null pour les champs de fiche absents (#12 non fait)', () => {
    const d = toDetail(row({}));
    expect(d.seats).toBeNull();
    expect(d.minGpa).toBeNull();
    expect(d.costOfLiving).toBeNull();
    expect(d.description).toBeNull();
  });
});

describe('filterDestinationRows', () => {
  const europe = row({ slug: 'europe-one', continent: 'europe', country: 'France', countryCode: 'FR' });
  const asia = row({ slug: 'asia-one', continent: 'asia', country: 'Singapour', countryCode: 'SG' });
  const withLang = row({
    slug: 'lang-one',
    continent: 'europe',
    country: 'Belgique',
    countryCode: 'BE',
    teachingLanguages: ['Français', 'Anglais'],
    minEnglishLevel: 'B1',
    costOfLiving: {
      housing_eur: 500,
      food_eur: 250,
      transport_eur: 100,
      total_monthly_eur: 850,
      source: 's',
    },
  });
  const rows = [europe, asia, withLang];

  it('filtre par continent', () => {
    const out = filterDestinationRows(rows, { ...baseFilters, continent: 'asia' });
    expect(out.map((r) => r.slug)).toEqual(['asia-one']);
  });

  it('filtre par pays (partiel, insensible à la casse) et countryCode', () => {
    expect(filterDestinationRows(rows, { ...baseFilters, country: 'france' }).map((r) => r.slug)).toEqual([
      'europe-one',
    ]);
    expect(filterDestinationRows(rows, { ...baseFilters, countryCode: 'SG' }).map((r) => r.slug)).toEqual(['asia-one']);
  });

  it('filtre par langue (tableau)', () => {
    expect(filterDestinationRows(rows, { ...baseFilters, language: 'anglais' }).map((r) => r.slug)).toEqual([
      'lang-one',
    ]);
  });

  it('filtre par niveau d’anglais (seuil ≤ demandé ou null)', () => {
    // withLang minEnglishLevel B1 ; europe/asia null → accessibles avec B2.
    expect(
      filterDestinationRows(rows, { ...baseFilters, englishLevel: 'B2' })
        .map((r) => r.slug)
        .sort(),
    ).toEqual(['asia-one', 'europe-one', 'lang-one'].sort());
    // A2 : tout le monde est accessible (null ou B1 ≤ A2? B1 > A2 → lang-one exclu si seuil B1 > A2).
    const a2 = filterDestinationRows(rows, { ...baseFilters, englishLevel: 'A2' }).map((r) => r.slug);
    expect(a2).not.toContain('lang-one'); // B1 > A2
    expect(a2).toEqual(expect.arrayContaining(['europe-one', 'asia-one']));
  });

  it('filtre par coût de la vie maximal et exclut les null', () => {
    expect(filterDestinationRows(rows, { ...baseFilters, maxCostOfLiving: 900 }).map((r) => r.slug)).toEqual([
      'lang-one',
    ]);
    const priced = [
      row({
        slug: 'cheap',
        costOfLiving: { housing_eur: 400, food_eur: 200, transport_eur: 100, total_monthly_eur: 700, source: 's' },
      }),
      row({
        slug: 'pricey',
        costOfLiving: { housing_eur: 900, food_eur: 400, transport_eur: 200, total_monthly_eur: 1500, source: 's' },
      }),
      row({ slug: 'unknown', costOfLiving: null }),
    ];
    expect(filterDestinationRows(priced, { ...baseFilters, maxCostOfLiving: 1000 }).map((r) => r.slug)).toEqual([
      'cheap',
    ]);
  });
});

describe('buildCatalogue', () => {
  it('trie par slug et applique pagination/total', () => {
    const rows = [row({ slug: 'c' }), row({ slug: 'a' }), row({ slug: 'b' })];
    const page = buildCatalogue(rows, { ...baseFilters, limit: 2, offset: 1 });
    expect(page.items.map((i) => i.slug)).toEqual(['b', 'c']);
    expect(page.total).toBe(3);
    expect(page.limit).toBe(2);
    expect(page.offset).toBe(1);
  });

  it('applique les filtres puis compte le total filtré', () => {
    const rows = [row({ slug: 'a', continent: 'europe' }), row({ slug: 'b', continent: 'asia' })];
    const page = buildCatalogue(rows, { ...baseFilters, continent: 'asia' });
    expect(page.items.map((i) => i.slug)).toEqual(['b']);
    expect(page.total).toBe(1);
  });
});

describe('sortBySlug', () => {
  it('tri croissant stable par slug', () => {
    expect(sortBySlug([row({ slug: 'c' }), row({ slug: 'a' }), row({ slug: 'b' })]).map((r) => r.slug)).toEqual([
      'a',
      'b',
      'c',
    ]);
  });
});
