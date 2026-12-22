// Client de l'API de la plateforme (AD-2, AD-3) : toute réponse est validée avec les schémas de
// `packages/shared`, et toute erreur devient une `ApiClientError` au code exploitable par l'interface.
import { apiErrorSchema, type ErrorCode, type MeResponse, meResponseSchema } from '@mobility/shared';
import type { z } from 'zod';

export type ApiClientErrorCode = ErrorCode | 'NETWORK' | 'INVALID_RESPONSE';

export class ApiClientError extends Error {
  constructor(
    readonly code: ApiClientErrorCode,
    message: string,
    /** Statut HTTP, `null` si le serveur n'a pas répondu. */
    readonly status: number | null,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export interface ApiClientOptions {
  readonly baseUrl: string;
  /** Jeton d'accès de la session courante, `null` si l'utilisateur n'est pas connecté. */
  readonly getToken: () => Promise<string | null>;
  readonly fetch?: typeof fetch;
}

export interface ApiClient {
  request<T>(path: string, schema: z.ZodType<T>): Promise<T>;
  getMe(): Promise<MeResponse>;
}

export function createApiClient({ baseUrl, getToken, fetch: fetchFn = fetch }: ApiClientOptions): ApiClient {
  const root = baseUrl.replace(/\/+$/, '');

  async function request<T>(path: string, schema: z.ZodType<T>): Promise<T> {
    const token = await getToken();
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (token !== null) headers.Authorization = `Bearer ${token}`;

    let response: Response;
    try {
      response = await fetchFn(`${root}${path}`, { headers });
    } catch {
      throw new ApiClientError('NETWORK', 'Impossible de joindre le serveur. Vérifiez votre connexion.', null);
    }

    const body: unknown = await response.json().catch(() => undefined);
    if (!response.ok) {
      const parsed = apiErrorSchema.safeParse(body);
      if (parsed.success) {
        throw new ApiClientError(parsed.data.error.code, parsed.data.error.message, response.status);
      }
      throw new ApiClientError('INVALID_RESPONSE', 'Le serveur a répondu de façon inattendue.', response.status);
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      throw new ApiClientError('INVALID_RESPONSE', 'Le serveur a répondu de façon inattendue.', response.status);
    }
    return parsed.data;
  }

  return { request, getMe: () => request('/api/v1/me', meResponseSchema) };
}
