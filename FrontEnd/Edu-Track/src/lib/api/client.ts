import { ApiError, normalizeApiError } from "@/lib/api/errors";
import { authToken } from "@/lib/api/auth-token";
import { endpoints } from "@/lib/api/endpoints";
import type { ZodType } from "zod";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api").replace(/\/$/, "");
const DEFAULT_TIMEOUT_MS = 15_000;

export function parseApiResponse<T>(schema: ZodType<T>, payload: unknown): T {
  const result = schema.safeParse(payload);
  if (result.success) return result.data;
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of result.error.issues) {
    const field = issue.path.map(String).join(".") || "_response";
    fieldErrors[field] = [...(fieldErrors[field] ?? []), issue.message];
  }
  throw new ApiError({
    status: 502,
    message: "Le serveur a renvoyé une réponse inattendue.",
    fieldErrors,
    code: "INVALID_RESPONSE",
  });
}

export interface ApiRequestOptions extends Omit<RequestInit, "body" | "headers"> {
  body?: unknown;
  headers?: HeadersInit;
  skipAuth?: boolean;
  timeoutMs?: number;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

let refreshPromise: Promise<string | null> | undefined;

function dispatchAuthExpired(): void {
  authToken.clear();
  if (typeof window !== "undefined") window.dispatchEvent(new Event("edutrack:auth-expired"));
}

async function parseJson(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text.trim()) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = authToken.getRefreshToken();
      if (!refreshToken) return null;
      try {
        const response = await fetchWithTimeout(`${API_BASE_URL}${endpoints.auth.refresh}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: { refreshToken },
          skipAuth: true,
        });
        const payload = await parseJson(response);
        if (!response.ok || typeof payload !== "object" || payload === null) return null;
        const next = payload as Partial<RefreshResponse>;
        if (!next.accessToken || !next.refreshToken) return null;
        authToken.setAccessToken(next.accessToken);
        authToken.setRefreshToken(next.refreshToken);
        return next.accessToken;
      } catch {
        return null;
      }
    })().finally(() => {
      refreshPromise = undefined;
    });
  }
  return refreshPromise;
}

async function fetchWithTimeout(url: string, options: ApiRequestOptions): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(new DOMException("Request timed out", "TimeoutError")),
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );
  const abort = () => controller.abort(options.signal?.reason);
  options.signal?.addEventListener("abort", abort, { once: true });
  if (options.signal?.aborted) abort();
  const {
    timeoutMs: _timeoutMs,
    skipAuth: _skipAuth,
    signal: _signal,
    body,
    headers,
    ...init
  } = options;
  const requestHeaders = new Headers(headers);
  if (body !== undefined && !requestHeaders.has("Content-Type"))
    requestHeaders.set("Content-Type", "application/json");
  try {
    return await fetch(url, {
      ...init,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
    options.signal?.removeEventListener("abort", abort);
  }
}

async function send(
  path: string,
  options: ApiRequestOptions,
  token: string | null,
): Promise<Response> {
  const headers = new Headers(options.headers);
  if (token && !options.skipAuth) headers.set("Authorization", `Bearer ${token}`);
  return fetchWithTimeout(`${API_BASE_URL}${path}`, { ...options, headers });
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  let response: Response;
  const originalToken = authToken.getAccessToken();
  try {
    response = await send(path, options, originalToken);
    if (response.status === 401 && !options.skipAuth && path !== endpoints.auth.refresh) {
      const mostRecentToken = authToken.getAccessToken();
      const accessToken =
        mostRecentToken && mostRecentToken !== originalToken
          ? mostRecentToken
          : await refreshAccessToken();
      if (!accessToken) {
        dispatchAuthExpired();
        throw normalizeApiError(401, undefined);
      }
      response = await send(path, options, accessToken);
      if (response.status === 401) {
        dispatchAuthExpired();
        throw normalizeApiError(401, await parseJson(response));
      }
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (options.signal?.aborted) throw error;
    const isTimeout = error instanceof DOMException && error.name === "TimeoutError";
    throw new ApiError({
      status: 0,
      message: isTimeout
        ? "La requête a expiré. Réessayez."
        : "Le serveur est injoignable. Vérifiez votre connexion.",
      code: isTimeout ? "TIMEOUT" : "NETWORK_ERROR",
    });
  }

  let payload: unknown;
  try {
    payload = await parseJson(response);
  } catch {
    throw new ApiError({
      status: response.status,
      message: "La réponse du serveur est illisible.",
      code: "INVALID_RESPONSE",
    });
  }
  if (!response.ok) throw normalizeApiError(response.status, payload);
  return payload as T;
}
