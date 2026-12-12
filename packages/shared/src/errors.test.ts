import { describe, expect, it } from 'vitest';
import { apiError, apiErrorSchema, errorCodeSchema } from './errors';

describe('apiError', () => {
  it('construit la forme unique { error: { code, message } }', () => {
    expect(apiError('UNAUTHORIZED', 'Authentification requise.')).toEqual({
      error: { code: 'UNAUTHORIZED', message: 'Authentification requise.' },
    });
  });

  it('n’ajoute details que s’il est fourni', () => {
    const withDetails = apiError('VALIDATION_ERROR', 'Corps invalide.', { champ: 'rank' });
    expect(withDetails.error.details).toEqual({ champ: 'rank' });
    expect('details' in apiError('NOT_FOUND', 'Introuvable.').error).toBe(false);
  });

  it('est conforme à son propre schéma', () => {
    expect(apiErrorSchema.safeParse(apiError('FORBIDDEN', 'Accès refusé.')).success).toBe(true);
  });
});

describe('errorCodeSchema', () => {
  it('refuse un code hors de la liste fermée', () => {
    expect(errorCodeSchema.safeParse('TEAPOT').success).toBe(false);
  });
});
