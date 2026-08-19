/**
 * Thin fetch wrapper around the SpendWise API.
 *
 * Deliberately resource-oriented (get/post/patch/del take a path) rather than
 * one method per domain, so new endpoints need no changes here.
 */

// Exported so flows that need a real browser navigation rather than a fetch -
// the Google OAuth redirect chain - can build absolute API URLs without
// duplicating this fallback.
export const BASE_URL = (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000/api/v1';

// Shared with AuthService - the token lives inside the persisted auth state.
export const AUTH_STATE_KEY = 'spendwise-auth-state';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Read the bearer token without importing AuthService (avoids a cycle). */
const getToken = (): string | null => {
  try {
    const raw = localStorage.getItem(AUTH_STATE_KEY);
    if (!raw) return null;
    return JSON.parse(raw)?.accessToken ?? null;
  } catch {
    return null;
  }
};

/**
 * Called when the API rejects our token. Registered by AuthContext so this
 * module stays free of React and router imports.
 */
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

type Body = unknown;

async function request<T>(method: string, path: string, body?: Body): Promise<T> {
  const token = getToken();

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    // The backend also 401s when the token is missing from its Redis allow-list
    // (see jwt.strategy.ts), so treat any 401 as "session is gone".
    onUnauthorized?.();
    throw new ApiError(401, 'Your session has expired. Please sign in again.');
  }

  // 204 and empty bodies are valid responses (e.g. DELETE).
  const text = await response.text();
  const payload = text ? safeParse(text) : undefined;

  if (!response.ok) {
    throw new ApiError(response.status, extractMessage(payload) ?? response.statusText, payload);
  }

  return payload as T;
}

const safeParse = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

/** Nest's default error shape is { statusCode, message, error }, message may be string[]. */
const extractMessage = (payload: unknown): string | null => {
  if (!payload || typeof payload !== 'object') return null;
  const message = (payload as { message?: unknown }).message;
  if (Array.isArray(message)) return message.join(', ');
  if (typeof message === 'string') return message;
  return null;
};

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: Body) => request<T>('POST', path, body),
  patch: <T>(path: string, body?: Body) => request<T>('PATCH', path, body),
  put: <T>(path: string, body?: Body) => request<T>('PUT', path, body),
  del: <T>(path: string) => request<T>('DELETE', path),
};
