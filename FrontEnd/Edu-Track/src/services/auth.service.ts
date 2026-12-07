import type { User } from "@/data/seed";
import { authApi } from "@/features/auth/api";
import type { LoginRequest } from "@/features/auth/types";

function toUser(user: Awaited<ReturnType<typeof authApi.session>>): User | null {
  if (!user) return null;
  return { ...user, classId: user.classId ?? undefined, childId: user.childId ?? undefined };
}

export interface AuthService {
  getSession(): Promise<User | null>;
  login(input: LoginRequest): Promise<User | null>;
  logout(): Promise<void>;
}

export const authService: AuthService = {
  async getSession() {
    try {
      return toUser(await authApi.session());
    } catch {
      return null;
    }
  },
  async login(input) {
    try {
      return toUser((await authApi.login(input)).user);
    } catch {
      return null;
    }
  },
  logout: () => authApi.logout(),
};
