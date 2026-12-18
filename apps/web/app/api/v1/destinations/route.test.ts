import { beforeEach, describe, expect, it, vi } from 'vitest';

const authorizeRequest = vi.fn();
vi.mock('@/server/auth', () => ({ authorizeRequest: (...args: unknown[]) => authorizeRequest(...args) }));

const listDestinations = vi.fn();
vi.mock('@/server/use-cases/listDestinations', () => ({
  listDestinations: (...args: unknown[]) => listDestinations(...args),
}));

vi.mock('@mobility/db', () => ({ getDb: () => ({}) }));

const { GET } = await import('./route');

const okAuth = { ok: true, user: null } as const;

describe('GET /api/v1/destinations', () => {
  beforeEach(() => {
    authorizeRequest.mockReset();
    listDestinations.mockReset();
    authorizeRequest.mockResolvedValue(okAuth);
    listDestinations.mockResolvedValue({ items: [], total: 0, limit: 50, offset: 0 });
  });

  it('est public et renvoie le catalogue', async () => {
    const response = await GET(new Request('http://localhost/api/v1/destinations?limit=2'));
    expect(response.status).toBe(200);
    expect(authorizeRequest).toHaveBeenCalledWith(expect.any(Request), 'public');
    expect(listDestinations).toHaveBeenCalledTimes(1);
    const call = listDestinations.mock.calls[0];
    if (!call) throw new Error('listDestinations n’a pas été appelé');
    const filters = call[1] as { limit: number; offset: number };
    expect(filters.limit).toBe(2);
    expect(filters.offset).toBe(0);
  });

  it('applique les filtres (continent, englishLevel, maxCostOfLiving)', async () => {
    await GET(
      new Request('http://localhost/api/v1/destinations?continent=asia&englishLevel=B2&maxCostOfLiving=1000&offset=5'),
    );
    const call = listDestinations.mock.calls[0];
    if (!call) throw new Error('listDestinations n’a pas été appelé');
    const filters = call[1] as Record<string, unknown>;
    expect(filters.continent).toBe('asia');
    expect(filters.englishLevel).toBe('B2');
    expect(filters.maxCostOfLiving).toBe(1000);
    expect(filters.offset).toBe(5);
    expect(filters.limit).toBe(50);
  });

  it('renvoie 422 sur un filtre invalide et n’appelle pas le cas d’usage', async () => {
    const response = await GET(new Request('http://localhost/api/v1/destinations?continent=atlantis'));
    expect(response.status).toBe(422);
    expect((await response.json()).error.code).toBe('VALIDATION_ERROR');
    expect(listDestinations).not.toHaveBeenCalled();
  });
});
