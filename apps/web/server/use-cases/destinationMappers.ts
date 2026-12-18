import type {
  CEFR_LEVEL_VALUES,
  DestinationDetail,
  DestinationFilters,
  DestinationListResponse,
  DestinationSummary,
} from '@mobility/shared';

// Mapping et filtrage des destinations (lecture seule, AD-10) : la base renvoie des
// lignes Drizzle en camelCase avec des `jsonb` dont les clés internes sont en snake_case
// (`the_name`, `engineering_programs`, `housing_eur`, …). On normalise ici vers le contrat
// API en camelCase. Le catalogue fait 100 lignes : le filtrage se fait en mémoire (O(n)),
// suffisant et simple à vérifier ; il pourrait passer en SQL à plus grande échelle.

/** Rang des niveaux CECRL (A2 < B1 < B2 < C1 < C2), utilisé par le filtre `englishLevel`. */
const CEFR_RANK: Record<(typeof CEFR_LEVEL_VALUES)[number], number> = {
  A2: 0,
  B1: 1,
  B2: 2,
  C1: 3,
  C2: 4,
};

type RankingRow = {
  name: string;
  rank: string | null;
  tied: boolean;
  status: 'ranked' | 'reporter';
  the_name?: string | null;
  source: string;
};

type SourcesRow = {
  identity: string;
  coordinates: string;
  website: string;
  engineering_programs: string;
};

type CostOfLivingRow = {
  housing_eur: number;
  food_eur: number;
  transport_eur: number;
  total_monthly_eur: number;
  source: string;
};

type DestinationRow = {
  id: string;
  slug: string;
  name: string;
  nameLocal: string | null;
  city: string;
  country: string;
  countryCode: string;
  continent: string;
  latitude: number;
  longitude: number;
  wikidataId: string;
  website: string;
  ranking: RankingRow;
  engineeringPrograms: string;
  sources: SourcesRow;
  notes: string | null;
  seats: number | null;
  minGpa: number | null;
  minEnglishLevel: string | null;
  teachingLanguages: string[] | null;
  durationMonths: number | null;
  period: string | null;
  tuitionFeesEur: number | null;
  description: string | null;
  costOfLiving: CostOfLivingRow | null;
};

function toRanking(row: RankingRow): DestinationSummary['ranking'] {
  return {
    name: row.name,
    rank: row.rank,
    tied: row.tied,
    status: row.status,
    theName: row.the_name ?? null,
    source: row.source,
  };
}

export function toSummary(row: DestinationRow): DestinationSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    nameLocal: row.nameLocal,
    city: row.city,
    country: row.country,
    countryCode: row.countryCode,
    continent: row.continent as DestinationSummary['continent'],
    website: row.website,
    engineeringPrograms: row.engineeringPrograms,
    ranking: toRanking(row.ranking),
  };
}

export function toDetail(row: DestinationRow): DestinationDetail {
  const cost = row.costOfLiving
    ? {
        housingEur: row.costOfLiving.housing_eur,
        foodEur: row.costOfLiving.food_eur,
        transportEur: row.costOfLiving.transport_eur,
        totalMonthlyEur: row.costOfLiving.total_monthly_eur,
        source: row.costOfLiving.source,
      }
    : null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    nameLocal: row.nameLocal,
    city: row.city,
    country: row.country,
    countryCode: row.countryCode,
    continent: row.continent as DestinationDetail['continent'],
    latitude: row.latitude,
    longitude: row.longitude,
    wikidataId: row.wikidataId,
    website: row.website,
    ranking: toRanking(row.ranking),
    engineeringPrograms: row.engineeringPrograms,
    sources: {
      identity: row.sources.identity,
      coordinates: row.sources.coordinates,
      website: row.sources.website,
      engineeringPrograms: row.sources.engineering_programs,
    },
    notes: row.notes,
    seats: row.seats,
    minGpa: row.minGpa,
    minEnglishLevel: row.minEnglishLevel as DestinationDetail['minEnglishLevel'],
    teachingLanguages: row.teachingLanguages,
    durationMonths: row.durationMonths,
    period: row.period as DestinationDetail['period'],
    tuitionFeesEur: row.tuitionFeesEur,
    description: row.description,
    costOfLiving: cost,
  };
}

/** Accessibilité d'un niveau d'anglais : destination sans seuil ou seuil ≤ au niveau demandé. */
function accessibleWithLevel(minEnglishLevel: string | null, level: (typeof CEFR_LEVEL_VALUES)[number]): boolean {
  if (minEnglishLevel === null) return true;
  const needed = CEFR_RANK[minEnglishLevel as (typeof CEFR_LEVEL_VALUES)[number]];
  const have = CEFR_RANK[level];
  if (needed === undefined || have === undefined) return false;
  return needed <= have;
}

/**
 * Filtre et trie par slug (tri stable, AD-15) les lignes brutes selon les filtres.
 * Retourne les lignes **non** paginées ; la pagination est appliquée par l'appelant.
 */
export function filterDestinationRows(rows: readonly DestinationRow[], filters: DestinationFilters): DestinationRow[] {
  const country = filters.country?.toLowerCase();
  const code = filters.countryCode?.toUpperCase();
  const language = filters.language?.toLowerCase();
  return rows.filter((row) => {
    if (filters.continent && row.continent !== filters.continent) return false;
    if (country && !row.country.toLowerCase().includes(country)) return false;
    if (code && row.countryCode !== code) return false;
    if (language) {
      const languages = (row.teachingLanguages ?? []).map((l) => l.toLowerCase());
      if (!languages.includes(language)) return false;
    }
    if (filters.englishLevel && !accessibleWithLevel(row.minEnglishLevel, filters.englishLevel)) return false;
    if (filters.maxCostOfLiving !== undefined) {
      if (row.costOfLiving === null) return false;
      if (row.costOfLiving.total_monthly_eur > filters.maxCostOfLiving) return false;
    }
    return true;
  });
}

/** Tri stable par slug (AD-15 : identifiants stables, jamais un uuid). */
export function sortBySlug(rows: readonly DestinationRow[]): DestinationRow[] {
  return [...rows].sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
}

/** Réponse de catalogue construite à partir de lignes brutes (filtre + tri + pagination). */
export interface CatalogueRow {
  id: string;
  slug: string;
  name: string;
  nameLocal: string | null;
  city: string;
  country: string;
  countryCode: string;
  continent: string;
  latitude: number;
  longitude: number;
  wikidataId: string;
  website: string;
  ranking: RankingRow;
  engineeringPrograms: string;
  sources: SourcesRow;
  notes: string | null;
  seats: number | null;
  minGpa: number | null;
  minEnglishLevel: string | null;
  teachingLanguages: string[] | null;
  durationMonths: number | null;
  period: string | null;
  tuitionFeesEur: number | null;
  description: string | null;
  costOfLiving: CostOfLivingRow | null;
}

export function buildCatalogue(rows: readonly CatalogueRow[], filters: DestinationFilters): DestinationListResponse {
  const matched = sortBySlug(filterDestinationRows(rows, filters));
  const offset = filters.offset ?? 0;
  const limit = filters.limit ?? 50;
  const page = matched.slice(offset, offset + limit);
  return {
    items: page.map(toSummary),
    total: matched.length,
    limit,
    offset,
  };
}
