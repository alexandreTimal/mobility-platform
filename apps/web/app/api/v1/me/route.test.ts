import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthorizeResult } from '@/server/authorize';

// La décision d'autorisation est testée dans server/authorize.test.ts : ici, on
// vérifie que la route la respecte et valide sa sortie (AD-2). Le câblage
// Supabase (server/auth.ts) est remplacé par un résultat contrôlé.
const authorizeRequest = vi.fn<(request: Request, required: string) => Promise<AuthorizeResult>>();
vi.mock('@/server/auth', () => ({
  authorizeRequest: (request: Request, required: string) => authorizeRequest(request, required),
}));

const { GET } = await import('./route');

const request = () => new Request('http://localhost:3000/api/v1/me');

describe('GET /api/v1/me', () => {
  beforeEach(() => {
    authorizeRequest.mockReset();
  });

  it('exige une session (authenticated) et renvoie la réponse du refus telle quelle', async () => {
    const refusal = Response.json(
      { error: { code: 'UNAUTHORIZED', message: 'Authentification requise.' } },
      { status: 401 },
    );
    authorizeRequest.mockResolvedValue({ ok: false, response: refusal });

    const response = await GET(request());

    expect(authorizeRequest).toHaveBeenCalledWith(expect.any(Request), 'authenticated');
    expect(response.status).toBe(401);
    expect((await response.json()).error.code).toBe('UNAUTHORIZED');
  });

  it('renvoie l’identité de l’utilisateur connecté, conforme au schéma', async () => {
    const user = { id: '77b513ec-ad37-4a53-abfc-9fd9c06e01e0', email: 'admin@isthme.example', role: 'admin' as const };
    authorizeRequest.mockResolvedValue({ ok: true, user });

    const response = await GET(request());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ user });
  });

  it('refuse de sérialiser une identité non conforme (sortie validée, AD-2)', async () => {
    authorizeRequest.mockResolvedValue({
      ok: true,
      user: { id: 'pas-un-uuid', email: null, role: 'admin' },
    });

    await expect(GET(request())).rejects.toThrow();
  });
});
