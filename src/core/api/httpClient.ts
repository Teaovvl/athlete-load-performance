import { apiConfig } from './apiConfig';

export class ApiError extends Error {
  /**
   * `code` survives Redux Toolkit's error serialization (action.error.code),
   * which lets the app layer react to e.g. HTTP 401 in one central place.
   */
  public readonly code: string;

  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = `HTTP_${status}`;
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (apiConfig.authToken) headers.Authorization = `Bearer ${apiConfig.authToken}`;
  if (apiConfig.simulateErrors) headers['X-Simulate-Error'] = '1';

  let response: Response;
  try {
    response = await fetch(`${apiConfig.baseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Network error: the server is unreachable', 0);
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const data = (await response.json()) as { message?: string };
      if (data.message) message = data.message;
    } catch {
      /* response without JSON body */
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

/** Single entry point for all REST calls (data-access layer). */
export const httpClient = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
};

/** Converts any thrown value into a user-facing message. */
export function toErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Unexpected error';
}
