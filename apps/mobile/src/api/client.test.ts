import { apiError } from '@mobility/shared';
import { ApiClientError, createApiClient } from './client';

const me = { user: { id: '3f2504e0-4f89-41d3-9a0c-0305e82c3301', email: 'etu@etudiants.example', role: 'student' } };

const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const clientWith = (fetchFn: typeof fetch, token: string | null = 'jeton-123', baseUrl = 'http://localhost:3000') =>
  createApiClient({ baseUrl, getToken: async () => token, fetch: fetchFn });

const failure = async (promise: Promise<unknown>): Promise<ApiClientError> => {
  try {
    await promise;
  } catch (error) {
    return error as ApiClientError;
  }
  throw new Error('une erreur était attendue');
};

describe('createApiClient', () => {
  it('envoie le jeton en Bearer et renvoie la réponse validée', async () => {
    const fetchFn = jest.fn(async () => json(me));
    await expect(clientWith(fetchFn).getMe()).resolves.toEqual(me);
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('http://localhost:3000/api/v1/me');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer jeton-123');
  });

  it('n’envoie pas d’en-tête Authorization sans jeton', async () => {
    const fetchFn = jest.fn(async () => json(me));
    await clientWith(fetchFn, null).getMe();
    const [, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it('joint l’URL sans double barre oblique', async () => {
    const fetchFn = jest.fn(async () => json(me));
    await clientWith(fetchFn, 'jeton', 'http://localhost:3000/').getMe();
    expect((fetchFn.mock.calls[0] as unknown as [string])[0]).toBe('http://localhost:3000/api/v1/me');
  });

  it('conserve le code d’une erreur conforme au contrat de l’API', async () => {
    const body = apiError('UNAUTHORIZED', 'Authentification requise.');
    const error = await failure(clientWith(async () => json(body, 401)).getMe());
    expect(error).toBeInstanceOf(ApiClientError);
    expect(error.code).toBe('UNAUTHORIZED');
    expect(error.status).toBe(401);
    expect(error.message).toBe('Authentification requise.');
  });

  it('traite une erreur HTTP sans corps conforme comme une réponse invalide', async () => {
    const error = await failure(clientWith(async () => new Response('<html>502</html>', { status: 502 })).getMe());
    expect(error.code).toBe('INVALID_RESPONSE');
    expect(error.status).toBe(502);
  });

  it('refuse un succès dont le corps ne respecte pas le schéma', async () => {
    const error = await failure(clientWith(async () => json({ user: { id: 'pas-un-uuid' } })).getMe());
    expect(error.code).toBe('INVALID_RESPONSE');
    expect(error.status).toBe(200);
  });

  it('refuse un succès dont le corps n’est pas du JSON', async () => {
    const error = await failure(clientWith(async () => new Response('pas du json', { status: 200 })).getMe());
    expect(error.code).toBe('INVALID_RESPONSE');
  });

  it('signale un réseau injoignable avec un message lisible', async () => {
    const error = await failure(
      clientWith(async () => {
        throw new TypeError('Network request failed');
      }).getMe(),
    );
    expect(error.code).toBe('NETWORK');
    expect(error.status).toBeNull();
    expect(error.message).toMatch(/joindre le serveur/);
  });
});
