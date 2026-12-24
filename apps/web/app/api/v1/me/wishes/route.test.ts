import { beforeEach, describe, expect, it, vi } from 'vitest';

const authorizeRequest = vi.fn();
vi.mock('@/server/auth', () => ({ authorizeRequest: (...args: unknown[]) => authorizeRequest(...args) }));

const getWishes = vi.fn();
vi.mock('@/server/use-cases/getWishes', () => ({ getWishes: (...args: unknown[]) => getWishes(...args) }));

const replaceWishes = vi.fn();
vi.mock('@/server/use-cases/replaceWishes', () => ({
  replaceWishes: (...args: unknown[]) => replaceWishes(...args),
}));

vi.mock('@mobility/db', () => ({ getDb: () => ({}) }));

const { GET, PUT } = await import('./route');

const studentAuth = { ok: true, user: { id: 'user-1', email: 'e@x.example', role: 'student' } } as const;
const wishesBody = {
  version: 3,
  wishes: [{ id: '11111111-1111-4111-8111-111111111111', rank: 1, destination: { slug: 'a' } }],
};

function wishesRequest(body: unknown, ifMatch?: string): Request {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (ifMatch !== undefined) headers['if-match'] = ifMatch;
  return new Request('http://localhost/api/v1/me/wishes', {
    method: 'PUT',
    headers,
    body: JSON.stringify(body),
  });
}

describe('GET /api/v1/me/wishes', () => {
  beforeEach(() => {
    authorizeRequest.mockReset();
    getWishes.mockReset();
    authorizeRequest.mockResolvedValue(studentAuth);
  });

  it('exige le rôle étudiant (403 sinon)', async () => {
    authorizeRequest.mockResolvedValue({
      ok: false,
      response: Response.json({ error: { code: 'FORBIDDEN', message: 'refus' } }, { status: 403 }),
    });
    const response = await GET(new Request('http://localhost/api/v1/me/wishes'));
    expect(response.status).toBe(403);
    expect(getWishes).not.toHaveBeenCalled();
  });

  it('renvoie les vœux (200)', async () => {
    getWishes.mockResolvedValue(wishesBody);
    const response = await GET(new Request('http://localhost/api/v1/me/wishes'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(wishesBody);
    expect(getWishes).toHaveBeenCalledWith({}, 'user-1');
  });

  it('renvoie 404 si aucun profil étudiant', async () => {
    getWishes.mockResolvedValue(null);
    const response = await GET(new Request('http://localhost/api/v1/me/wishes'));
    expect(response.status).toBe(404);
  });
});

describe('PUT /api/v1/me/wishes', () => {
  beforeEach(() => {
    authorizeRequest.mockReset();
    replaceWishes.mockReset();
    authorizeRequest.mockResolvedValue(studentAuth);
  });

  it('remplace et renvoie 200 avec If-Match correct', async () => {
    replaceWishes.mockResolvedValue({ kind: 'ok', response: { version: 4, wishes: [] } });
    const response = await PUT(wishesRequest({ destinationSlugs: ['a', 'b'] }, '3'));
    expect(response.status).toBe(200);
    expect(replaceWishes).toHaveBeenCalledWith({}, 'user-1', {
      destinationSlugs: ['a', 'b'],
      expectedVersion: 3,
    });
  });

  it('409 WISH_VERSION_CONFLICT si If-Match absent/non numérique', async () => {
    const missing = await PUT(wishesRequest({ destinationSlugs: ['a'] }));
    expect(missing.status).toBe(409);
    expect((await missing.json()).error.code).toBe('WISH_VERSION_CONFLICT');

    const invalid = await PUT(wishesRequest({ destinationSlugs: ['a'] }, 'abc'));
    expect(invalid.status).toBe(409);
    expect(replaceWishes).not.toHaveBeenCalled();
  });

  it('422 si la liste est invalide (>5 ou doublon)', async () => {
    const tooMany = await PUT(wishesRequest({ destinationSlugs: ['a', 'b', 'c', 'd', 'e', 'f'] }, '3'));
    expect(tooMany.status).toBe(422);
    const dup = await PUT(wishesRequest({ destinationSlugs: ['a', 'A'] }, '3'));
    expect(dup.status).toBe(422);
    expect(replaceWishes).not.toHaveBeenCalled();
  });

  it('409 WISHES_CLOSED si la campagne n’est pas ouverte', async () => {
    replaceWishes.mockResolvedValue({ kind: 'campaign_closed' });
    const response = await PUT(wishesRequest({ destinationSlugs: ['a'] }, '3'));
    expect(response.status).toBe(409);
    expect((await response.json()).error.code).toBe('WISHES_CLOSED');
  });

  it('409 WISH_VERSION_CONFLICT avec la version courante', async () => {
    replaceWishes.mockResolvedValue({ kind: 'version_conflict', currentVersion: 9 });
    const response = await PUT(wishesRequest({ destinationSlugs: ['a'] }, '3'));
    expect(response.status).toBe(409);
    const body = await response.json();
    expect(body.error.code).toBe('WISH_VERSION_CONFLICT');
    expect(body.error.details).toEqual({ currentVersion: 9 });
  });

  it('422 si une destination est inconnue', async () => {
    replaceWishes.mockResolvedValue({ kind: 'unknown_destination', slugs: ['zzz'] });
    const response = await PUT(wishesRequest({ destinationSlugs: ['zzz'] }, '3'));
    expect(response.status).toBe(422);
    expect((await response.json()).error.details).toEqual({ unknownSlugs: ['zzz'] });
  });

  it('404 si l’étudiant est introuvable', async () => {
    replaceWishes.mockResolvedValue({ kind: 'student_not_found' });
    const response = await PUT(wishesRequest({ destinationSlugs: ['a'] }, '3'));
    expect(response.status).toBe(404);
  });

  it('422 si le corps n’est pas un JSON', async () => {
    const response = await PUT(
      new Request('http://localhost/api/v1/me/wishes', {
        method: 'PUT',
        headers: { 'content-type': 'application/json', 'if-match': '3' },
        body: 'not json',
      }),
    );
    expect(response.status).toBe(422);
    expect(replaceWishes).not.toHaveBeenCalled();
  });
});
