import type { Role } from '@mobility/shared';
import { describe, expect, it } from 'vitest';
import { type AuthorizeDeps, authorize, hasValidOrigin, type SessionClaims } from './authorize';

const CLAIMS: SessionClaims = { userId: 'user-1', email: 'etudiant@ecole.example', via: 'cookie' };

function deps(overrides: Partial<AuthorizeDeps> = {}): AuthorizeDeps {
  return {
    getClaims: async () => CLAIMS,
    getRole: async () => 'student' as Role,
    ...overrides,
  };
}

function request(init: { method?: string; origin?: string; url?: string } = {}): Request {
  const headers = new Headers();
  if (init.origin !== undefined) {
    headers.set('origin', init.origin);
  }
  return new Request(init.url ?? 'http://localhost:3000/api/v1/me/wishes', {
    method: init.method ?? 'GET',
    headers,
  });
}

async function errorCode(response: Response): Promise<string> {
  const body = (await response.json()) as { error: { code: string } };
  return body.error.code;
}

describe('authorize', () => {
  it('laisse passer une route publique sans identité', async () => {
    const result = await authorize(request(), 'public', deps({ getClaims: async () => null }));
    expect(result).toEqual({ ok: true, user: null });
  });

  it('répond 401 UNAUTHORIZED sans session', async () => {
    const result = await authorize(request(), 'student', deps({ getClaims: async () => null }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
      expect(await errorCode(result.response)).toBe('UNAUTHORIZED');
    }
  });

  it('autorise un étudiant sur une route étudiant, avec son identité', async () => {
    const result = await authorize(request(), 'student', deps());
    expect(result).toEqual({
      ok: true,
      user: { id: 'user-1', email: 'etudiant@ecole.example', role: 'student' },
    });
  });

  it('répond 403 FORBIDDEN quand le rôle ne correspond pas (étudiant sur route admin)', async () => {
    const result = await authorize(request({ url: 'http://localhost:3000/api/v1/admin/runs' }), 'admin', deps());
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(403);
      expect(await errorCode(result.response)).toBe('FORBIDDEN');
    }
  });

  it('répond 403 FORBIDDEN quand aucun profil n’existe en base', async () => {
    const result = await authorize(request(), 'student', deps({ getRole: async () => null }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(403);
      expect(await errorCode(result.response)).toBe('FORBIDDEN');
    }
  });

  it('un admin n’accède pas aux routes étudiant (égalité stricte des rôles)', async () => {
    const result = await authorize(request(), 'student', deps({ getRole: async () => 'admin' as Role }));
    expect(result.ok).toBe(false);
  });

  it('`authenticated` accepte tout rôle, mais exige un profil', async () => {
    for (const role of ['student', 'admin'] as const) {
      const result = await authorize(request(), 'authenticated', deps({ getRole: async () => role }));
      expect(result).toEqual({ ok: true, user: { id: 'user-1', email: 'etudiant@ecole.example', role } });
    }
    const noProfile = await authorize(request(), 'authenticated', deps({ getRole: async () => null }));
    expect(noProfile.ok).toBe(false);
    const noSession = await authorize(request(), 'authenticated', deps({ getClaims: async () => null }));
    expect(noSession.ok).toBe(false);
  });

  describe('protection CSRF (cookie + méthode mutante)', () => {
    it('refuse une mutation par cookie avec une origine étrangère', async () => {
      const result = await authorize(
        request({ method: 'PUT', origin: 'https://attaquant.example' }),
        'student',
        deps(),
      );
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.response.status).toBe(403);
        expect(await errorCode(result.response)).toBe('INVALID_ORIGIN');
      }
    });

    it('refuse une mutation par cookie sans en-tête Origin', async () => {
      const result = await authorize(request({ method: 'PUT' }), 'student', deps());
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(await errorCode(result.response)).toBe('INVALID_ORIGIN');
      }
    });

    it('accepte une mutation par cookie depuis notre origine', async () => {
      const result = await authorize(request({ method: 'PUT', origin: 'http://localhost:3000' }), 'student', deps());
      expect(result.ok).toBe(true);
    });

    it('ne s’applique pas aux lectures par cookie', async () => {
      const result = await authorize(request({ method: 'GET' }), 'student', deps());
      expect(result.ok).toBe(true);
    });

    it('ne s’applique pas au jeton Bearer (mobile)', async () => {
      const result = await authorize(
        request({ method: 'PUT' }),
        'student',
        deps({ getClaims: async () => ({ ...CLAIMS, via: 'bearer' }) }),
      );
      expect(result.ok).toBe(true);
    });
  });
});

describe('hasValidOrigin', () => {
  it('accepte la même origine', () => {
    expect(hasValidOrigin(request({ origin: 'http://localhost:3000' }))).toBe(true);
  });

  it('refuse une autre origine, une origine absente ou illisible', () => {
    expect(hasValidOrigin(request({ origin: 'https://attaquant.example' }))).toBe(false);
    expect(hasValidOrigin(request())).toBe(false);
    expect(hasValidOrigin(request({ origin: 'null' }))).toBe(false);
  });
});
