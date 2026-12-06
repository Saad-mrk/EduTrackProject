export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

const ACCESS_KEY = "edutrack_access_token";
const REFRESH_KEY = "edutrack_refresh_token";
const USER_KEY = "edutrack_session_user";

export function getAccessToken(): string | null {
  try { return localStorage.getItem(ACCESS_KEY); } catch { return null; }
}
export function setAccessToken(t: string | null) {
  try { if (t) localStorage.setItem(ACCESS_KEY, t); else localStorage.removeItem(ACCESS_KEY); } catch {}
}
export function getRefreshToken(): string | null {
  try { return localStorage.getItem(REFRESH_KEY); } catch { return null; }
}
export function setRefreshToken(t: string | null) {
  try { if (t) localStorage.setItem(REFRESH_KEY, t); else localStorage.removeItem(REFRESH_KEY); } catch {}
}
export function getStoredUser(): unknown | null {
  try { const s = localStorage.getItem(USER_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
}
export function setStoredUser(u: unknown | null) {
  try { if (u) localStorage.setItem(USER_KEY, JSON.stringify(u)); else localStorage.removeItem(USER_KEY); } catch {}
}
export function clearAuthStorage() {
  setAccessToken(null); setRefreshToken(null); setStoredUser(null);
}

export const endpoints = {
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    session: "/auth/session",
    refresh: "/auth/refresh",
  },
  users: {
    list: "/users",
    create: "/users",
    update: (id: string) => `/users/${id}`,
    remove: (id: string) => `/users/${id}`,
  },
  classes: {
    list: "/classes",
  },
  subjects: {
    list: "/subjects",
    create: "/subjects",
    remove: (id: string) => `/subjects/${id}`,
  },
  grades: {
    list: "/grades",
    save: "/grades/bulk",
  },
  attendance: {
    list: "/absences",
    record: "/absences",
    decide: (id: string) => `/absences/${id}/decision`,
    justify: (id: string) => `/absences/${id}/justification`,
  },
  notifications: {
    list: "/notifications",
    update: (id: string) => `/notifications/${id}`,
    markAllRead: "/notifications/read-all",
  },
  timetable: {
    list: "/timetable/sessions",
    save: "/timetable/sessions",
    remove: (id: string) => `/timetable/sessions/${id}`,
  },
  settings: {
    get: "/settings",
    update: "/settings",
  },
  analytics: {
    absences: "/analytics/absences",
  },
} as const;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  skipAuth?: boolean;
}

async function doFetch(path: string, options: ApiRequestOptions, token: string | null): Promise<Response> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token && !options.skipAuth) headers["Authorization"] = `Bearer ${token}`;
  return fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  let token = getAccessToken();
  let res = await doFetch(path, options, token);
  if (res.status === 401 && !options.skipAuth) {
    const rt = getRefreshToken();
    if (rt) {
      try {
        const r = await fetch(`${API_BASE_URL}${endpoints.auth.refresh}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: rt }),
        });
        if (r.ok) {
          const data = (await r.json()) as { accessToken: string; refreshToken: string };
          setAccessToken(data.accessToken);
          setRefreshToken(data.refreshToken);
          res = await doFetch(path, options, data.accessToken);
        } else {
          clearAuthStorage();
        }
      } catch {
        clearAuthStorage();
      }
    } else {
      clearAuthStorage();
    }
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
