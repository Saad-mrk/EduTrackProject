import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { apiRequest, parseApiResponse } from "@/lib/api/client";
import { authToken } from "@/lib/api/auth-token";
import { ApiError } from "@/lib/api/errors";
import { server } from "@/test/msw/server";

describe("central API client", () => {
  it("shares one refresh call across concurrent unauthorized requests", async () => {
    authToken.setAccessToken("expired-access");
    authToken.setRefreshToken("refresh-token");
    let refreshCount = 0;
    server.use(
      http.post("http://localhost/api/auth/refresh", async ({ request }) => {
        refreshCount += 1;
        expect(await request.json()).toEqual({ refreshToken: "refresh-token" });
        await new Promise((resolve) => setTimeout(resolve, 15));
        return HttpResponse.json({ accessToken: "fresh-access", refreshToken: "fresh-refresh" });
      }),
      http.get("http://localhost/api/first", ({ request }) =>
        request.headers.get("authorization") === "Bearer fresh-access"
          ? HttpResponse.json({ ok: "first" })
          : new HttpResponse(null, { status: 401 }),
      ),
      http.get("http://localhost/api/second", ({ request }) =>
        request.headers.get("authorization") === "Bearer fresh-access"
          ? HttpResponse.json({ ok: "second" })
          : new HttpResponse(null, { status: 401 }),
      ),
    );

    await expect(Promise.all([apiRequest("/first"), apiRequest("/second")])).resolves.toEqual([
      { ok: "first" },
      { ok: "second" },
    ]);
    expect(refreshCount).toBe(1);
    expect(authToken.getAccessToken()).toBe("fresh-access");
    expect(authToken.getRefreshToken()).toBe("fresh-refresh");
  });

  it("normalizes field validation and empty-body errors", async () => {
    server.use(
      http.post("http://localhost/api/invalid", () =>
        HttpResponse.json(
          { message: "Validation failed", errors: { email: ["Invalid email"] } },
          { status: 400 },
        ),
      ),
      http.get("http://localhost/api/missing", () => new HttpResponse(null, { status: 404 })),
    );
    await expect(apiRequest("/invalid", { method: "POST", body: {} })).rejects.toMatchObject({
      name: "ApiError",
      status: 400,
      message: "Certaines informations sont invalides.",
      fieldErrors: { email: ["Invalid email"] },
    });
    await expect(apiRequest("/missing")).rejects.toMatchObject({ name: "ApiError", status: 404 });
    await expect(apiRequest("/missing")).rejects.toBeInstanceOf(ApiError);
  });

  it("purges tokens and signals expiration when refresh fails", async () => {
    authToken.setAccessToken("expired-access");
    authToken.setRefreshToken("invalid-refresh");
    server.use(
      http.get("http://localhost/api/protected", () => new HttpResponse(null, { status: 401 })),
      http.post("http://localhost/api/auth/refresh", () => new HttpResponse(null, { status: 401 })),
    );
    const onExpired = vi.fn();
    window.addEventListener("edutrack:auth-expired", onExpired);
    await expect(apiRequest("/protected")).rejects.toMatchObject({ name: "ApiError", status: 401 });
    expect(authToken.getAccessToken()).toBeNull();
    expect(authToken.getRefreshToken()).toBeNull();
    expect(onExpired).toHaveBeenCalledOnce();
    window.removeEventListener("edutrack:auth-expired", onExpired);
  });

  it("normalizes unreachable server and invalid response payloads", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(apiRequest("/offline")).rejects.toMatchObject({
      status: 0,
      code: "NETWORK_ERROR",
    });
    let validationError: unknown;
    try {
      parseApiResponse(z.object({ id: z.string() }), {});
    } catch (error) {
      validationError = error;
    }
    expect(validationError).toBeInstanceOf(ApiError);
    expect(validationError).toMatchObject({ status: 502, code: "INVALID_RESPONSE" });
  });

  it("aborts requests that exceed their timeout", async () => {
    server.use(
      http.get("http://localhost/api/slow", async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
        return HttpResponse.json({ ok: true });
      }),
    );
    await expect(apiRequest("/slow", { timeoutMs: 5 })).rejects.toMatchObject({
      status: 0,
      code: "TIMEOUT",
    });
  });
});
