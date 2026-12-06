import type { User } from "@/data/seed";
import { apiRequest, clearAuthStorage, endpoints, getStoredUser, setAccessToken, setRefreshToken, setStoredUser } from "@/services/api-client";

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthService {
  getSession(): Promise<User | null>;
  login(input: LoginInput): Promise<User | null>;
  logout(): Promise<void>;
}

function mapUser(u: any): User {
  return {
    id: String(u.id),
    name: String(u.name),
    email: String(u.email),
    role: u.role as User["role"],
    active: Boolean(u.active),
    classId: u.classId ? String(u.classId) : undefined,
    childId: u.childId ? String(u.childId) : undefined,
  };
}

export const authService: AuthService = {
  async getSession() {
    const stored = getStoredUser() as any;
    if (!stored) return null;
    try {
      const u = await apiRequest<any>(endpoints.auth.session, { method: "GET" });
      const user = mapUser(u);
      setStoredUser(user);
      return user;
    } catch {
      clearAuthStorage();
      return null;
    }
  },
  async login({ email, password }) {
    try {
      const res = await apiRequest<{ user: any; accessToken: string; refreshToken: string }>(endpoints.auth.login, {
        method: "POST",
        body: { email, password },
        skipAuth: true,
      });
      setAccessToken(res.accessToken);
      setRefreshToken(res.refreshToken);
      const user = mapUser(res.user);
      setStoredUser(user);
      return user;
    } catch {
      return null;
    }
  },
  async logout() {
    try {
      await apiRequest(endpoints.auth.logout, { method: "POST", body: {} });
    } catch {}
    clearAuthStorage();
  },
};
