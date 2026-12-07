const ACCESS_TOKEN_KEY = "edutrack_access_token";
const REFRESH_TOKEN_KEY = "edutrack_refresh_token";
const SESSION_USER_KEY = "edutrack_session_user";

export interface StoredAuthUser {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "TEACHER" | "STUDENT" | "PARENT";
  active: boolean;
  classId: string | null;
  childId?: string | null;
}

function read(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in restricted browser contexts.
  }
}

export const authToken = {
  getAccessToken: () => read(ACCESS_TOKEN_KEY),
  setAccessToken: (token: string | null) => write(ACCESS_TOKEN_KEY, token),
  getRefreshToken: () => read(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string | null) => write(REFRESH_TOKEN_KEY, token),
  getUser(): StoredAuthUser | null {
    const value = read(SESSION_USER_KEY);
    if (!value) return null;
    try {
      return JSON.parse(value) as StoredAuthUser;
    } catch {
      return null;
    }
  },
  setUser(user: StoredAuthUser | null): void {
    write(SESSION_USER_KEY, user ? JSON.stringify(user) : null);
  },
  clear(): void {
    write(ACCESS_TOKEN_KEY, null);
    write(REFRESH_TOKEN_KEY, null);
    write(SESSION_USER_KEY, null);
  },
};
