import { readConfig } from './config';

const valid = {
  apiUrl: 'http://localhost:3000',
  supabaseUrl: 'http://127.0.0.1:54421',
  supabasePublishableKey: 'sb_publishable_abc',
};

describe('readConfig', () => {
  it('accepte une configuration complète', () => {
    expect(readConfig(valid)).toEqual({ ok: true, config: valid });
  });

  it('accepte une URL https', () => {
    const result = readConfig({ ...valid, apiUrl: 'https://mobility.example.app' });
    expect(result.ok).toBe(true);
  });

  it('signale la clé absente par son nom de variable', () => {
    const { supabasePublishableKey: _omitted, ...incomplete } = valid;
    expect(readConfig(incomplete)).toEqual({ ok: false, missing: ['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'] });
  });

  it('signale toutes les variables manquantes ou vides', () => {
    expect(readConfig({ apiUrl: '', supabaseUrl: undefined })).toEqual({
      ok: false,
      missing: ['MOBILE_API_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'],
    });
  });

  it('refuse une URL qui n’est pas http(s)', () => {
    expect(readConfig({ ...valid, apiUrl: 'ftp://exemple' })).toEqual({ ok: false, missing: ['MOBILE_API_URL'] });
    expect(readConfig({ ...valid, supabaseUrl: 'pas une url' })).toEqual({
      ok: false,
      missing: ['NEXT_PUBLIC_SUPABASE_URL'],
    });
  });

  it.each([undefined, null, 'texte', 42])('traite %p comme une configuration vide', (extra) => {
    expect(readConfig(extra)).toEqual({
      ok: false,
      missing: ['MOBILE_API_URL', 'NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'],
    });
  });
});
