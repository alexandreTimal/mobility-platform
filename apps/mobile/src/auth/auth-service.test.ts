import { createSupabaseAuthService } from './auth-service';

const mockAuth = {
  getSession: jest.fn(),
  signInWithPassword: jest.fn(),
  signOut: jest.fn(),
  onAuthStateChange: jest.fn(),
  startAutoRefresh: jest.fn(),
  stopAutoRefresh: jest.fn(),
};

jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn(() => ({ auth: mockAuth })) }));

const storage = { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() };
const config = {
  apiUrl: 'http://localhost:3000',
  supabaseUrl: 'http://127.0.0.1:54421',
  supabasePublishableKey: 'sb_publishable_x',
};

const supabaseSession = { access_token: 'jeton', user: { email: 'etu@etudiants.example' } };

beforeEach(() => jest.clearAllMocks());

describe('createSupabaseAuthService', () => {
  it('lit la session persistée', async () => {
    mockAuth.getSession.mockResolvedValue({ data: { session: supabaseSession }, error: null });
    expect(await createSupabaseAuthService(config, storage).getSession()).toEqual({
      accessToken: 'jeton',
      email: 'etu@etudiants.example',
    });
  });

  it('renvoie null sans session', async () => {
    mockAuth.getSession.mockResolvedValue({ data: { session: null }, error: null });
    expect(await createSupabaseAuthService(config, storage).getSession()).toBeNull();
  });

  it('confirme une connexion réussie', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: { session: supabaseSession }, error: null });
    expect(await createSupabaseAuthService(config, storage).signIn('etu@etudiants.example', 'x')).toEqual({ ok: true });
    expect(mockAuth.signInWithPassword).toHaveBeenCalledWith({ email: 'etu@etudiants.example', password: 'x' });
  });

  it.each([
    [{ code: 'invalid_credentials', name: 'AuthApiError' }, 'invalid-credentials'],
    [{ name: 'AuthRetryableFetchError' }, 'network'],
    [{ name: 'AuthApiError', code: 'unexpected_failure' }, 'unknown'],
  ])('traduit l’erreur %j en « %s »', async (error, reason) => {
    mockAuth.signInWithPassword.mockResolvedValue({ data: { session: null }, error });
    expect(await createSupabaseAuthService(config, storage).signIn('a@b.c', 'x')).toEqual({ ok: false, reason });
  });

  it('relaie les changements de session et permet de se désabonner', () => {
    const unsubscribe = jest.fn();
    let listener: (event: string, session: unknown) => void = () => undefined;
    mockAuth.onAuthStateChange.mockImplementation((callback) => {
      listener = callback;
      return { data: { subscription: { unsubscribe } } };
    });
    const seen: unknown[] = [];
    const stop = createSupabaseAuthService(config, storage).onChange((session) => seen.push(session));
    listener('SIGNED_IN', supabaseSession);
    listener('SIGNED_OUT', null);
    expect(seen).toEqual([{ accessToken: 'jeton', email: 'etu@etudiants.example' }, null]);
    stop();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it('se déconnecte', async () => {
    mockAuth.signOut.mockResolvedValue({ error: null });
    await createSupabaseAuthService(config, storage).signOut();
    expect(mockAuth.signOut).toHaveBeenCalled();
  });
});
