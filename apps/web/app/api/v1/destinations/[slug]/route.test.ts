import { beforeEach, describe, expect, it, vi } from 'vitest';

const authorizeRequest = vi.fn();
vi.mock('@/server/auth', () => ({ authorizeRequest: (...args: unknown[]) => authorizeRequest(...args) }));

const getDestination = vi.fn();
vi.mock('@/server/use-cases/getDestination', () => ({
  getDestination: (...args: unknown[]) => getDestination(...args),
}));

vi.mock('@mobility/db', () => ({ getDb: () => ({}) }));

const { GET } = await import('./route');

const okAuth = { ok: true, user: null } as const;
const detail = {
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
    theName: null,
    source: 'https://example.edu/ranking',
  },
  engineeringPrograms: 'Informatique',
  sources: {
    identity: 'https://wikidata.org/Q123',
    coordinates: 'https://wikidata.org/Q123#P625',
    website: 'https://example.edu',
    engineeringPrograms: 'https://example.edu/programs',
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
};

describe('GET /api/v1/destinations/{slug}', () => {
  beforeEach(() => {
    authorizeRequest.mockReset();
    getDestination.mockReset();
    authorizeRequest.mockResolvedValue(okAuth);
  });

  it('renvoie la fiche (200) et valide la sortie', async () => {
    getDestination.mockResolvedValue(detail);
    const response = await GET(new Request('http://localhost/api/v1/destinations/example-university'), {
      params: Promise.resolve({ slug: 'example-university' }),
    });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(detail);
    expect(getDestination).toHaveBeenCalledWith({}, 'example-university');
  });

  it('renvoie 404 si la destination n’existe pas', async () => {
    getDestination.mockResolvedValue(null);
    const response = await GET(new Request('http://localhost/api/v1/destinations/unknown'), {
      params: Promise.resolve({ slug: 'unknown' }),
    });
    expect(response.status).toBe(404);
    expect((await response.json()).error.code).toBe('NOT_FOUND');
  });
});
