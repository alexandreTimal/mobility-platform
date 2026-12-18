import { createChunkedStorage, type KeyValueStore } from './secure-storage';

/** Magasin en mémoire qui refuse, comme SecureStore, les valeurs trop longues. */
const fakeStore = (limit = 2048): KeyValueStore & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return {
    data,
    getItemAsync: async (key) => data.get(key) ?? null,
    setItemAsync: async (key, value) => {
      if (value.length > limit) throw new Error(`valeur trop longue pour ${key}`);
      data.set(key, value);
    },
    deleteItemAsync: async (key) => {
      data.delete(key);
    },
  };
};

const longValue = (length: number): string =>
  Array.from({ length }, (_, i) => String.fromCharCode(97 + (i % 26))).join('');

describe('createChunkedStorage', () => {
  it('relit à l’identique une valeur bien plus longue que la limite d’une clé', async () => {
    const store = fakeStore();
    const storage = createChunkedStorage(store);
    const session = longValue(5000);
    await storage.setItem('sb-auth-token', session);
    expect(await storage.getItem('sb-auth-token')).toBe(session);
    expect([...store.data.values()].every((value) => value.length <= 2048)).toBe(true);
  });

  it('renvoie null pour une clé inconnue', async () => {
    expect(await createChunkedStorage(fakeStore()).getItem('absente')).toBeNull();
  });

  it('renvoie null si un morceau a disparu plutôt qu’une session tronquée', async () => {
    const store = fakeStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('k', longValue(5000));
    store.data.delete('k.1');
    expect(await storage.getItem('k')).toBeNull();
  });

  it('supprime les anciens morceaux quand la nouvelle valeur est plus courte', async () => {
    const store = fakeStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('k', longValue(5000));
    await storage.setItem('k', 'court');
    expect(await storage.getItem('k')).toBe('court');
    expect([...store.data.keys()].sort()).toEqual(['k.0', 'k.count']);
  });

  it('supprime tous les morceaux à la déconnexion', async () => {
    const store = fakeStore();
    const storage = createChunkedStorage(store);
    await storage.setItem('k', longValue(5000));
    await storage.removeItem('k');
    expect(store.data.size).toBe(0);
    expect(await storage.getItem('k')).toBeNull();
  });
});
