import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { authToken } from "@/lib/api/auth-token";
import { endpoints } from "@/lib/api/endpoints";
import { authUserSchema, loginResponseSchema } from "@/features/auth/schemas";
import type { AuthUser, LoginRequest, LoginResponse } from "@/features/auth/types";

export const authApi = {
  async login(input: LoginRequest): Promise<LoginResponse> {
    const payload = await apiRequest<unknown>(endpoints.auth.login, {
      method: "POST",
      body: input,
      skipAuth: true,
    });
    const response = parseApiResponse(loginResponseSchema, payload);
    authToken.setAccessToken(response.accessToken);
    authToken.setRefreshToken(response.refreshToken);
    authToken.setUser(response.user);
    return response;
  },
  async session(signal?: AbortSignal): Promise<AuthUser | null> {
    if (!authToken.getAccessToken() && !authToken.getRefreshToken()) return null;
    const payload = await apiRequest<unknown>(endpoints.auth.session, { signal });
    const user = parseApiResponse(authUserSchema, payload);
    authToken.setUser(user);
    return user;
  },
  async logout(): Promise<void> {
    const refreshToken = authToken.getRefreshToken();
    try {
      await apiRequest<void>(endpoints.auth.logout, {
        method: "POST",
        body: refreshToken ? { refreshToken } : {},
      });
    } finally {
      authToken.clear();
    }
  },
};
