// Stockage de la session Supabase dans `expo-secure-store`. Une clé SecureStore est limitée à environ
// 2 Ko, or une session (jetons et profil) peut les dépasser : la valeur est découpée en morceaux
// `<clé>.0`, `<clé>.1`… avec leur nombre dans `<clé>.count`. Les clés n'utilisent que `[A-Za-z0-9._-]`,
// seuls caractères acceptés par SecureStore.

/** Sous-ensemble de l'API de `expo-secure-store` utilisé ici (injectable dans les tests). */
export interface KeyValueStore {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

/** Forme attendue par `supabase-js` pour `auth.storage`. */
export interface AsyncStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

/** Taille d'un morceau, en caractères : la session est du JSON ASCII, bien sous la limite de 2 Ko. */
const CHUNK_SIZE = 1800;

export function createChunkedStorage(store: KeyValueStore): AsyncStorage {
  const countKey = (key: string): string => `${key}.count`;
  const chunkKey = (key: string, index: number): string => `${key}.${index}`;

  async function readCount(key: string): Promise<number> {
    const count = Number(await store.getItemAsync(countKey(key)));
    return Number.isInteger(count) && count > 0 ? count : 0;
  }

  async function getItem(key: string): Promise<string | null> {
    const count = await readCount(key);
    if (count === 0) return null;
    const parts = await Promise.all(Array.from({ length: count }, (_, i) => store.getItemAsync(chunkKey(key, i))));
    // Un morceau manquant rendrait la session illisible : mieux vaut aucune session qu'une session tronquée.
    return parts.some((part) => part === null) ? null : parts.join('');
  }

  async function removeItem(key: string): Promise<void> {
    const count = await readCount(key);
    await Promise.all(Array.from({ length: count }, (_, i) => store.deleteItemAsync(chunkKey(key, i))));
    await store.deleteItemAsync(countKey(key));
  }

  async function setItem(key: string, value: string): Promise<void> {
    const previous = await readCount(key);
    const chunks = value.match(new RegExp(`[\\s\\S]{1,${CHUNK_SIZE}}`, 'g')) ?? [''];
    await Promise.all(chunks.map((chunk, i) => store.setItemAsync(chunkKey(key, i), chunk)));
    await store.setItemAsync(countKey(key), String(chunks.length));
    await Promise.all(
      Array.from({ length: Math.max(0, previous - chunks.length) }, (_, i) =>
        store.deleteItemAsync(chunkKey(key, chunks.length + i)),
      ),
    );
  }

  return { getItem, setItem, removeItem };
}
