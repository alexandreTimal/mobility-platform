import { describe, expect, it } from 'vitest';
import { parseSupabaseEnv } from './env';

const valid = {
  NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54421',
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_demo',
  SUPABASE_SECRET_KEY: 'sb_secret_demo',
};

describe('parseSupabaseEnv', () => {
  it('accepte des variables valides', () => {
    expect(parseSupabaseEnv(valid)).toEqual(valid);
  });

  it('refuse une variable absente avec un message actionnable', () => {
    const { SUPABASE_SECRET_KEY: _omitted, ...incomplete } = valid;
    expect(() => parseSupabaseEnv(incomplete)).toThrow(/SUPABASE_SECRET_KEY.*pnpm bootstrap/s);
  });

  it("refuse une URL qui n'est pas http(s)", () => {
    expect(() => parseSupabaseEnv({ ...valid, NEXT_PUBLIC_SUPABASE_URL: 'postgresql://localhost' })).toThrow(
      /URL http\(s\)/,
    );
  });

  it('refuse une clé secrète à la place de la clé publique', () => {
    expect(() => parseSupabaseEnv({ ...valid, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_demo' })).toThrow(
      /sb_publishable_/,
    );
  });

  it('refuse une clé secrète au mauvais format', () => {
    expect(() => parseSupabaseEnv({ ...valid, SUPABASE_SECRET_KEY: 'eyJhbGciOi' })).toThrow(/sb_secret_/);
  });
});
